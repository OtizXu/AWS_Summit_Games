// Interactive sci-fi hero background: a mouse-reactive particle constellation
// plus rotating AWS-orange wireframe cubes. Pure canvas, offline, no deps.
interface P { x: number; y: number; vx: number; vy: number }
interface Cube { x: number; y: number; size: number; rx: number; ry: number; vrx: number; vry: number; vx: number; vy: number }

function drawCube(ctx: CanvasRenderingContext2D, c: Cube): void {
  const v = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ];
  const cx = Math.cos(c.rx), sx = Math.sin(c.rx), cy = Math.cos(c.ry), sy = Math.sin(c.ry);
  const proj = v.map(([x, y, z]) => {
    const X = x * cy - z * sy, Z = x * sy + z * cy;
    const Y = y * cx - Z * sx;
    return [c.x + X * c.size, c.y + Y * c.size];
  });
  const edges = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  ctx.strokeStyle = 'rgba(255,153,0,.85)';
  ctx.lineWidth = 1.4;
  ctx.shadowColor = 'rgba(255,153,0,.9)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  for (const [a, b] of edges) {
    ctx.moveTo(proj[a][0], proj[a][1]);
    ctx.lineTo(proj[b][0], proj[b][1]);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const horizon = h * 0.58;
  const cx = w / 2;
  for (let i = -16; i <= 16; i++) {
    const a = 1 - Math.abs(i) / 19;
    ctx.strokeStyle = `rgba(255,153,0,${0.05 + a * 0.1})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, horizon);
    ctx.lineTo(cx + i * (w / 10), h);
    ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const f = (i + (t % 1)) / 16;
    const y = horizon + (h - horizon) * f * f;
    ctx.lineWidth = 1 + f * 1.0;
    ctx.strokeStyle = `rgba(255,${Math.round(150 + f * 60)},30,${0.06 + f * 0.22})`;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  // subtle horizon line
  ctx.save();
  ctx.shadowColor = 'rgba(255,170,70,.5)';
  ctx.shadowBlur = 8;
  ctx.strokeStyle = 'rgba(255,175,80,.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  ctx.lineTo(w, horizon);
  ctx.stroke();
  ctx.restore();
}

/** Start the animated hero background inside `host`. Returns a stop function. */
export function startHeroCanvas(host: HTMLElement, calm = false): () => void {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-canvas';
  if (calm) canvas.style.opacity = '0.4';
  host.insertBefore(canvas, host.firstChild);
  const ctx = canvas.getContext('2d')!;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let w = 0, h = 0;
  const mouse = { x: -999, y: -999, active: false };
  const pts: P[] = [];
  const cubes: Cube[] = [];
  const ripples: { x: number; y: number; r: number }[] = [];
  const streaks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];

  const resize = (): void => {
    const r = host.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  for (let i = 0; i < (calm ? 40 : 72); i++) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25 });
  for (let i = 0; i < (calm ? 5 : 10); i++) cubes.push({ x: Math.random() * w, y: Math.random() * h, size: 16 + Math.random() * 34, rx: Math.random() * 6, ry: Math.random() * 6, vrx: 0.003 + Math.random() * 0.006, vry: 0.004 + Math.random() * 0.006, vx: (Math.random() - 0.5) * 0.28, vy: (Math.random() - 0.5) * 0.28 });

  const onMove = (e: PointerEvent): void => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true; };
  const onLeave = (): void => { mouse.active = false; mouse.x = -999; mouse.y = -999; };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerout', onLeave);
  const onDown = (e: PointerEvent): void => { const r = canvas.getBoundingClientRect(); ripples.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 0 }); };
  window.addEventListener('pointerdown', onDown);

  let raf = 0;
  const frame = (): void => {
    ctx.clearRect(0, 0, w, h);
    drawGrid(ctx, w, h, Date.now() / 1000);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x += w; if (p.x > w) p.x -= w;
      if (p.y < 0) p.y += h; if (p.y > h) p.y -= h;
      if (mouse.active) {
        const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
        if (d < 160 && d > 0.1) { p.x += (dx / d) * 0.4; p.y += (dy / d) * 0.4; }
      }
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 120) { ctx.strokeStyle = `rgba(255,255,255,${(1 - d / 120) * 0.12})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
    }
    if (mouse.active) {
      for (const p of pts) {
        const d = Math.hypot(mouse.x - p.x, mouse.y - p.y);
        if (d < 170) { ctx.strokeStyle = `rgba(255,153,0,${(1 - d / 170) * 0.5})`; ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
      }
    }
    for (const p of pts) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, 7); ctx.fill(); }
    for (const c of cubes) {
      c.rx += c.vrx; c.ry += c.vry; c.x += c.vx; c.y += c.vy;
      if (c.x < -50) c.x = w + 50; if (c.x > w + 50) c.x = -50;
      if (c.y < -50) c.y = h + 50; if (c.y > h + 50) c.y = -50;
      if (mouse.active && Math.hypot(mouse.x - c.x, mouse.y - c.y) < 150) { c.rx += 0.02; c.ry += 0.025; }
      drawCube(ctx, c);
    }
    // shooting light beams (cyan accent)
    if (!calm && Math.random() < 0.02) streaks.push({ x: -40, y: Math.random() * h * 0.55, vx: 7 + Math.random() * 7, vy: 0.5 + Math.random() * 1.5, life: 1 });
    for (let i = streaks.length - 1; i >= 0; i--) {
      const s = streaks[i];
      s.x += s.vx; s.y += s.vy; s.life -= 0.01;
      if (s.life <= 0 || s.x > w + 60) { streaks.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(120,200,255,${s.life})`;
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(120,200,255,.9)';
      ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 6, s.y - s.vy * 6); ctx.stroke();
      ctx.shadowBlur = 0;
    }
    // click ripples (orange)
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 4;
      const a = 1 - rp.r / 230;
      if (a <= 0) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(255,153,0,${a * 0.8})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, 7); ctx.stroke();
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return (): void => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerout', onLeave);
    window.removeEventListener('pointerdown', onDown);
    canvas.remove();
  };
}
