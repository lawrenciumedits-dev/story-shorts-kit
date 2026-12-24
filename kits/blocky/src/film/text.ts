// Captions: straight from the word times, 1-3 words, one line at y 1400 of 1920. Never typed by hand.
import { FPS, shotTime } from "./timing";
export type Chunk = { text: string; from: number; to: number };
export const shown = (s: string) => s.replace(/[:;"\u201c\u201d,.]/g, "");
export const chunks = (id: string): Chunk[] => {
  const st = shotTime(id), n = st.to - st.from, W = st.words, end = st.to / FPS, best: { cost: number; cut: number }[] = [{ cost: 0, cut: 0 }];
  for (let j = 1; j <= W.length; j++) { let b = { cost: 1e9, cut: j - 1 };
    for (let i = j - 1; i >= Math.max(0, j - 3); i--) { const part = W.slice(i, j), len = shown(part.map((x) => x.w).join(" ")).length; if (part.length > 1 && (len > 15 || part.slice(0, -1).some((x) => /[.!?]"?$/.test(x.w)))) continue;
      const up = (j < W.length ? W[j].a : end) - part[0].a, cost = best[i].cost + 1 + Math.max(0, 0.34 - up) * 40 + part.slice(0, -1).filter((x) => /,"?$/.test(x.w)).length * 1.2 + (j < W.length && /^(in|a|the|at|my|his|to|of)$/i.test(part[part.length - 1].w) ? 0.7 : 0); if (cost < b.cost) b = { cost, cut: i }; }
    best.push(b); }
  const out: { text: string; a: number; b: number }[] = []; for (let j = W.length; j > 0; j = best[j].cut) { const p = W.slice(best[j].cut, j); out.unshift({ text: shown(p.map((x) => x.w).join(" ")), a: p[0].a, b: p[p.length - 1].b }); }
  const at = (x: number) => Math.max(0, Math.min(n, Math.round(x * FPS) - st.from));
  return out.map((c, i) => ({ text: c.text, from: i ? at(c.a) : 0, to: i < out.length - 1 ? Math.min(at(out[i + 1].a), at(c.b + 0.45)) : at(c.b + 0.6) }));
};
/** width in font sizes (Poppins Black) */
export const ems = (s: string) => [...s].reduce((a, c) => a + (/[WM]/.test(c) ? 1.05 : /[Iil1!.']/.test(c) ? 0.38 : c === " " ? 0.27 : c === c.toUpperCase() ? 0.76 : 0.63), 0);
