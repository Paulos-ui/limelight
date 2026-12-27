import { mulberry } from "./random";

/** Uneven patches of decay, computed once per canvas and reused while it is cleaned. */
type DecayField = { width: number; height: number; edge: Float32Array; stain: Float32Array };
const fields = new WeakMap<HTMLCanvasElement, DecayField>();

function decayField(canvas: HTMLCanvasElement, seed: number): DecayField {
  const cached = fields.get(canvas);
  if (cached) return cached;
  const width = Math.round(canvas.width / 2);
  const height = Math.round(canvas.height / 2);
  const random = mulberry(seed * 13 + 5);
  const lattice = Float32Array.from({ length: 4096 }, random);
  const at = (x: number, y: number, o: number) => lattice[(x * 37 + y * 101 + o * 977) & 4095]!;
  const ease = (t: number) => t * t * (3 - 2 * t);
  const noise = (x: number, y: number, o: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const u = ease(x - xi);
    const v = ease(y - yi);
    const top = at(xi, yi, o) * (1 - u) + at(xi + 1, yi, o) * u;
    const bottom = at(xi, yi + 1, o) * (1 - u) + at(xi + 1, yi + 1, o) * u;
    return top * (1 - v) + bottom * v;
  };
  const layered = (x: number, y: number, octaves: number, o: number) => {
    let sum = 0;
    let weight = 0.5;
    let total = 0;
    for (let i = 0; i < octaves; i++) {
      sum += weight * noise(x, y, o + i);
      total += weight;
      weight *= 0.55;
      x *= 2.03;
      y *= 2.03;
    }
    return sum / total;
  };
  const edge = new Float32Array(width * height);
  const stain = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const nx = (x / height) * 4;
      const ny = (y / height) * 4;
      const warp = layered(nx, ny, 3, 9) * 1.6;
      const border = Math.max(Math.abs(x / width - 0.5), Math.abs(y / height - 0.5)) * 2;
      edge[y * width + x] = layered(nx + warp, ny + warp, 5, 1) * 0.86 + 0.3 * border * border;
      stain[y * width + x] = layered(nx * 3 + warp * 2, ny * 3, 4, 20);
    }
  }
  const field = { width, height, edge, stain };
  fields.set(canvas, field);
  return field;
}

export type Crop = { x: number; y: number; width: number; height: number };
/** Trims the scan's soft edges. The stills are 576 by 432. */
export const CROP: Crop = { x: 8, y: 6, width: 560, height: 420 };

/** Draws one film frame from its photograph, with `damage` from 1 (rotten) to 0 (restored). */
export function drawFrame(
  canvas: HTMLCanvasElement,
  image: CanvasImageSource,
  crop: Crop,
  damage: number,
  tint: string,
  seed: number,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  const random = mulberry(seed * 7 + 3);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);

  const bands = 7;
  for (let i = 0; i < bands; i++) {
    const shift = (random() - 0.5) * w * 0.1 * damage * damage;
    ctx.drawImage(
      image,
      crop.x, crop.y + (crop.height * i) / bands, crop.width, crop.height / bands,
      shift, Math.floor((h * i) / bands), w, Math.ceil(h / bands),
    );
  }
  paintDamage(ctx, canvas, damage, seed, random);
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
}

/** Draws only the damage, on a clear canvas, so it can lie over a moving film. */
export function drawDamage(canvas: HTMLCanvasElement, damage: number, seed: number): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (damage > 0.01) paintDamage(ctx, canvas, damage, seed, mulberry(seed * 7 + 3));
}

function paintDamage(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, damage: number, seed: number, random: () => number) {
  const { width: w, height: h } = canvas;
  ctx.fillStyle = `rgba(10,10,10,${0.3 * damage})`;
  ctx.fillRect(0, 0, w, h);

  if (damage > 0.01) paintDecay(ctx, canvas, damage, seed);
  for (let i = 0; i < 120 * damage; i++) {
    ctx.fillStyle = random() < 0.6 ? "rgba(255,255,255,.55)" : "rgba(0,0,0,.7)";
    ctx.beginPath();
    ctx.ellipse(w * random(), h * random(), h * 0.006 * random() + 0.5, h * 0.004 * random() + 0.5, random() * 3, 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 46 * damage; i++) {
    ctx.strokeStyle = `rgba(255,255,255,${0.2 + 0.5 * random()})`;
    ctx.lineWidth = 0.4 + random() * 1.5;
    const x = w * random();
    ctx.beginPath();
    ctx.moveTo(x, h * random() * 0.5);
    ctx.lineTo(x + (random() - 0.5) * 8, h * (0.5 + 0.5 * random()));
    ctx.stroke();
  }
}

function paintDecay(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, damage: number, seed: number) {
  const field = decayField(canvas, seed);
  const mask = document.createElement("canvas");
  mask.width = field.width;
  mask.height = field.height;
  const maskCtx = mask.getContext("2d");
  if (!maskCtx) return;
  const pixels = maskCtx.createImageData(field.width, field.height);
  // Even a fully damaged frame keeps enough of its picture to recognise.
  const threshold = 1.02 - 0.47 * damage;
  const strength = Math.min(1, 0.35 + damage);
  for (let k = 0; k < field.edge.length; k++) {
    const depth = field.edge[k]! - threshold;
    let light = 0;
    let alpha = 0;
    if (depth > -0.05 && depth <= 0) alpha = 0.55 * (1 + depth / 0.05);
    else if (depth > 0 && depth < 0.018) [light, alpha] = [238, 0.72];
    else if (depth >= 0.018) {
      const stain = field.stain[k]!;
      light = stain > 0.54 ? 205 : stain > 0.44 ? 120 : 18;
      alpha = 0.38 + 0.34 * Math.min(1, depth * 5);
    }
    pixels.data[k * 4] = pixels.data[k * 4 + 1] = pixels.data[k * 4 + 2] = light;
    pixels.data[k * 4 + 3] = 255 * alpha * strength;
  }
  maskCtx.putImageData(pixels, 0, 0);
  ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
}
