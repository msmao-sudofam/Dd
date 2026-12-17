import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

const all = ["NeverSellSeo", "ThreeCompetitors", "Packages", "SearchBoxMorph", "NeverSellLooksLong"];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : all;
// Use a browser you already have when REMOTION_CHROME is set (cloud boxes, offline machines).
const chrome = process.env.REMOTION_CHROME;
const browser = chrome && existsSync(chrome) ? ` --browser-executable="${chrome}"` : "";
for (const id of ids) {
  execSync(`npx remotion render src/index.ts ${id} out/${id}.mp4 --codec=h264 --crf=18${browser}`, { stdio: "inherit" });
}
