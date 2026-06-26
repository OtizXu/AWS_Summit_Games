// Interactive exploded-view of a server for the homepage hero. Drop the art at
// src/assets/server-exploded.png (or .jpg/.webp) and it loads automatically;
// hovering each module highlights it (HUD box) and pops a real-world explainer.
import { el } from './dom';
import { getLang } from './i18n';

const found = import.meta.glob('./assets/server-exploded.{png,jpg,jpeg,webp}', {
  eager: true,
  as: 'url',
}) as Record<string, string>;
export const SERVER_EXPLODED_URL: string | null = Object.values(found)[0] ?? null;

interface SrvMod {
  id: string;
  zh: string; en: string; // label
  dzh: string; den: string; // description
  pos: { x: number; y: number; w: number; h: number }; // % rect (fallback hotspot)
  points?: { x: number; y: number }[]; // % polygon vertices (preferred, irregular shapes)
}

// Positions are first estimates — fine-tune by opening the menu with ?calibrate
// and dragging a box over each module (coords print to the console).
const MODULES: SrvMod[] = [
  { id: 'chassis', zh: '機箱外殼', en: 'Chassis', dzh: '2U 機架式伺服器外殼,容納所有模組並提供散熱風道與滑軌。', den: '2U rack chassis housing every module, with airflow guides and rail mounts.', pos: { x: 58, y: 8, w: 37, h: 40 }, points: [{ x: 13.5, y: 53.2 }, { x: 5.7, y: 61.2 }, { x: 4.4, y: 60.0 }, { x: 2.5, y: 62.0 }, { x: 2.4, y: 72.3 }, { x: 31.0, y: 99.7 }, { x: 32.8, y: 97.8 }, { x: 32.7, y: 94.5 }, { x: 49.1, y: 77.0 }, { x: 48.9, y: 69.7 }, { x: 48.5, y: 67.5 }, { x: 38.8, y: 77.8 }] },
  { id: 'psu', zh: '電源供應器 (PSU 1200W)', en: 'Power Supply (PSU 1200W)', dzh: '把資料中心的交流電轉成伺服器用的直流電,常做雙電源容錯。', den: 'Converts datacenter AC into DC for the server; usually redundant for failover.', pos: { x: 66, y: 52, w: 21, h: 28 }, points: [{ x: 53.6, y: 11.0 }, { x: 53.6, y: 19.3 }, { x: 58.5, y: 24.0 }, { x: 62.0, y: 21.5 }, { x: 66.9, y: 25.8 }, { x: 75.4, y: 17.0 }, { x: 75.2, y: 7.2 }, { x: 72.1, y: 4.0 }, { x: 63.5, y: 1.8 }] },
  { id: 'cooling', zh: '散熱風扇陣列', en: 'Cooling Array', dzh: '高轉速風扇把冷空氣抽過 CPU 與記憶體,維持運作溫度。', den: 'High-RPM fans pull cool air across the CPU and memory to hold temperature.', pos: { x: 49, y: 24, w: 12, h: 26 }, points: [{ x: 75.2, y: 6.7 }, { x: 75.4, y: 17.3 }, { x: 93.2, y: 35.2 }, { x: 95.2, y: 33.0 }, { x: 95.2, y: 22.2 }, { x: 77.3, y: 4.8 }] },
  { id: 'heatsink', zh: 'CPU 散熱器', en: 'CPU Heat Sink', dzh: '以鰭片與導熱管帶走 CPU 熱量,再交給風扇排出。', den: 'Fins and heat pipes wick heat off the CPU for the fans to exhaust.', pos: { x: 39, y: 22, w: 10, h: 18 }, points: [{ x: 38.9, y: 1.5 }, { x: 29.7, y: 10.3 }, { x: 30.6, y: 27.7 }, { x: 33.1, y: 29.0 }, { x: 33.8, y: 32.0 }, { x: 32.9, y: 32.7 }, { x: 32.7, y: 30.3 }, { x: 32.0, y: 30.3 }, { x: 31.9, y: 32.8 }, { x: 31.7, y: 34.2 }, { x: 32.4, y: 35.8 }, { x: 32.8, y: 34.8 }, { x: 34.1, y: 34.8 }, { x: 37.7, y: 38.3 }, { x: 38.5, y: 40.8 }, { x: 38.7, y: 41.3 }, { x: 38.9, y: 42.2 }, { x: 39.5, y: 41.0 }, { x: 40.6, y: 38.2 }, { x: 43.8, y: 35.2 }, { x: 45.2, y: 34.7 }, { x: 45.5, y: 35.7 }, { x: 46.5, y: 34.0 }, { x: 46.5, y: 25.0 }, { x: 46.8, y: 9.8 }] },
  { id: 'ram', zh: '記憶體 (DIMM / ECC)', en: 'Memory (DIMM / ECC)', dzh: '提供 CPU 高速暫存資料;伺服器用 ECC 記憶體可自動更正單位元錯誤。', den: 'Fast working memory for the CPU; server ECC RAM auto-corrects single-bit errors.', pos: { x: 23, y: 30, w: 14, h: 11 }, points: [{ x: 46.8, y: 59.5 }, { x: 46.9, y: 66.3 }, { x: 51.4, y: 70.8 }, { x: 62.5, y: 59.2 }, { x: 62.5, y: 52.8 }, { x: 57.5, y: 48.0 }] },
  { id: 'mb', zh: '主機板', en: 'Mainboard', dzh: '連接所有模組的中樞:CPU 插槽、DIMM 槽、PCIe 通道與供電都在這。', den: 'The hub wiring every module — CPU sockets, DIMM slots, PCIe lanes and power.', pos: { x: 33, y: 42, w: 25, h: 24 }, points: [{ x: 31.7, y: 28.3 }, { x: 24.2, y: 35.8 }, { x: 24.2, y: 41.2 }, { x: 15.0, y: 52.2 }, { x: 35.1, y: 71.8 }, { x: 55.5, y: 48.8 }, { x: 54.1, y: 46.0 }, { x: 53.0, y: 45.2 }, { x: 44.1, y: 34.7 }, { x: 40.5, y: 37.8 }, { x: 39.4, y: 40.7 }, { x: 39.0, y: 42.0 }, { x: 38.5, y: 40.8 }, { x: 37.7, y: 38.3 }, { x: 34.0, y: 34.7 }, { x: 32.0, y: 34.5 }, { x: 31.7, y: 33.2 }, { x: 32.1, y: 30.8 }, { x: 32.5, y: 30.5 }, { x: 32.8, y: 32.5 }, { x: 33.6, y: 31.8 }, { x: 33.1, y: 29.5 }] },
  { id: 'cpu', zh: '處理器 (CPU)', en: 'Processor (CPU)', dzh: 'CPU 是運算核心,執行作業系統與所有工作負載的指令。', den: 'The CPU is the compute core, running the OS and every workload instruction.', pos: { x: 36, y: 41, w: 6, h: 6 }, points: [{ x: 39.2, y: 41.8 }, { x: 36.6, y: 44.3 }, { x: 39.2, y: 47.3 }, { x: 41.7, y: 44.7 }] },
  { id: 'dongle', zh: 'PCIe Riser / Dongle', en: 'PCIe Riser / Dongle', dzh: 'PCIe 轉接卡(riser/dongle),把擴充卡延伸到機箱內的插槽,常用來承載 Nitro 卡。', den: 'PCIe riser/dongle that extends an expansion card into a chassis slot — often carries the Nitro card.', pos: { x: 7, y: 70, w: 21, h: 18 }, points: [{ x: 61.3, y: 22.2 }, { x: 52.6, y: 32.8 }, { x: 49.9, y: 33.2 }, { x: 50.0, y: 38.7 }, { x: 51.4, y: 37.5 }, { x: 59.6, y: 45.3 }, { x: 59.9, y: 41.2 }, { x: 63.9, y: 36.2 }, { x: 67.9, y: 29.2 }, { x: 67.7, y: 28.5 }] },
  { id: 'nvme-a', zh: 'NVMe 儲存 (SSD)', en: 'NVMe Storage (SSD)', dzh: '走 PCIe 的高速固態硬碟,低延遲、高吞吐,適合熱資料。', den: 'PCIe-attached SSD with low latency and high throughput for hot data.', pos: { x: 37, y: 72, w: 14, h: 16 }, points: [{ x: 51.6, y: 73.3 }, { x: 58.4, y: 80.5 }, { x: 67.5, y: 70.5 }, { x: 60.6, y: 63.0 }] },
];

