const { createReadStream } = require("node:fs");
const { createServer } = require("node:http");
const path = require("node:path");
const { verifyReleaseAssets } = require("./verify-desktop-release.cjs");
const { destinationFor } = require("./desktop-release-routing.cjs");

async function main() {
  const [directory, version = "1.0.15"] = process.argv.slice(2);
  if (!directory) {
    throw new Error("Usage: node scripts/serve-windows-update-test.cjs <release-directory> [version]");
  }
  destinationFor(version);

  const assets = new Map();
  const verified = await verifyReleaseAssets(directory, version);
  for (const [name, { size }] of Object.entries(verified)) {
    assets.set(`/updates/${name}`, { file: path.resolve(directory, name), size });
  }

  const server = createServer((request, response) => {
    const url = new URL(request.url, "http://127.0.0.1");
    const asset = assets.get(url.pathname);
    if (!asset || !["GET", "HEAD"].includes(request.method)) {
      response.writeHead(404).end();
      return;
    }
    console.log(`${request.method} ${url.pathname}`);
    response.writeHead(200, { "Content-Length": asset.size, "Cache-Control": "no-store" });
    if (request.method === "HEAD") {
      response.end();
      return;
    }
    const stream = createReadStream(asset.file);
    stream.on("error", () => response.destroy());
    response.on("close", () => stream.destroy());
    stream.pipe(response);
  });

  server.listen(8787, "127.0.0.1", () => {
    console.log("Test feed  http://127.0.0.1:8787/updates/");
  });
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
