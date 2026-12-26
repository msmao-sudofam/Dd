// Writes src/reels-data/index.ts so every JSON reel gets a Composition.
import fs from "node:fs";
const dir = new URL("../src/reels-data/", import.meta.url);
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
const lines = files.map((f, i) => `import r${i} from "./${f}";`);
lines.push(`import type { ReelScript } from "../engine/ScriptReel";`);
lines.push(`export const REELS = [${files.map((_, i) => `r${i}`).join(", ")}] as unknown as ReelScript[];`);
fs.writeFileSync(new URL("index.ts", dir), lines.join("\n") + "\n");
console.log(`${files.length} reels indexed`);
