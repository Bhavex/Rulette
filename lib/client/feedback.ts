import { buzz } from "./haptics";
import { getSettings } from "./settings";
import { playSound } from "./sound";

export type Moment = "deal" | "up" | "down" | "round" | "twist" | "ruling" | "snap" | "win" | "spin" | "land" | "place";

export function feel(moment: Moment) {
  if (moment === "deal") {
    playSound("deal");
    window.setTimeout(() => buzz("deal"), 1050);
  } else if (moment === "up") {
    playSound("up");
    buzz("tap");
  } else if (moment === "down") {
    playSound("down");
    buzz("tap");
  } else if (moment === "round") playSound("knock");
  else if (moment === "twist") {
    playSound("twist");
    buzz("twist");
  } else if (moment === "ruling") {
    const style = getSettings().referee;
    playSound(style === "strict" ? "whistle" : style === "dramatic" ? "drumroll" : "pop");
    buzz("tap");
  } else if (moment === "snap") playSound("shutter");
  else if (moment === "win") {
    playSound("win");
    buzz("win");
  } else if (moment === "spin") playSound("spin");
  else if (moment === "land") {
    playSound("coin");
    buzz("tick");
  } else if (moment === "place") playSound("place");
}
