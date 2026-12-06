import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import nsis from "electron-updater/out/NsisUpdater.js";
import packageInfo from "../package.json";
import routing from "./desktop-release-routing.cjs";

const { NsisUpdater } = nsis;
const { destinationFor, verifyUpdateFeed } = routing;
const releaseRepo = "kavishka2002/Strcle---Copy";
const releaseFeed = packageInfo.build.publish[0];

function mockRelease(repo, version) {
  const filename = `LittlePaper-Setup-${version}.exe`;
  const payload = Buffer.from(`Non-executable update fixture for ${version}`);
  const sha512 = createHash("sha512").update(payload).digest("base64");
  const base = `https://github.com/${repo}/releases`;
  const download = `${base}/download/v${version}`;
  const installer = `${download}/${filename}`;
  const manifest = `version: ${version}\nfiles:\n  - url: ${filename}\n    sha512: ${sha512}\n    size: ${payload.length}\n`;
  return {
    payload,
    installer,
    sha512,
    responses: new Map([
      [`${base}.atom`, `<feed><entry><title>${version}</title><link href="${base}/tag/v${version}"/><content>Fixture release</content></entry></feed>`],
      [`${base}/latest`, JSON.stringify({ tag_name: `v${version}` })],
      [`${download}/latest.yml`, manifest],
    ]),
  };
}

async function downloadWithUpdater(directory, version, provider, release) {
  const appUpdateConfigPath = path.join(directory, "app-update.yml");
  await writeFile(appUpdateConfigPath, JSON.stringify({
    ...provider,
    updaterCacheDirName: "lanka-sticker-studio-updater",
  }));
  const updater = new NsisUpdater(null, {
    version, appUpdateConfigPath, isPackaged: true,
    userDataPath: directory, baseCachePath: path.join(directory, `empty-cache-${version}`),
    whenReady: async () => {},
  });
  const providerOptions = updater.createProviderRuntimeOptions.bind(updater);
  updater.createProviderRuntimeOptions = () => ({ ...providerOptions(), platform: "win32" });
  updater.logger = null;
  updater.autoDownload = false;
  updater.autoInstallOnAppQuit = false;
  const missingBlockmaps = [];
  updater.httpExecutor = {
    async request(options) {
      const url = `${options.protocol}//${options.hostname}${options.path}`;
      if (!release.responses.has(url)) throw new Error(`Unexpected feed request: ${url}`);
      return release.responses.get(url);
    },
    async downloadToBuffer(url) {
      if (url.href === `${release.installer}.blockmap`) return gzipSync("{}");
      missingBlockmaps.push(url.href);
      throw new Error("Previous blockmap is absent in this feed");
    },
    async download(url, destination, options) {
      expect(url.href).toBe(release.installer);
      expect(options.sha512).toBe(release.sha512);
      await writeFile(destination, release.payload);
    },
  };
  const update = await updater.checkForUpdates();
  expect(update.isUpdateAvailable).toBe(true);
  const [downloaded] = await updater.downloadUpdate();
  expect(await readFile(downloaded)).toEqual(release.payload);
  return missingBlockmaps;
}

describe("desktop updater release feed", () => {
  it("uses the existing public repository for current and future updates", () => {
    expect(destinationFor("1.0.15")).toBe(releaseRepo);
    expect(destinationFor("1.0.16")).toBe(releaseRepo);
    expect(destinationFor("1.1.0")).toBe(releaseRepo);
    expect(() => destinationFor("1.0.14")).toThrow();
    expect(() => destinationFor("1.0.16-beta.1")).toThrow();
    expect(() => verifyUpdateFeed(releaseFeed)).not.toThrow();
    expect(() => verifyUpdateFeed({ ...releaseFeed, repo: "other-releases" })).toThrow();
    expect(() => verifyUpdateFeed({ ...releaseFeed, private: true })).toThrow();
    expect(() => verifyUpdateFeed({ ...releaseFeed, token: "fixture" })).toThrow();
  });

  it("discovers and downloads v1.0.15 directly from the deployed feed", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "paperbloom-updater-test-"));
    try {
      const missing = await downloadWithUpdater(directory, "1.0.14", {
        provider: "github", owner: "kavishka2002", repo: "Strcle---Copy", releaseType: "release",
      }, mockRelease(releaseRepo, "1.0.15"));
      expect(missing).toEqual([
        `https://github.com/${releaseRepo}/releases/download/v1.0.14/LittlePaper-Setup-1.0.14.exe.blockmap`,
      ]);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it.each(["1.0.14", "1.0.15"])("downloads v1.0.16 directly from %s", async installedVersion => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "paperbloom-updater-test-"));
    try {
      const missing = await downloadWithUpdater(directory, installedVersion, releaseFeed, mockRelease(releaseRepo, "1.0.16"));
      expect(missing).toEqual([
        `https://github.com/${releaseRepo}/releases/download/v${installedVersion}/LittlePaper-Setup-${installedVersion}.exe.blockmap`,
      ]);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
