import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Without this the files are full-range bt601 and Instagram shows the cream paper as white.
Config.setColorSpace("bt709");
