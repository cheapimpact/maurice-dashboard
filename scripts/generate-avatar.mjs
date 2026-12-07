// Crops Maurice's face from assets/maurice-source.webp into the avatar and app icons.
// Run: npm run avatar
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const path = (relative) => fileURLToPath(new URL(`../${relative}`, import.meta.url));
const FACE = { left: 455, top: 92, width: 226, height: 226 }; // square around the face in the 853×480 frame
const face = () => sharp(path("assets/maurice-source.webp")).extract(FACE);

await face().resize(256, 256).webp({ quality: 88 }).toFile(path("public/maurice-avatar.webp"));
await face().resize(64, 64).png().toFile(path("src/app/icon.png"));
await face().resize(180, 180).png().toFile(path("src/app/apple-icon.png"));
console.log("avatar + icons written");
