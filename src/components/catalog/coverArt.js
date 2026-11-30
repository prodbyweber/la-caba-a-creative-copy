// Portadas abstractas generadas por código (canvas 1:1) para la biblioteca de color.
// Se guardan como imagen cuadrada real, así funcionan igual que una portada subida.

export const COVERS = [
  { id: "ember", a: "#ff5833", b: "#2b0a03", c: "#0a0a0b", x: 0.68, y: 0.3 },
  { id: "sunset", a: "#ff8a4c", b: "#5b1608", c: "#0b0705", x: 0.3, y: 0.72 },
  { id: "rust", a: "#d94a2b", b: "#1a0805", c: "#0a0a0b", x: 0.5, y: 0.18 },
  { id: "clay", a: "#c9793f", b: "#3a2113", c: "#0b0908", x: 0.24, y: 0.3 },
  { id: "noir", a: "#3a3a40", b: "#111113", c: "#050506", x: 0.62, y: 0.62 },
  { id: "graphite", a: "#5c5c66", b: "#17171a", c: "#08080a", x: 0.32, y: 0.24 },
  { id: "sand", a: "#e8d9bd", b: "#6b5a41", c: "#12100c", x: 0.7, y: 0.7 },
  { id: "bone", a: "#f1efe8", b: "#8d897c", c: "#141412", x: 0.34, y: 0.66 },
  { id: "steel", a: "#6aa8ff", b: "#0e1c33", c: "#06090f", x: 0.6, y: 0.26 },
  { id: "midnight", a: "#3d5afe", b: "#0b1030", c: "#05060d", x: 0.28, y: 0.7 },
  { id: "mint", a: "#5ed4a0", b: "#0d2a20", c: "#050b09", x: 0.66, y: 0.64 },
  { id: "moss", a: "#8fae4a", b: "#1c2408", c: "#070a05", x: 0.36, y: 0.3 },
  { id: "violet", a: "#c08bff", b: "#241040", c: "#08050f", x: 0.62, y: 0.72 },
  { id: "orchid", a: "#ff6fae", b: "#3a0a22", c: "#0b0509", x: 0.3, y: 0.34 },
  { id: "teal", a: "#31c6c0", b: "#072a29", c: "#050b0b", x: 0.7, y: 0.34 },
  { id: "amber", a: "#ffb020", b: "#3a2503", c: "#0b0805", x: 0.26, y: 0.62 },
];

export function coverById(id) {
  return COVERS.find((c) => c.id === id) || null;
}

/** Dibuja la portada en un canvas cuadrado. */
export function paintCover(canvas, def, { title = "", artist = "" } = {}) {
  if (!canvas || !def) return;
  const size = canvas.width;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = def.c;
  ctx.fillRect(0, 0, size, size);

  // Halo principal
  const glow = ctx.createRadialGradient(
    size * def.x,
    size * def.y,
    0,
    size * def.x,
    size * def.y,
    size * 0.95
  );
  glow.addColorStop(0, def.a);
  glow.addColorStop(0.42, hexAlpha(def.b, 0.85));
  glow.addColorStop(1, hexAlpha(def.c, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Sombra suave inferior para dar profundidad
  const shade = ctx.createLinearGradient(0, size * 0.45, 0, size);
  shade.addColorStop(0, hexAlpha(def.c, 0));
  shade.addColorStop(1, hexAlpha(def.c, 0.92));
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, size, size);

  // Grano sutil
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 4200; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#000000";
    ctx.fillRect(x, y, 1.2, 1.2);
  }
  ctx.globalAlpha = 1;

  // Título y artista
  if (title) {
    const pad = size * 0.075;
    ctx.fillStyle = "rgba(241,239,232,0.96)";
    ctx.font = `700 ${Math.round(size * 0.072)}px "Neue Haas Grotesk Display Pro", Helvetica, Arial, sans-serif`;
    ctx.textBaseline = "alphabetic";
    const lines = wrap(ctx, title, size - pad * 2);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, pad, size - pad - (lines.slice(0, 2).length - 1 - i) * size * 0.085 - (artist ? size * 0.035 : 0));
    });
    if (artist) {
      ctx.fillStyle = "rgba(241,239,232,0.55)";
      ctx.font = `500 ${Math.round(size * 0.036)}px "Neue Haas Grotesk Display Pro", Helvetica, Arial, sans-serif`;
      ctx.fillText(artist.toUpperCase(), pad, size - pad);
    }
  }
}

function wrap(ctx, text, maxWidth) {
  const words = String(text).split(" ");
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines;
}

function hexAlpha(hex, alpha) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Convierte la portada generada en un archivo PNG cuadrado listo para subir. */
export function coverToFile(def, meta = {}) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    paintCover(canvas, def, meta);
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("No se pudo generar la portada"));
        return;
      }
      resolve(new File([blob], `cover-${def.id}.png`, { type: "image/png" }));
    }, "image/png");
  });
}