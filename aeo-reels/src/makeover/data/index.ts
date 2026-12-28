import type { Makeover } from "../MakeoverReel";
import plumber from "./mk01-plumber-no-calls.json";
import dentist from "./mk02-dentist-1500.json";
import salon from "./mk03-salon-same-photos.json";

export const MAKEOVERS = [plumber, dentist, salon] as unknown as Makeover[];
