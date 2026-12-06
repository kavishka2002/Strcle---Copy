const { execFileSync } = require("node:child_process");
const { createHash, randomUUID } = require("node:crypto");
const { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");
const publicKey = require("./license-public-key.json");

const ACTIVATION_FILE = "littlepaper-activation.dpapi";

function readSavedActivation(file, safeStorage) {
  let encrypted;
  try {
    encrypted = readFileSync(file);
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  const saved = JSON.parse(safeStorage.decryptString(encrypted));
  if (typeof saved?.code !== "string" || !Number.isSafeInteger(saved.checkedAt) || saved.checkedAt < 0) {
    throw new Error("Invalid activation storage.");
  }
  return saved;
}

async function openActivation(appData, userData, safeStorage) {
  const { verifyDesktopLicense } = await import("./verify-license.mjs");
  const registry = join(process.env.SystemRoot || "C:\\Windows", "System32", "reg.exe");
  const output = execFileSync(registry, ["query", "HKLM\\SOFTWARE\\Microsoft\\Cryptography", "/v", "MachineGuid", "/reg:64"], {
    encoding: "utf8", windowsHide: true, timeout: 5000
  });
  const machineGuid = output.match(/REG_SZ\s+([\da-f-]+)/i)?.[1];
  if (!machineGuid || !safeStorage.isEncryptionAvailable()) throw new Error("Windows activation storage is unavailable.");
  const deviceId = `LP-${createHash("sha256").update(`LittlePaper:${machineGuid.toLowerCase()}`).digest("hex").slice(0, 32)}`;
  // Keep activation outside the app profile so installer and profile changes can preserve it.
  const directory = join(appData, "LittlePaper Licensing");
  const file = join(directory, ACTIVATION_FILE);
  const started = Date.now();
  const monotonicStart = performance.now();
  let saved = readSavedActivation(file, safeStorage);
  let needsMigration = !saved;
  saved ??= readSavedActivation(join(userData, ACTIVATION_FILE), safeStorage);
  saved ??= readSavedActivation(join(appData, "LittlePaper", ACTIVATION_FILE), safeStorage);
  saved ??= readSavedActivation(join(appData, "lanka-sticker-studio", ACTIVATION_FILE), safeStorage);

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

    const shouldSave = code !== undefined ? !message : needsMigration || now > saved.checkedAt;
    if (shouldSave) {
      mkdirSync(directory, { recursive: true });
      const next = { code: candidate, checkedAt: now };
      const temp = `${file}.${randomUUID()}.tmp`;
      try {
        writeFileSync(temp, safeStorage.encryptString(JSON.stringify(next)), { flag: "wx", flush: true });
        renameSync(temp, file);
        saved = next;
        needsMigration = false;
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
