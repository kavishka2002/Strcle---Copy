const { readFileSync } = require("node:fs");
const { createRequire } = require("node:module");

const owner = "kavishka2002";
const releaseRepo = "Strcle---Copy";
const firstReleaseVersion = "1.0.15";
const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function destinationFor(version) {
  if (typeof version !== "string" || !stableVersion.test(version)) {
    throw new Error("Use a stable MAJOR.MINOR.PATCH version.");
  }
  const requested = version.split(".").map(BigInt);
  const minimum = firstReleaseVersion.split(".").map(BigInt);
  const difference = requested.findIndex((part, index) => part !== minimum[index]);
  if (difference >= 0 && requested[difference] < minimum[difference]) {
    throw new Error(`Release version must be at least ${firstReleaseVersion}.`);
  }
  return `${owner}/${releaseRepo}`;
}

function verifyUpdateFeed(config) {
  const allowedKeys = new Set(["provider", "owner", "repo", "private", "releaseType", "updaterCacheDirName", "publisherName"]);
  if (!config || config.provider !== "github" || config.owner !== owner || config.repo !== releaseRepo ||
      config.releaseType !== "release" || (config.private !== undefined && config.private !== false) ||
      Object.keys(config).some(key => !allowedKeys.has(key))) {
    throw new Error(`Expected a public stable GitHub updater for ${owner}/${releaseRepo}.`);
  }
}

module.exports = { destinationFor, verifyUpdateFeed };

if (require.main === module) {
  try {
    const [, , version, updateConfigPath] = process.argv;
    const destination = destinationFor(version);
    if (updateConfigPath) {
      const updaterRequire = createRequire(require.resolve("electron-updater"));
      const { load } = updaterRequire("js-yaml");
      const config = load(readFileSync(updateConfigPath, "utf8"));
      verifyUpdateFeed(config);
      if (config.updaterCacheDirName !== "lanka-sticker-studio-updater") {
        throw new Error("The packaged Windows updater cache identity changed.");
      }
    }
    console.log(destination);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