/** Polygon vertices for a module — explicit `points` if given, else the rect. */
function polyPoints(m: SrvMod): { x: number; y: number }[] {
  if (m.points && m.points.length >= 3) return m.points;
  const { x, y, w, h } = m.pos;
  return [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Build the interactive exploded view, or null if the art file isn't present
 *  (caller then falls back to the hand-drawn icon). */
export function buildHeroServer(calibrate = false): HTMLElement | null {
  if (!SERVER_EXPLODED_URL) return null;
  const lang = getLang();
  const wrap = el('div', { class: `hero-server${calibrate ? ' calib' : ''}` });
  // Base (dim) layer + sizing.
  wrap.appendChild(el('img', { class: 'hero-server-img', src: SERVER_EXPLODED_URL, alt: 'Server exploded view', draggable: 'false' }));

  // Airflow particles streaming through the duct (bottom-left → top-right).
  // Skipped when the user prefers reduced motion.
  const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion) startDuctParticles(wrap);

  const tip = el('div', { class: 'hero-tip' });
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', 'hero-svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');

  // One shared copy of the art (referenced via <use>) so we don't embed it twice.
  const defs = document.createElementNS(SVG_NS, 'defs');
  const src = document.createElementNS(SVG_NS, 'image');
  src.setAttribute('id', 'hero-src');
  src.setAttribute('href', SERVER_EXPLODED_URL);
  src.setAttribute('width', '100');
  src.setAttribute('height', '100');
  src.setAttribute('preserveAspectRatio', 'none');
  defs.appendChild(src);
  svg.appendChild(defs);

  const polys: SVGPolygonElement[] = [];
  for (const m of MODULES) {
    if (!(m.points && m.points.length >= 3)) continue; // only render calibrated modules
    const pts = polyPoints(m);
    const ptStr = pts.map((p) => `${p.x},${p.y}`).join(' ');

    // clip the bright copy to this module's polygon
    const clip = document.createElementNS(SVG_NS, 'clipPath');
    clip.setAttribute('id', `hsc-${m.id}`);
    clip.setAttribute('clipPathUnits', 'userSpaceOnUse');
    const clipPoly = document.createElementNS(SVG_NS, 'polygon');
    clipPoly.setAttribute('points', ptStr);
    clip.appendChild(clipPoly);
    defs.appendChild(clip);

    const bright = document.createElementNS(SVG_NS, 'use');
    bright.setAttribute('href', '#hero-src');
    bright.setAttribute('class', `hero-bright hb-${m.id}`);
    bright.setAttribute('clip-path', `url(#hsc-${m.id})`);
    svg.appendChild(bright);

    // transparent hit polygon (kept on top; no visible outline)
    const poly = document.createElementNS(SVG_NS, 'polygon');
    poly.setAttribute('points', ptStr);
    poly.setAttribute('class', 'hero-poly');
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    const minY = Math.min(...pts.map((p) => p.y));
    const maxY = Math.max(...pts.map((p) => p.y));
    bright.style.transformOrigin = `${cx}% ${cy}%`; // zoom around the module's centre

    const show = (): void => {
      tip.innerHTML = '';
      tip.appendChild(el('div', { class: 'hero-tip-title', text: lang === 'zh' ? m.zh : m.en }));
      tip.appendChild(el('div', { class: 'hero-tip-desc', text: lang === 'zh' ? m.dzh : m.den }));
      const below = minY < 26;
      tip.style.left = `${Math.max(17, Math.min(83, cx))}%`;
      tip.style.top = `${below ? maxY : minY}%`;
      tip.classList.toggle('below', below);
      tip.classList.add('show');
      bright.classList.add('active');
    };
    const hide = (): void => {
      tip.classList.remove('show');
      bright.classList.remove('active');
    };
    poly.addEventListener('pointerover', show);
    poly.addEventListener('pointerout', hide);
    polys.push(poly);
  }
  for (const p of polys) svg.appendChild(p); // hit polygons on top

  wrap.appendChild(svg);
  wrap.appendChild(tip);
  if (calibrate) attachHeroCalib(wrap);
  return wrap;
}

/** ?calibrate helper: click each vertex around a module (coords print live);
 *  right-click to print the assembled `points: [...]` array and start the next. */
function attachHeroCalib(stage: HTMLElement): void {
  stage.style.cursor = 'crosshair';
  const pts: string[] = [];
  const toPct = (cx: number, cy: number): { x: number; y: number } => {
    const r = stage.getBoundingClientRect();
    return { x: ((cx - r.left) / r.width) * 100, y: ((cy - r.top) / r.height) * 100 };
  };
  stage.addEventListener('click', (e) => {
    const p = toPct(e.clientX, e.clientY);
    const xs = p.x.toFixed(1);
    const ys = p.y.toFixed(1);
    pts.push(`{ x: ${xs}, y: ${ys} }`);
    // eslint-disable-next-line no-console
    console.log(`{ x: ${xs}, y: ${ys} },`);
    const dot = el('div', { class: 'calib-dot' });
    dot.style.left = `${p.x}%`;
    dot.style.top = `${p.y}%`;
    stage.appendChild(dot);
  });
  stage.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    // eslint-disable-next-line no-console
    console.log(`points: [ ${pts.join(', ')} ],`);
    pts.length = 0;
    stage.querySelectorAll('.calib-dot').forEach((n) => n.remove());
  });
}

