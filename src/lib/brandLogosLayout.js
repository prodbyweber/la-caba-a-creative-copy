/** Alturas del área de logos en cada dispositivo (px). */
export const BRAND_CANVAS = { desktop: 300, mobile: 420 };

const round = (value) => Math.round(value * 100) / 100;
const num = (value, fallback) =>
  typeof value === "number" && !Number.isNaN(value) ? value : fallback;

/** Rejilla por defecto: reparte los logos en filas y columnas según el dispositivo. */
export function defaultPositions(urls = [], device = "desktop") {
  const count = urls.length;
  if (!count) return [];
  const cols = Math.min(device === "desktop" ? 3 : 2, count);
  const rows = Math.ceil(count / cols);
  const width = (100 / cols) * (device === "desktop" ? 0.64 : 0.68);

  return urls.map((_, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const inRow = Math.min(cols, count - row * cols);
    return {
      x: round(((col + 0.5) / inRow) * 100),
      y: round(((row + 0.5) / rows) * 100),
      w: round(width),
    };
  });
}

/** Combina la posición guardada con la rejilla por defecto de cada logo. */
export function resolveLayout(urls = [], saved = []) {
  const desktop = defaultPositions(urls, "desktop");
  const mobile = defaultPositions(urls, "mobile");
  const byUrl = new Map((saved || []).filter(Boolean).map((item) => [item.url, item]));

  return urls.map((url, index) => {
    const item = byUrl.get(url) || {};
    return {
      url,
      d: {
        x: num(item.dx, desktop[index].x),
        y: num(item.dy, desktop[index].y),
        w: num(item.dw, desktop[index].w),
      },
      m: {
        x: num(item.mx, mobile[index].x),
        y: num(item.my, mobile[index].y),
        w: num(item.mw, mobile[index].w),
      },
    };
  });
}

/** Devuelve el formato que se guarda en la base de datos. */
export function flattenLayout(items = []) {
  return items.map((item) => ({
    url: item.url,
    dx: round(item.d.x),
    dy: round(item.d.y),
    dw: round(item.d.w),
    mx: round(item.m.x),
    my: round(item.m.y),
    mw: round(item.m.w),
  }));
}