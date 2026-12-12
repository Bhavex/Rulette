import QRCode from "qrcode";
import type { Game } from "../types";
import { loadImage } from "./image";

const WIDTH = 1080;
const HEIGHT = 1920;
const FELT = "#0d3a2b";
const CREAM = "#f7f0e1";
const GOLD = "#f4b63f";
const DISPLAY = "'Bricolage Grotesque Variable', system-ui, sans-serif";
const BODY = "'DM Sans Variable', system-ui, sans-serif";

type CardInput = {
  game: Game;
  players: string[];
  scores: number[];
  photo: string | null;
  url: string;
};

export function winnersOf(players: string[], scores: number[]) {
  const best = Math.max(...scores);
  return players.filter((_, index) => scores[index] === best);
}

export async function renderGameCard(input: CardInput): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas not supported");

  context.fillStyle = FELT;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.strokeStyle = "rgba(247,240,225,0.18)";
  context.lineWidth = 4;
  roundRect(context, 28, 28, WIDTH - 56, HEIGHT - 56, 36);
  context.stroke();

  let y = 120;
  context.fillStyle = GOLD;
  context.font = `700 30px ${BODY}`;
  context.fillText("TABLE MASTER  ·  INVENTED LIVE", 80, y);

  y += 90;
  context.fillStyle = CREAM;
  context.font = `800 84px ${DISPLAY}`;
  y = wrap(context, input.game.name, 80, y, WIDTH - 160, 88, 2);

  context.fillStyle = "rgba(247,240,225,0.82)";
  context.font = `400 34px ${BODY}`;
  y = wrap(context, input.game.hook, 80, y + 10, WIDTH - 160, 46, 2);

  if (input.photo) {
    const image = await loadImage(input.photo);
    const boxY = y + 20;
    const boxHeight = 440;
    context.save();
    roundRect(context, 80, boxY, WIDTH - 160, boxHeight, 28);
    context.clip();
    const scale = Math.max((WIDTH - 160) / image.width, boxHeight / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    context.drawImage(image, 80 + (WIDTH - 160 - drawWidth) / 2, boxY + (boxHeight - drawHeight) / 2, drawWidth, drawHeight);
    context.restore();
    y = boxY + boxHeight + 30;
  }

  const winners = winnersOf(input.players, input.scores);
  y += 50;
  context.fillStyle = GOLD;
  context.font = `800 60px ${DISPLAY}`;
  context.fillText(winners.length > 1 ? `Tie: ${winners.join(" & ")}` : `Winner: ${winners[0]}`, 80, y);

  y += 56;
  context.fillStyle = CREAM;
  context.font = `500 32px ${BODY}`;
  const line = input.players.map((player, index) => `${player} ${input.scores[index]}`).join("   ·   ");
  y = wrap(context, line, 80, y, WIDTH - 160, 42, 2);

  const footerTop = HEIGHT - 260;
  const rulesTop = y + 20;
  context.fillStyle = "rgba(247,240,225,0.1)";
  roundRect(context, 80, rulesTop, WIDTH - 160, footerTop - rulesTop - 30, 24);
  context.fill();
  context.fillStyle = CREAM;
  context.fillStyle = GOLD;
  context.font = `700 24px ${BODY}`;
  context.fillText("HOW TO PLAY", 112, rulesTop + 52);
  context.fillStyle = CREAM;
  context.font = `400 31px ${BODY}`;
  let ruleY = rulesTop + 104;
  for (const [index, rule] of input.game.rules.entries()) {
    if (ruleY > footerTop - 90) break;
    ruleY = wrap(context, `${index + 1}. ${rule}`, 112, ruleY, WIDTH - 224, 42, 3) + 14;
  }

  const qr = await QRCode.toDataURL(input.url, { margin: 1, width: 180, color: { dark: "#0d3a2b", light: "#f7f0e1" } });
  const qrImage = await loadImage(qr);
  context.drawImage(qrImage, WIDTH - 80 - 180, HEIGHT - 80 - 180, 180, 180);
  context.fillStyle = CREAM;
  context.font = `700 36px ${DISPLAY}`;
  context.fillText("Empty your pockets.", 80, HEIGHT - 170);
  context.fillText("Table Master invents the game.", 80, HEIGHT - 122);
  context.fillStyle = "rgba(247,240,225,0.7)";
  context.font = `400 26px ${BODY}`;
  context.fillText("Scan to play  ·  The Future Fair 2026", 80, HEIGHT - 80);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not draw the card"))), "image/png"),
  );
}

function wrap(context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (context.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  const shown = lines.slice(0, maxLines);
  if (lines.length > maxLines) shown[maxLines - 1] = `${shown[maxLines - 1].replace(/\s+\S*$/, "")}…`;
  shown.forEach((value, index) => context.fillText(value, x, y + index * lineHeight));
  return y + shown.length * lineHeight;
}

function roundRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}