type Pt = [number, number];
interface Particle { ax: number; ay: number; bx: number; by: number; cx: number; cy: number; t: number; sp: number; size: number; rot: number; rs: number; al: number }

/** Airflow simulation: particles are born in the intake-source triangle, pass
 *  through the chassis front face, then travel through the machine and exit —
 *  mostly through the rear fans, some through the PSU. Tumbling squares, with a
 *  glow at the intake. Self-stops once the canvas leaves the DOM. */
function startDuctParticles(host: HTMLElement): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-wind-canvas';
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  // Regions (fractions of the image).
  const SRC: Pt[] = [[0, 1.0], [0.007, 0.844], [0.137, 0.991]]; // wind source triangle
  const INTAKE: Pt[] = [[0.063, 0.631], [0.063, 0.721], [0.306, 0.867], [0.303, 0.941]]; // chassis front
  const PSU: Pt[] = [[0.55, 0.15], [0.633, 0.233], [0.632, 0.268], [0.547, 0.182]]; // some air exits
  const FANS: Pt[] = [[0.761, 0.083], [0.758, 0.159], [0.928, 0.242], [0.929, 0.324]]; // main exit
  const SEG = 0.32; // fraction of life spent reaching the intake

  const triPoint = (t: Pt[]): Pt => {
    let r1 = Math.random(), r2 = Math.random();
    if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; }
    return [t[0][0] + r1 * (t[1][0] - t[0][0]) + r2 * (t[2][0] - t[0][0]),
            t[0][1] + r1 * (t[1][1] - t[0][1]) + r2 * (t[2][1] - t[0][1])];
  };
  const quadPoint = (q: Pt[]): Pt => {
    const a = Math.random(), b = Math.random();
    const e0x = q[0][0] + (q[1][0] - q[0][0]) * a, e0y = q[0][1] + (q[1][1] - q[0][1]) * a;
    const e1x = q[3][0] + (q[2][0] - q[3][0]) * a, e1y = q[3][1] + (q[2][1] - q[3][1]) * a;
    return [e0x + (e1x - e0x) * b, e0y + (e1y - e0y) * b];
  };

  let w = 0, h = 0, seeded = false;
  const ps: Particle[] = Array.from({ length: 90 }, () => ({ ax: 0, ay: 0, bx: 0, by: 0, cx: 0, cy: 0, t: 0, sp: 0, size: 0, rot: 0, rs: 0, al: 0 }));

  const respawn = (p: Particle, seed = false): void => {
    const a = triPoint(SRC); p.ax = a[0]; p.ay = a[1];
    const b = quadPoint(INTAKE); p.bx = b[0]; p.by = b[1];
    const c = quadPoint(Math.random() < 0.8 ? FANS : PSU); p.cx = c[0]; p.cy = c[1];
    p.size = 2.4 + Math.random() * 3.8;
    p.rot = Math.random() * Math.PI * 2;
    p.rs = (Math.random() - 0.5) * 0.07;
    p.sp = 0.004 + Math.random() * 0.008;
    p.al = 0.35 + Math.random() * 0.5;
    p.t = seed ? Math.random() : 0;
  };

  const resize = (): void => {
    const r = host.getBoundingClientRect();
    w = r.width; h = r.height;
    if (!w || !h) return;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!seeded) { for (const p of ps) respawn(p, true); seeded = true; }
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const sm = (k: number): number => k * k * (3 - 2 * k);
  const frame = (): void => {
    if (!canvas.isConnected) { ro.disconnect(); return; }
    if (!w || !h) { requestAnimationFrame(frame); return; }
    ctx.clearRect(0, 0, w, h);

    // intake glow (chassis front)
    const pulse = 0.72 + 0.28 * Math.sin(Date.now() / 600);
    const gx = 0.184 * w, gy = 0.79 * h, gr = 0.1 * w;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    grad.addColorStop(0, `rgba(150,205,255,${0.26 * pulse})`);
    grad.addColorStop(1, 'rgba(150,205,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);

    for (const p of ps) {
      p.t += p.sp;
      if (p.t > 1) respawn(p);
      let fx: number, fy: number;
      if (p.t < SEG) {
        const k = sm(p.t / SEG);
        fx = p.ax + (p.bx - p.ax) * k; fy = p.ay + (p.by - p.ay) * k;
      } else {
        const k = sm((p.t - SEG) / (1 - SEG));
        fx = p.bx + (p.cx - p.bx) * k; fy = p.by + (p.cy - p.by) * k;
      }
      const edge = Math.min(p.t, 1 - p.t);
      const fade = Math.max(0, Math.min(1, edge / 0.1));
      p.rot += p.rs;
      ctx.save();
      ctx.translate(fx * w, fy * h);
      ctx.rotate(p.rot);
      ctx.fillStyle = `rgba(216,238,255,${p.al * fade})`;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}


