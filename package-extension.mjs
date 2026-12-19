// Makes extension.zip for the Chrome Web Store. Run it from this folder with: node package-extension.mjs
// Raise "version" in extension/manifest.json first if the store already has that version.
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const copy = mkdtempSync(join(tmpdir(), "sealscroll-"));
cpSync("extension", copy, { recursive: true });

// localhost is only for testing on your own computer, and the store adds its own key.
const file = join(copy, "manifest.json");
const manifest = JSON.parse(readFileSync(file, "utf8"));
const isPublic = (address) => !address.includes("localhost");
manifest.host_permissions = manifest.host_permissions.filter(isPublic);
manifest.externally_connectable.matches = manifest.externally_connectable.matches.filter(isPublic);
delete manifest.key;
writeFileSync(file, JSON.stringify(manifest, null, 2));

// Windows comes with a version of tar that can make zip files.
const tar = process.platform === "win32" ? "C:/Windows/System32/tar.exe" : "bsdtar";
execFileSync(tar, ["-a", "-c", "-f", resolve("extension.zip"), "-C", copy, ...readdirSync(copy)]);
rmSync(copy, { recursive: true });

console.log(`made extension.zip, version ${manifest.version}`);
