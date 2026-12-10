// Copies <app>/dist to ./dist so a host building from the repo root can publish "dist".
const fs = require("fs");
const path = require("path");

const target = process.argv[2] || "app";
const root = path.resolve(__dirname, "..");
const src = path.join(root, target, "dist");
const dest = path.join(root, "dist");

if (!fs.existsSync(src)) {
  console.error(`Build output not found: ${src}`);
  process.exit(1);
}
fs.rmSync(dest, { recursive: true, force: true });
fs.cpSync(src, dest, { recursive: true });
console.log(`Copied ${target}/dist -> dist`);
