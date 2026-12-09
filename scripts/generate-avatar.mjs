// Crops Maurice's face from assets/maurice-source.webp into the avatar and app icons,
// for the dashboard and the standalone UPKP app (upkp/).
// Run: npm run avatar
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const path = (relative) => fileURLToPath(new URL(`../${relative}`, import.meta.url));
const FACE = { left: 455, top: 92, width: 226, height: 226 }; // square around the face in the 853×480 frame
const face = () => sharp(path("assets/maurice-source.webp")).extract(FACE);

for (const app of [".", "upkp"]) {
  const appDir = app === "." ? "src/app" : "upkp/app";
  await face().resize(256, 256).webp({ quality: 88 }).toFile(path(`${app}/public/maurice-avatar.webp`));
  await face().resize(64, 64).png().toFile(path(`${appDir}/icon.png`));
  await face().resize(180, 180).png().toFile(path(`${appDir}/apple-icon.png`));
}
// Home Screen / install icons for the UPKP app's web manifest.
await face().resize(192, 192).png().toFile(path("upkp/public/icon-192.png"));
await face().resize(512, 512).png().toFile(path("upkp/public/icon-512.png"));
console.log("avatar + icons written");
