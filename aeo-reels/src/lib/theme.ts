import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FPS = 30;
export const W = 1080;
export const H = 1920;

// Series identity: change these two and every reel updates.
export const HANDLE = "@nocturne.labs";
export const SERIES = "WEB DESIGN";

// Fonts ship in public/fonts so renders never depend on a network fetch.
// Instrument Serif and Inter Tight / JetBrains Mono (variable) are SIL Open Font License.
export const serif = "Instrument Serif";
export const sans = "Inter Tight";
export const mono = "JetBrains Mono";
loadFont({ family: serif, url: staticFile("fonts/InstrumentSerif.woff2"), weight: "400", style: "normal" });
loadFont({ family: serif, url: staticFile("fonts/InstrumentSerif-Italic.woff2"), weight: "400", style: "italic" });
loadFont({ family: sans, url: staticFile("fonts/InterTight-var.woff2"), weight: "100 900" });
loadFont({ family: mono, url: staticFile("fonts/JetBrainsMono-var.woff2"), weight: "100 800" });

// "Nocturne Signal" palette: warm paper, deep ink, cobalt for the brand,
// citrus only for the one thing the viewer must see.
export const C = {
  paper: "#F6F2EA",
  paperDeep: "#ECE6DA",
  card: "#FFFFFF",
  ink: "#10131C",
  inkSoft: "#3A3F4E",
  muted: "#8C90A0",
  line: "#DDD6C8",
  cobalt: "#3D3BF3",
  cobaltSoft: "#E6E5FF",
  citrus: "#D9FF43",
  red: "#E5484D",
  green: "#1F9D61",
  night: "#0B0D14",
};

export const shadow = "0 2px 0 rgba(16,19,28,0.06), 0 18px 40px -12px rgba(16,19,28,0.22)";
