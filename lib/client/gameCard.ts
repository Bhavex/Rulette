import QRCode from "qrcode";
import type { Game } from "../types";
import { loadImage } from "./image";

const WIDTH = 1080;
const HEIGHT = 1920;
const FELT = "#efe8da";
const CREAM = "#1e1b18";
const GOLD = "#d9361f";
const DISPLAY = "'Fraunces Variable', Georgia, serif";
const BODY = "'DM Sans Variable', system-ui, sans-serif";
const QR_SIZE = 240;
const QR_PAD = 16;

type CardInput = {
  game: Game;
  players: string[];
  scores: number[];
  photo: string | null;
  url: string;
  kicker?: string;
  rulesTitle?: string;
};

export function winnersOf(players: string[], scores: number[], lowestWins: boolean) {
  const values = players.map((_, index) => scores[index] ?? 0);
  const best = lowestWins ? Math.min(...values) : Math.max(...values);
  return players.filter((_, index) => values[index] === best);
}

export function rankPlayers(players: string[], scores: number[], lowestWins: boolean) {
  return players
    .map((player, index) => ({ player, score: scores[index] ?? 0 }))
    .sort((a, b) => (lowestWins ? a.score - b.score : b.score - a.score));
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
  context.strokeStyle = "rgba(30,27,24,0.18)";
  context.lineWidth = 4;
  roundRect(context, 28, 28, WIDTH - 56, HEIGHT - 56, 36);
  context.stroke();

  let y = 120;
  context.fillStyle = GOLD;
  context.font = `700 30px ${BODY}`;
  context.fillText(input.kicker ?? "RULETTE  ·  INVENTED LIVE", 80, y);

  y += 90;
  context.fillStyle = CREAM;
  context.font = `800 84px ${DISPLAY}`;
  y = wrap(context, input.game.name, 80, y, WIDTH - 160, 88, 2);

  context.fillStyle = "rgba(30,27,24,0.82)";
  context.font = `400 34px ${BODY}`;
  y = wrap(context, input.game.hook, 80, y + 10, WIDTH - 160, 46, 2);

  if (input.photo) {
    const image = await loadImage(input.photo);
    const boxY = y + 24;
    const boxHeight = input.players.length > 4 ? 240 : input.players.length > 3 ? 320 : 400;
    context.save();
    roundRect(context, 80, boxY, WIDTH - 160, boxHeight, 28);
    context.clip();
    const scale = Math.max((WIDTH - 160) / image.width, boxHeight / image.height);
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    context.drawImage(image, 80 + (WIDTH - 160 - drawWidth) / 2, boxY + (boxHeight - drawHeight) / 2, drawWidth, drawHeight);
    context.restore();
    y = boxY + boxHeight;
  }

  const winners = winnersOf(input.players, input.scores, input.game.lowestWins);
  y += 80;
  context.fillStyle = GOLD;
  context.font = `700 30px ${BODY}`;
  context.fillText(winners.length > 1 ? "IT'S A TIE" : "WINNER", 80, y);
  y += 112;
  const winnerText = winners.join(" & ");
  fitText(context, winnerText, 800, 112, 60, WIDTH - 160);
  if (context.measureText(winnerText).width > WIDTH - 160) {
    const size = Number(/(\d+)px/.exec(context.font)?.[1] ?? 60);
    y = wrap(context, winnerText, 80, y, WIDTH - 160, size * 1.05, 2) - size * 1.05;
  } else {
    context.fillText(winnerText, 80, y);
  }

  const ranked = rankPlayers(input.players, input.scores, input.game.lowestWins);
  const columns = ranked.length > 3 ? 2 : 1;
  const rowHeight = 84;
  const gap = 16;
  const columnWidth = (WIDTH - 160 - gap * (columns - 1)) / columns;
  const scoresTop = y + 44;
  ranked.forEach((entry, index) => {
    const column = columns === 2 ? index % 2 : 0;
    const row = columns === 2 ? Math.floor(index / 2) : index;
    const left = 80 + column * (columnWidth + gap);
    const top = scoresTop + row * (rowHeight + 12);
    const won = winners.includes(entry.player);
    context.fillStyle = won ? "rgba(255,210,63,0.75)" : "rgba(30,27,24,0.1)";
    roundRect(context, left, top, columnWidth, rowHeight, 22);
    context.fill();
    context.textAlign = "right";
    context.fillStyle = "rgba(30,27,24,0.8)";
    context.font = `600 26px ${BODY}`;
    const unit = clip(context, input.game.scoreUnit, columnWidth * 0.3);
    const unitWidth = context.measureText(unit).width;
    context.fillText(unit, left + columnWidth - 24, top + 54);
    context.fillStyle = GOLD;
    context.font = `800 56px ${DISPLAY}`;
    const scoreText = String(entry.score);
    const scoreWidth = context.measureText(scoreText).width;
    context.fillText(scoreText, left + columnWidth - 36 - unitWidth, top + 62);
    context.textAlign = "left";
    context.fillStyle = CREAM;
    const nameWidth = columnWidth - 24 - 36 - unitWidth - scoreWidth - 28;
    fitText(context, entry.player, 700, columns === 2 ? 36 : 44, 26, nameWidth);
    context.fillText(clip(context, entry.player, nameWidth), left + 24, top + 56);
  });
  y = scoresTop + Math.ceil(ranked.length / columns) * (rowHeight + 12) - 12;

  const footerTop = HEIGHT - 80 - (input.url ? QR_SIZE + QR_PAD * 2 : 140) - 40;
  const rulesTop = y + 40;
  const available = footerTop - rulesTop;
  context.font = `400 31px ${BODY}`;
  const blocks: string[][] = [];
  let needed = 104;
  for (const [index, rule] of input.game.rules.entries()) {
    const lines = wrapLines(context, `${index + 1}. ${rule}`, WIDTH - 224, 3);
    const height = lines.length * 42 + 14;
    if (needed + height > available) break;
    blocks.push(lines);
    needed += height;
  }
  if (blocks.length) {
    context.fillStyle = "rgba(30,27,24,0.1)";
    roundRect(context, 80, rulesTop, WIDTH - 160, needed + 10, 24);
    context.fill();
    context.fillStyle = GOLD;
    context.font = `700 24px ${BODY}`;
    context.fillText(input.rulesTitle ?? "HOW TO PLAY", 112, rulesTop + 52);
    context.fillStyle = CREAM;
    context.font = `400 31px ${BODY}`;
    let ruleY = rulesTop + 104;
    for (const lines of blocks) {
      lines.forEach((line, index) => context.fillText(line, 112, ruleY + index * 42));
      ruleY += lines.length * 42 + 14;
    }
  }

  if (input.url) {
    const plate = QR_SIZE + QR_PAD * 2;
    const plateX = WIDTH - 80 - plate;
    const plateY = HEIGHT - 80 - plate;
    context.fillStyle = "#ffffff";
    roundRect(context, plateX, plateY, plate, plate, 24);
    context.fill();
    const qr = await QRCode.toDataURL(input.url, { margin: 2, width: QR_SIZE * 2, errorCorrectionLevel: "M", color: { dark: "#1e1b18", light: "#ffffff" } });
    const qrImage = await loadImage(qr);
    context.imageSmoothingEnabled = false;
    context.drawImage(qrImage, plateX + QR_PAD, plateY + QR_PAD, QR_SIZE, QR_SIZE);
    context.imageSmoothingEnabled = true;
  }
  context.fillStyle = CREAM;
  context.font = `700 36px ${DISPLAY}`;
  context.fillText("Empty your pockets.", 80, HEIGHT - 170);
  context.fillText("Rulette invents the game.", 80, HEIGHT - 122);
  context.fillStyle = "rgba(30,27,24,0.7)";
  context.font = `400 26px ${BODY}`;
  context.fillText(input.url ? "Scan to play  ·  Made with Rulette" : "Made with Rulette", 80, HEIGHT - 80);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not draw the card"))), "image/png"),
  );
}

function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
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
  return shown;
}

function wrap(context: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number, maxLines: number) {
  const shown = wrapLines(context, text, maxWidth, maxLines);
  shown.forEach((value, index) => context.fillText(value, x, y + index * lineHeight));
  return y + shown.length * lineHeight;
}

function clip(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (context.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && context.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
}

function fitText(context: CanvasRenderingContext2D, text: string, weight: number, size: number, minSize: number, maxWidth: number) {
  let current = size;
  context.font = `${weight} ${current}px ${DISPLAY}`;
  while (current > minSize && context.measureText(text).width > maxWidth) {
    current -= 4;
    context.font = `${weight} ${current}px ${DISPLAY}`;
  }
}

export function playUrl() {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}` : "");
  if (configured) return configured;
  const local = /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.local$/.test(window.location.hostname);
  return local ? "" : window.location.origin;
}

function roundRect(context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
}
