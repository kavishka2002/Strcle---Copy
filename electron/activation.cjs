const { execFileSync } = require("node:child_process");
const { createHash, randomUUID } = require("node:crypto");
const { readFileSync, renameSync, rmSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const publicKey = require("./license-public-key.json");

async function openActivation(userData, safeStorage) {
  const { verifyDesktopLicense } = await import("./verify-license.mjs");
  const registry = join(process.env.SystemRoot || "C:\\Windows", "System32", "reg.exe");
  const output = execFileSync(registry, ["query", "HKLM\\SOFTWARE\\Microsoft\\Cryptography", "/v", "MachineGuid", "/reg:64"], {
    encoding: "utf8", windowsHide: true, timeout: 5000
  });
  const machineGuid = output.match(/REG_SZ\s+([\da-f-]+)/i)?.[1];
  if (!machineGuid || !safeStorage.isEncryptionAvailable()) throw new Error("Windows activation storage is unavailable.");
  const deviceId = `LP-${createHash("sha256").update(`LittlePaper:${machineGuid.toLowerCase()}`).digest("hex").slice(0, 32)}`;
  const file = join(userData, "littlepaper-activation.dpapi");
  const started = Date.now();
  const monotonicStart = performance.now();
  let saved = null;
  try {
    saved = JSON.parse(safeStorage.decryptString(readFileSync(file)));
    if (typeof saved?.code !== "string" || !Number.isSafeInteger(saved.checkedAt) || saved.checkedAt < 0) {
      throw new Error("Invalid activation storage.");
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }

  function check(code) {
    const now = Math.max(Date.now(), Math.floor(started + performance.now() - monotonicStart), saved?.checkedAt ?? 0);
    const candidate = code ?? saved?.code;
    if (!candidate) return { allowed: false, deviceId };

    let message;
    try {
      verifyDesktopLicense(candidate, publicKey, deviceId, now);
    } catch (error) {
      message = error instanceof Error ? error.message : "Invalid activation code.";
    }

    const shouldSave = code !== undefined ? !message : now > saved.checkedAt;
    if (shouldSave) {
      const next = { code: candidate, checkedAt: now };
      const temp = `${file}.${randomUUID()}.tmp`;
      try {
        writeFileSync(temp, safeStorage.encryptString(JSON.stringify(next)), { flag: "wx", flush: true });
        renameSync(temp, file);
        saved = next;
      } finally {
        rmSync(temp, { force: true });
      }
    }
    return { allowed: !message, deviceId, message };
  }

  return {
    status: () => check(),
    activate(code) {
      if (typeof code !== "string" || code.length > 8192 || !code.trim()) {
        return { allowed: false, deviceId, message: "Enter a valid activation code." };
      }
      return check(code.trim());
    }
  };
}

module.exports = { openActivation };
