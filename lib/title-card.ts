import { CAMPAIGN } from "./campaign";

/** Draws the backer's title card as a picture they can keep or post. */
export async function titleCard(name: string): Promise<Blob | null> {
  const style = getComputedStyle(document.documentElement);
  const display = `${style.getPropertyValue("--font-display")}, Georgia, serif`;
  const text = `${style.getPropertyValue("--font-text")}, sans-serif`;
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 900;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#1c0e09";
  ctx.fillRect(0, 0, 1600, 900);
  ctx.strokeStyle = "#f3ae34";
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 48, 1504, 804);
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, 1472, 772);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98a";
  const fit = (line: string, size: number, family: string, y: number) => {
    let px = size;
    do ctx.font = `400 ${px}px ${family}`;
    while (ctx.measureText(line).width > 1340 && (px -= 4) > 30);
    ctx.fillText(line, 800, y);
  };
  fit(CAMPAIGN.film, 58, display, 230);
  fit("Restored with the help of", 36, text, 350);
  fit(name, 150, display, 520);
  fit("Sample campaign on Solana devnet", 30, text, 650);
  const logo = new Image();
  logo.src = "/brand/wordmark-on-dark.svg";
  await logo.decode();
  ctx.drawImage(logo, 640, 710, 320, (320 * 198.74) / 788.27);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
