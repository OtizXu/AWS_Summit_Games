import type { Difficulty, PanelDef, PartLocation, ScenarioDef } from './types';
import { el, clear } from './dom';
import { t, getLang, setLang } from './i18n';
import { partType } from './catalog';
import { SCENARIOS, randomScenario, scenarioById } from './data/scenarios';
import { backgroundUrl } from './backgrounds';
import { PECCY_URL, AWS_LOGO_URL } from './logos';
import { icon } from './icons';
import { startHeroCanvas } from './heroCanvas';
import { buildHeroServer } from './heroServer';
import { evaluateBoot, initialPlacement, requiredProgress, desktopState, type Placement } from './engine';

/** Append ?calibrate to the URL to capture hotspot coordinates by clicking the art. */
const CALIBRATE = typeof location !== 'undefined' && location.search.includes('calibrate');

/** Inline internet globe (kept inline so the single-file build stays self-contained). */
const INTERNET_SVG =
  '<svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">' +
  '<defs><radialGradient id="ig" cx="40%" cy="35%" r="75%"><stop offset="0%" stop-color="#3aa0ff"/>' +
  '<stop offset="100%" stop-color="#0a66c2"/></radialGradient></defs>' +
  '<circle cx="50" cy="50" r="34" fill="url(#ig)"/>' +
  '<g stroke="#fff" stroke-width="2.2" fill="none" opacity="0.9">' +
  '<circle cx="50" cy="50" r="34"/><ellipse cx="50" cy="50" rx="14" ry="34"/>' +
  '<ellipse cx="50" cy="50" rx="34" ry="14"/><line x1="16" y1="50" x2="84" y2="50"/>' +
  '<line x1="50" y1="16" x2="50" y2="84"/></g></svg>';

/** Display-panel area of the screen prop, in % of the easy scene stage.
 *  Calibrate with ?calibrate&scenario=e-net (drag over the glass of the monitor). */
const SCREEN_DISPLAY = { x: 2.7, y: 6.6, w: 50.6, h: 35.7 };

/** Faux Windows 11 flag (4 tiles) — drawn inline, no asset needed. */
const WIN_LOGO_SVG =
  '<svg viewBox="0 0 40 40" width="100%" height="100%">' +
  '<rect x="2" y="2" width="16" height="16" rx="1.5" fill="#50b6ff"/>' +
  '<rect x="22" y="2" width="16" height="16" rx="1.5" fill="#50b6ff"/>' +
  '<rect x="2" y="22" width="16" height="16" rx="1.5" fill="#50b6ff"/>' +
  '<rect x="22" y="22" width="16" height="16" rx="1.5" fill="#50b6ff"/></svg>';

/** Wi-Fi glyph for the desktop tray. */
const WIFI_SVG =
  '<svg viewBox="0 0 24 20" width="100%" height="100%" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">' +
  '<path d="M2 6.5 A15 15 0 0 1 22 6.5"/><path d="M5.5 10 A10 10 0 0 1 18.5 10"/>' +
  '<path d="M9 13.5 A5 5 0 0 1 15 13.5"/><circle cx="12" cy="17" r="1.1" fill="#fff" stroke="none"/></svg>';

/** Survey QR shown on the result popup (src/logos/qrcode.png). */
const QR_IMAGE_URL: string | null = (() => {
  const found = import.meta.glob('./logos/qrcode.{png,jpg,jpeg,svg,webp}', { eager: true, as: 'url' }) as Record<string, string>;
  const urls = Object.values(found);
  return urls.length ? urls[0] : null;
})();

/** Compact m:ss clock for the countdown ring. */
function formatClock(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
import { addEntry, getBoard, clearBoard, downloadCsv, formatTime } from './leaderboard';

const TIME_LIMITS: Record<Difficulty, number> = {
  easy: 60 * 1000,
  medium: 60 * 1000,
  hard: 60 * 1000, // everyone gets exactly 1 minute, regardless of difficulty
};
const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

export class App {
  private root: HTMLElement;
  private scenario: ScenarioDef | null = null;
  private difficulty: Difficulty = 'easy';
  private placement: Placement = new Map();
  private startMs = 0;
  private timer: number | null = null;
  private pausedAt = 0;
  private finished = false;
  private attempts = 0;
  private boardHost: HTMLElement | null = null;
  private briefing = false;
  private zoom: string | null = null;
  private stopHeroBg: (() => void) | null = null;

  private stopHero(): void {
    if (this.stopHeroBg) {
      this.stopHeroBg();
      this.stopHeroBg = null;
    }
  }

  /** Append the full-screen sci-fi background, start it, and return a dark top nav. */
  private sciFiNav(calm = false): HTMLElement {
    const bg = el('div', { class: 'menu-bg' });
    this.root.appendChild(bg);
    this.stopHeroBg = startHeroCanvas(bg, calm);
    const nav = this.topNav();
    nav.classList.add('topnav--dark');
    return nav;
  }
  /** stable display serial per part (e.g. memory modules get "M1".."M18") */
  private serials = new Map<string, string>();
  /** display position number for memory slots (1..N) */
  private memSlotNum = new Map<string, number>();

  constructor(root: HTMLElement) {
    this.root = root;
  }

  mount(): void {
    this.renderMenu();
  }

  private stopTimer(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /** Freeze the countdown (e.g. while a boot-test popup is open). */
  private pauseTimer(): void {
    this.stopTimer();
    if (!this.pausedAt) this.pausedAt = Date.now();
    this.root.querySelector('.timer')?.classList.add('paused');
  }

  /** Resume the countdown, crediting back the time spent paused. */
  private resumeTimer(): void {
    if (this.pausedAt) {
      this.startMs += Date.now() - this.pausedAt;
      this.pausedAt = 0;
    }
    this.root.querySelector('.timer')?.classList.remove('paused');
    if (!CALIBRATE && !this.finished && this.timer === null) {
      this.timer = window.setInterval(() => this.tick(), 100);
    }
  }

  private occupant(slotId: string): string | null {
    if (!this.scenario) return null;
    for (const p of this.scenario.parts) {
      const loc = this.placement.get(p.id);
      if (loc && loc.kind === 'slot' && loc.slotId === slotId) return p.id;
    }
    return null;
  }

  private partsAt(loc: 'spare' | 'broken'): string[] {
    if (!this.scenario) return [];
    return this.scenario.parts
      .filter((p) => this.placement.get(p.id)?.kind === loc)
      .map((p) => p.id);
  }

  private movePart(partId: string, target: PartLocation): void {
    if (!this.scenario || this.finished) return;
    if (target.kind === 'slot') {
      const slot = this.scenario.slots.find((s) => s.id === target.slotId);
      const part = this.scenario.parts.find((p) => p.id === partId);
      if (!slot || !part) return;
      if (!slot.accepts.includes(part.type)) return; // wrong type → reject
      const existing = this.occupant(target.slotId);
      if (existing && existing !== partId) {
        this.placement.set(existing, { kind: 'spare' }); // bump occupant to spare
      }
    }
    this.placement.set(partId, target);
    this.refreshBoard(partId);
  }

  // ---- top bar / language ----
  private rerenderCurrent(): void {
    if (this.scenario && this.briefing) this.renderBriefing();
    else if (this.scenario && !this.finished) this.renderGame();
    else this.renderMenu();
  }

  /** Cloudscape-style dark global top navigation, rendered above every screen. */
  private topNav(): HTMLElement {
    return el('div', { class: 'topnav' }, [
      el('div', { class: 'topnav-inner' }, [
        el('div', { class: 'topnav-brand' }, [
          el('img', { class: 'topnav-logo-img', src: AWS_LOGO_URL, alt: 'AWS', title: 'Home', onclick: () => this.renderMenu() }),
          el('span', { class: 'topnav-sep' }),
          el('span', { class: 'topnav-product', text: t('app.title') }),
        ]),
        el('button', {
          class: 'topnav-util',
          text: '🌐 ' + t('common.lang'),
          onclick: () => {
            setLang(getLang() === 'zh' ? 'en' : 'zh');
            this.rerenderCurrent();
          },
        }),
      ]),
    ]);
  }

  // ===================== MENU =====================
  private bestTime(d: Difficulty): number | null {
    const board = getBoard(d);
    return board.length ? board[0].timeMs : null;
  }

  private renderDiffCard(d: Difficulty): HTMLElement {
    const best = this.bestTime(d);
    const iconName = d === 'easy' ? 'desktop' : d === 'medium' ? 'server' : 'servers';
    const di = el('span', { class: 'diff-icon' });
    di.appendChild(icon(iconName, 30));
    return el('button', { class: `diff-card ${d}`, onclick: () => this.startGame(d) }, [
      el('div', { class: 'diff-card-top' }, [di, el('span', { class: `sev-badge sev-${d}`, text: t(`diff.${d}`) })]),
      el('div', { class: 'diff-name', text: t(`diff.${d}.desc`) }),
      el('dl', { class: 'diff-meta' }, [
        el('div', {}, [el('dt', { text: t('card.skills') }), el('dd', { text: t(`skills.${d}`) })]),
        el('div', {}, [
          el('dt', { text: t('card.best') }),
          el('dd', { class: best ? 'best' : '', text: best ? formatTime(best) : t('card.noBest') }),
        ]),
      ]),
      el('span', { class: 'diff-play', text: t('card.play') + ' ›' }),
    ]);
  }

  private renderMenu(): void {
    this.scenario = null;
    this.finished = false;
    this.briefing = false;
    this.stopTimer();
    this.stopHero();
    clear(this.root);

    const totalScenarios = DIFFICULTIES.reduce((n, d) => n + SCENARIOS[d].length, 0);
    const serverArt = buildHeroServer(CALIBRATE);
    const heroArt = el('div', { class: `hero-art${serverArt ? ' hero-art--server' : ''}` }, [
      serverArt ?? (() => { const a = icon('servers', 132); a.classList.add('hero-art-icon'); return a; })(),
    ]);
    const hero = el('div', { class: `hero${serverArt ? ' hero--server' : ''}` }, [
      el('div', { class: 'hero-text' }, [
        el('span', { class: 'hero-eyebrow', text: t('hero.eyebrow') }),
        (() => { const h = el('h1', { class: 'hero-title' }); this.typeTitle(h, t('app.titleHero')); return h; })(),
        el('p', { class: 'hero-tagline', text: t('hero.tagline') }),
        el('div', { class: 'hero-actions' }, [
          el('button', { class: 'btn primary lg', text: '⚡ ' + t('hero.cta'), onclick: () => this.startGame('easy') }),
          el('button', { class: 'btn ghost on-dark', text: t('hero.ctaBoard'), onclick: () => this.renderLeaderboard('easy') }),
        ]),
        el('div', { class: 'hero-stats' }, [
          this.stat(String(totalScenarios), t('hero.stat.scenarios'), totalScenarios),
          this.stat('3', t('hero.stat.levels'), 3),
          this.stat(t('hero.minutes'), t('hero.stat.timeLimit')),
        ]),
      ]),
      heroArt,
    ]);

    const howto = el('div', { class: 'container' }, [
      el('div', { class: 'container-header' }, [el('h2', { class: 'container-title', text: t('howto.title') })]),
      el('div', { class: 'howto-grid' }, [
        this.howStep('search', 'howto.s1.t', 'howto.s1.d'),
        this.howStep('tools', 'howto.s2.t', 'howto.s2.d'),
        this.howStep('power', 'howto.s3.t', 'howto.s3.d'),
      ]),
    ]);

    const diff = el('div', { class: 'container' }, [
      el('div', { class: 'container-header' }, [el('h2', { class: 'container-title', text: t('menu.pickDifficulty') })]),
      el('div', { class: 'diff-grid' }, DIFFICULTIES.map((d) => this.renderDiffCard(d))),
    ]);

    const bg = el('div', { class: 'menu-bg' });
    this.root.appendChild(bg);
    const nav = this.topNav();
    nav.classList.add('topnav--dark');
    this.root.appendChild(nav);
    this.root.appendChild(el('div', { class: 'screen menu dark' }, [hero, howto, diff, this.footer()]));
    this.animateStats();
    this.stopHeroBg = startHeroCanvas(bg);
  }

  private stat(value: string, label: string, countTo?: number): HTMLElement {
    const valEl = el('span', { class: 'stat-value', text: countTo != null ? '0' : value });
    if (countTo != null) valEl.dataset.count = String(countTo);
    return el('div', { class: 'stat' }, [valEl, el('span', { class: 'stat-label', text: label })]);
  }

  private howStep(iconName: string, titleKey: string, descKey: string): HTMLElement {
    const ic = el('span', { class: 'how-icon' });
    ic.appendChild(icon(iconName, 26));
    return el('div', { class: 'how-step' }, [
      ic,
      el('div', {}, [
        el('div', { class: 'how-title', text: t(titleKey) }),
        el('div', { class: 'how-desc', text: t(descKey) }),
      ]),
    ]);
  }

  private footer(): HTMLElement {
    return el('div', { class: 'footer' }, [el('span', { text: t('footer.text') })]);
  }

  private resultStat(label: string, value: string, mod = ''): HTMLElement {
    return el('div', { class: `result-stat ${mod}` }, [
      el('span', { class: 'result-stat-label', text: label }),
      el('span', { class: 'result-stat-value', text: value }),
    ]);
  }

  // ===================== GAME =====================
  private startGame(difficulty: Difficulty): void {
    const forcedId = new URLSearchParams(location.search).get('scenario');
    const forced = forcedId ? scenarioById(forcedId) : undefined;
    this.scenario = forced ?? randomScenario(difficulty);
    this.difficulty = this.scenario.difficulty;
    this.placement = initialPlacement(this.scenario);
    this.computeLabels();
    this.finished = false;
    this.attempts = 0;
    this.zoom = null;
    this.stopTimer();
    if (CALIBRATE) this.beginPlay();
    else this.renderBriefing();
  }

  /** Peccy briefs the player on the problem before the timer starts. */
  private renderBriefing(): void {
    const sc = this.scenario;
    if (!sc) return;
    this.briefing = true;
    this.stopTimer();
    this.stopHero();
    clear(this.root);

    const card = el('div', { class: 'peccy-card' }, [
      el('div', { class: 'peccy-avatar' }, [el('img', { class: 'peccy-img', src: PECCY_URL, alt: 'Peccy' })]),
      el('div', { class: 'peccy-bubble' }, [
        el('div', { class: 'peccy-greeting', text: t('peccy.greeting') }),
        el('div', { class: 'peccy-title', text: t(sc.titleKey) }),
        el('div', { class: 'peccy-row' }, [
          el('span', { class: 'peccy-tag problem', text: t('peccy.problemLabel') }),
          el('span', { text: t(sc.symptomKey) }),
        ]),
        sc.hintKey
          ? el('div', { class: 'peccy-row' }, [
              el('span', { class: 'peccy-tag tip', text: t('peccy.hintLabel') }),
              el('span', { text: t(sc.hintKey) }),
            ])
          : null,
        el('button', { class: 'btn primary lg peccy-start', text: t('peccy.start'), onclick: () => this.beginPlay() }),
      ]),
    ]);

    this.root.appendChild(this.sciFiNav());
    this.root.appendChild(el('div', { class: 'screen briefing dark' }, [card]));
  }

  private beginPlay(): void {
    this.briefing = false;
    this.startMs = Date.now();
    this.pausedAt = 0;
    this.stopTimer();
    if (!CALIBRATE) this.timer = window.setInterval(() => this.tick(), 100);
    this.renderGame();
  }

  private timeLimitMs(): number {
    return TIME_LIMITS[this.difficulty];
  }

  private remainingMs(): number {
    return Math.max(0, this.timeLimitMs() - (Date.now() - this.startMs));
  }

  private tick(): void {
    if (this.finished) return;
    const remain = this.remainingMs();
    this.updateTimerUI(remain);
    if (remain <= 0) this.onLose();
  }

  private updateTimerUI(remain: number): void {
    const frac = Math.max(0, Math.min(1, remain / this.timeLimitMs()));
    const circumference = 2 * Math.PI * 25;
    const fill = this.root.querySelector('.timer-ring-fill') as SVGCircleElement | null;
    if (fill) fill.style.strokeDashoffset = String(circumference * (1 - frac));
    const val = this.root.querySelector('.timer-val');
    if (val) val.textContent = formatClock(remain);
    const timer = this.root.querySelector('.timer');
    if (timer) timer.classList.toggle('low', remain < 15_000);
  }

  private computeLabels(): void {
    this.serials.clear();
    this.memSlotNum.clear();
    const sc = this.scenario;
    if (!sc) return;
    let m = 0;
    for (const p of sc.parts) {
      if (partType(p.type).category === 'memory') this.serials.set(p.id, `M${++m}`);
    }
    let n = 0;
    for (const s of sc.slots) {
      if (partType(s.accepts[0]).category === 'memory') this.memSlotNum.set(s.id, ++n);
    }
  }

  private renderPart(partId: string, onBoard = false): HTMLElement {
    const part = this.scenario!.parts.find((p) => p.id === partId)!;
    const pt = partType(part.type);
    const serial = this.serials.get(partId);
    const art = onBoard && pt.boardImage ? pt.boardImage : pt.image;
    let visual: HTMLElement;
    if (art) {
      const img = el('img', { class: 'part-img', src: art, alt: t(pt.labelKey), draggable: 'false' });
      if (pt.scale) img.style.setProperty('--scale', String(pt.scale));
      visual = img;
    } else {
      visual = el('span', { class: 'part-icon', text: pt.icon });
    }
    return el('div', { class: `part part--${pt.category}`, draggable: 'false', title: t(pt.labelKey) + (serial ? ` ${serial}` : ''), dataset: { partId } }, [
      serial ? el('span', { class: 'part-serial', text: serial }) : null,
      visual,
      el('span', { class: 'part-label', text: t(pt.labelKey) }),
    ]);
  }

  /** Render a machine panel — as a background image with hotspot overlays
   *  when `panel.bg` art is present, otherwise as the fallback slot grid. */
  /** Build a positioned hotspot cell for a slot that has `pos`. */
  private hotspotCell(sid: string): HTMLElement | null {
    const slot = this.scenario!.slots.find((s) => s.id === sid);
    if (!slot) return null;
    const cell = this.renderSlot(sid, true);
    if (slot.pos) {
      cell.classList.add('hotspot');
      cell.style.left = `${slot.pos.x}%`;
      cell.style.top = `${slot.pos.y}%`;
      cell.style.width = `${slot.pos.w}%`;
      cell.style.height = `${slot.pos.h}%`;
      if (slot.pos.rotate || slot.pos.scale || slot.pos.imgW) {
        const img = cell.querySelector('.part-img') as HTMLElement | null;
        if (img) {
          if (slot.pos.rotate) img.style.setProperty('--rot', `${slot.pos.rotate}deg`);
          if (slot.pos.scale) img.style.setProperty('--scale', String(slot.pos.scale));
          if (slot.pos.imgW) img.style.setProperty('--imgw', `${slot.pos.imgW}%`);
        }
      }
    }
    return cell;
  }

  private glowFor(rect: { x: number; y: number; w: number; h: number }): HTMLElement {
    const glow = el('div', { class: 'hint-glow' });
    glow.style.left = `${rect.x}%`;
    glow.style.top = `${rect.y}%`;
    glow.style.width = `${rect.w}%`;
    glow.style.height = `${rect.h}%`;
    return glow;
  }

  /** Live monitor visual for the home-PC (easy) scene: black screen when the
   *  monitor has no power, "No Signal" when there's power but no video, and a
   *  faux Windows 11 desktop once display works (with a no-internet tray icon
   *  while the network cable is unplugged). */
  private buildScreenFx(): HTMLElement | null {
    const sc = this.scenario;
    if (!sc || sc.difficulty !== 'easy') return null;
    const { pcOn, monOn, hdmiOk, netOk } = desktopState(sc, this.placement);
    const state = !monOn ? 'off' : !pcOn || !hdmiOk ? 'nosignal' : 'desktop';

    const fx = el('div', { class: `screen-fx ${state}${state === 'desktop' && !netOk ? ' no-net' : ''}` });
    fx.style.left = `${SCREEN_DISPLAY.x}%`;
    fx.style.top = `${SCREEN_DISPLAY.y}%`;
    fx.style.width = `${SCREEN_DISPLAY.w}%`;
    fx.style.height = `${SCREEN_DISPLAY.h}%`;

    if (state === 'nosignal') {
      fx.appendChild(el('div', { class: 'sf-nosignal', text: t('fx.noSignal') }));
    } else if (state === 'desktop') {
      fx.appendChild(el('div', { class: 'sf-logo', html: WIN_LOGO_SVG }));
      const net = el('span', { class: `sf-net ${netOk ? 'ok' : 'bad'}`, html: WIFI_SVG });
      fx.appendChild(
        el('div', { class: 'sf-taskbar' }, [
          el('span', { class: 'sf-ico sf-start', html: WIN_LOGO_SVG }),
          el('span', { class: 'sf-ico' }),
          el('span', { class: 'sf-ico' }),
          net,
          el('span', { class: 'sf-clock', text: '09:41' }),
        ]),
      );
      if (!netOk) fx.appendChild(el('div', { class: 'sf-toast', text: '⚠ ' + t('fx.noInternet') }));
    }
    return fx;
  }

  private renderPanel(panel: PanelDef): HTMLElement {
    const title = el('div', { class: 'panel-title', text: t(panel.titleKey) });
    const bg = backgroundUrl(panel.bg);
    const props = panel.props ?? [];
    const insets = panel.insets ?? [];
    if (bg || props.length) {
      const stage = el('div', { class: `panel-stage${bg ? '' : ' scene'}` });
      if (bg) stage.appendChild(el('img', { class: 'stage-bg', src: bg, alt: '', draggable: 'false' }));
      for (const pr of props) {
        const url = backgroundUrl(pr.image);
        let im: HTMLElement;
        if (url) im = el('img', { class: 'scene-prop', src: url, alt: '', draggable: 'false' });
        else if (pr.image === 'internet') im = el('div', { class: 'scene-prop scene-prop-svg', html: INTERNET_SVG });
        else continue;
        im.style.left = `${pr.x}%`;
        im.style.top = `${pr.y}%`;
        im.style.width = `${pr.w}%`;
        im.style.height = `${pr.h}%`;
        if (pr.rotate) im.style.transform = `rotate(${pr.rotate}deg)`;
        stage.appendChild(im);
      }

      const screenFx = this.buildScreenFx();
      if (screenFx) stage.appendChild(screenFx);

      const insetSlotIds = new Set<string>();
      for (const ins of insets) for (const s of ins.slotIds) insetSlotIds.add(s);

      // power/data wires (right-angle polylines)
      if (panel.wires?.length) {
        const powered = (sid: string): boolean => {
          const occ = this.occupant(sid);
          return occ !== null && !this.scenario!.parts.find((p) => p.id === occ)?.faulty;
        };
        let svgInner = '';
        for (const w of panel.wires) {
          if (w.whenFilled && !w.whenFilled.every(powered)) continue;
          if (w.whenAnyFilled && !w.whenAnyFilled.some(powered)) continue;
          const coords = w.points.map((p) => `${p.x},${p.y}`);
          if (w.toAnyFilled) {
            const target = w.toAnyFilled.find(powered);
            if (!target) continue; // nothing connected on that end yet
            const s = this.scenario!.slots.find((sl) => sl.id === target);
            if (s?.pos) coords.push(`${s.pos.x + s.pos.w / 2},${s.pos.y + s.pos.h / 2}`);
          }
          const style = w.color ? ` style="stroke:${w.color}"` : '';
          svgInner += `<polyline points="${coords.join(' ')}" fill="none"${style}/>`;
        }
        if (svgInner) {
          stage.appendChild(
            el('div', { class: 'scene-wires', html: `<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%">${svgInner}</svg>` }),
          );
        }
      }

      for (const h of this.scenario!.hints ?? []) {
        if (typeof h === 'string' && insetSlotIds.has(h)) continue;
        const rect = typeof h === 'string' ? this.scenario!.slots.find((s) => s.id === h)?.pos : h;
        if (rect) stage.appendChild(this.glowFor(rect));
      }
      for (const sid of panel.slotIds) {
        if (insetSlotIds.has(sid)) continue;
        const cell = this.hotspotCell(sid);
        if (cell) stage.appendChild(cell);
      }
      for (const ins of insets) {
        const pulse = (this.scenario!.hints ?? []).some((h) => typeof h === 'string' && ins.slotIds.includes(h));
        const btn = el('button', { class: `magnifier${pulse ? ' pulse' : ''}`, text: '🔍', onclick: () => { this.zoom = ins.id; this.refreshBoard(); } });
        btn.style.left = `${ins.trigger.x}%`;
        btn.style.top = `${ins.trigger.y}%`;
        stage.appendChild(btn);
      }
      if (CALIBRATE) this.attachCalibration(stage);
      const open = insets.find((i) => i.id === this.zoom);
      if (open) stage.appendChild(this.renderZoom(open));
      if (panel.rot90 && !CALIBRATE) {
        return el('div', { class: 'panel has-stage' }, [title, this.rotateStage(stage)]);
      }
      return el('div', { class: 'panel has-stage' }, [title, stage]);
    }
    const grid = el('div', { class: 'slot-grid' }, panel.slotIds.map((sid) => this.renderSlot(sid)));
    if (panel.columns) grid.style.gridTemplateColumns = `repeat(${panel.columns}, minmax(0, 1fr))`;
    return el('div', { class: 'panel' }, [title, grid]);
  }

  /** Wrap a portrait stage so it renders rotated 90° clockwise (landscape).
   *  Hotspot coordinates stay authored against the portrait art; the wrapper is
   *  sized to the rotated bounding box and refits on resize. */
  private rotateStage(stage: HTMLElement): HTMLElement {
    const wrap = el('div', { class: 'stage-rot' });
    stage.classList.add('stage--rot90');
    wrap.appendChild(stage);
    const img = stage.querySelector('.stage-bg') as HTMLImageElement | null;
    const fit = (): void => {
      if (!wrap.isConnected) return;
      const parentW = wrap.parentElement?.clientWidth ?? 0;
      if (!parentW) return;
      const ratio = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1.64;
      const availH = Math.max(260, window.innerHeight - 380);
      const S = Math.min(availH, parentW / ratio); // portrait stage width in px
      stage.style.width = `${S}px`;
      wrap.style.width = `${S * ratio}px`;
      wrap.style.height = `${S}px`;
    };
    if (img && !img.complete) img.addEventListener('load', fit);
    const ro = new ResizeObserver(() => fit());
    requestAnimationFrame(() => {
      if (wrap.parentElement) ro.observe(wrap.parentElement);
      fit();
    });
    return wrap;
  }

  /** Zoom popup showing a device's detail image (e.g. rear I/O) with its hotspots. */
  private renderZoom(inset: { id: string; image: string; slotIds: string[]; width?: number }): HTMLElement {
    const url = backgroundUrl(inset.image);
    const zstage = el('div', { class: 'zoom-stage' });
    if (url) zstage.appendChild(el('img', { class: 'zoom-bg', src: url, alt: '', draggable: 'false' }));
    for (const h of this.scenario!.hints ?? []) {
      if (typeof h !== 'string' || !inset.slotIds.includes(h)) continue;
      const rect = this.scenario!.slots.find((s) => s.id === h)?.pos;
      if (rect) zstage.appendChild(this.glowFor(rect));
    }
    for (const sid of inset.slotIds) {
      const cell = this.hotspotCell(sid);
      if (cell) zstage.appendChild(cell);
    }
    if (CALIBRATE) this.attachCalibration(zstage);
    const card = el('div', { class: 'zoom-card' }, [
      el('button', { class: 'zoom-close', text: '✕', onclick: () => { this.zoom = null; this.refreshBoard(); } }),
      zstage,
    ]);
    if (inset.width) card.style.maxWidth = `${inset.width}px`;
    return el('div', { class: 'zoom-overlay' }, [card]);
  }

  /** Dev helper (?calibrate): drag a rectangle over a region to print a
   *  ready-to-paste `pos` object to the console. */
  private attachCalibration(stage: HTMLElement): void {
    stage.style.cursor = 'crosshair';
    const toPct = (cx: number, cy: number): { x: number; y: number } => {
      const r = stage.getBoundingClientRect();
      return { x: ((cx - r.left) / r.width) * 100, y: ((cy - r.top) / r.height) * 100 };
    };
    let start: { x: number; y: number } | null = null;
    let rubber: HTMLElement | null = null;

    stage.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation(); // don't let a nested stage (zoom) also start on the main stage
      start = toPct(e.clientX, e.clientY);
      rubber = el('div', { class: 'calib-rect' });
      rubber.style.left = `${start.x}%`;
      rubber.style.top = `${start.y}%`;
      stage.appendChild(rubber);
    });
    stage.addEventListener('pointermove', (e) => {
      if (!start || !rubber) return;
      const p = toPct(e.clientX, e.clientY);
      rubber.style.left = `${Math.min(start.x, p.x)}%`;
      rubber.style.top = `${Math.min(start.y, p.y)}%`;
      rubber.style.width = `${Math.abs(p.x - start.x)}%`;
      rubber.style.height = `${Math.abs(p.y - start.y)}%`;
    });
    stage.addEventListener('pointerup', (e) => {
      if (!start) return;
      const p = toPct(e.clientX, e.clientY);
      const x = Math.min(start.x, p.x).toFixed(1);
      const y = Math.min(start.y, p.y).toFixed(1);
      const w = Math.abs(p.x - start.x).toFixed(1);
      const h = Math.abs(p.y - start.y).toFixed(1);
      console.log(`pos: { x: ${x}, y: ${y}, w: ${w}, h: ${h} },`);
      start = null;
    });
  }

  private renderSlot(slotId: string, onBoard = false): HTMLElement {
    const slot = this.scenario!.slots.find((s) => s.id === slotId)!;
    const cat = partType(slot.accepts[0]).category;
    const occ = this.occupant(slotId);
    const num = this.memSlotNum.get(slotId);
    const labelText = (num ? `#${num} ` : '') + (slot.labelKey ? t(slot.labelKey) : '');
    return el(
      'div',
      {
        class: `slot slot--${cat}${slot.required && !slot.group ? ' required' : ''}${occ ? ' filled' : ' empty'}`,
        dataset: { drop: `slot:${slotId}` },
      },
      [
        el('div', { class: 'slot-label', text: labelText }),
        occ ? this.renderPart(occ, onBoard) : el('div', { class: 'slot-empty', text: t('game.empty') }),
      ],
    );
  }

  private renderGame(): void {
    const sc = this.scenario;
    if (!sc) return;
    this.stopHero();
    clear(this.root);

    const top = el('div', { class: 'action-bar' }, [
      el('button', { class: 'btn ghost', text: '‹ ' + t('game.quit'), onclick: () => this.renderMenu() }),
      el('div', { class: 'action-bar-main' }, [
        el('div', { class: 'game-title', text: t(sc.titleKey) }),
        el('span', { class: `sev-badge sev-${sc.difficulty}`, text: t(`diff.${sc.difficulty}`) }),
      ]),
      el('div', { class: 'attempts' }, [
        el('span', { class: 'attempts-label', text: t('game.attempts') }),
        el('span', { class: 'attempts-val', text: String(this.attempts) }),
      ]),
      el('div', { class: 'timer', html: `<svg class="timer-ring" viewBox="0 0 58 58"><circle class="timer-ring-bg" cx="29" cy="29" r="25"></circle><circle class="timer-ring-fill" cx="29" cy="29" r="25" stroke-dasharray="157.08" stroke-dashoffset="0"></circle></svg><div class="timer-center"><span class="timer-val"></span></div>` }),
      el('button', { class: 'btn', text: '↺ ' + t('game.reset'), onclick: () => this.resetBoard() }),
      el('button', { class: 'btn primary boot', text: '⏻ ' + t('game.bootTest'), onclick: () => this.bootTest() }),
    ]);

    const prog = requiredProgress(sc, this.placement);
    const pct = prog.total ? Math.round((prog.filled / prog.total) * 100) : 0;
    const objective = el('div', { class: 'objective' }, [
      el('div', { class: 'symptom' }, [
        el('div', { class: 'symptom-row' }, [
          el('span', { class: 'tag', text: t('game.symptom') }),
          el('span', { text: t(sc.symptomKey) }),
        ]),
        sc.hintKey
          ? el('details', { class: 'hint' }, [
              el('summary', { text: '💡 ' + t('game.hint') }),
              el('div', { text: t(sc.hintKey) }),
            ])
          : null,
      ]),
      el('div', { class: 'progress' }, [
        el('div', { class: 'progress-head' }, [
          el('span', { text: t('game.progress') }),
          el('span', { class: 'progress-num', text: `${prog.filled} / ${prog.total}` }),
        ]),
        el('div', { class: 'progress-track' }, [
          (() => {
            const bar = el('div', { class: 'progress-fill' });
            bar.style.width = `${pct}%`;
            return bar;
          })(),
        ]),
      ]),
    ]);

    const boardHost = el('div', { class: 'board-host' }, [this.buildBoard(sc)]);
    this.boardHost = boardHost;
    const screen = el('div', { class: 'screen game' }, [top, objective, boardHost]);
    this.root.appendChild(this.sciFiNav(true));
    this.root.appendChild(screen);
    this.attachDrag(screen);
    this.updateTimerUI(this.remainingMs());
  }

  /** Builds just the board (machine panels + spare/broken bins). */
  private buildBoard(sc: ScenarioDef): HTMLElement {
    const machine = el(
      'div',
      { class: `machine scene--${sc.difficulty === 'easy' ? 'desktop' : 'server'}` },
      sc.panels.map((panel) => this.renderPanel(panel)),
    );
    const bins = el('div', { class: 'bins' }, [
      el('div', { class: 'bin spare', dataset: { drop: 'spare' } }, [
        el('div', { class: 'bin-title', text: t('game.spare') }),
        el('div', { class: 'bin-items' }, this.partsAt('spare').map((id) => this.renderPart(id))),
      ]),
      el('div', { class: 'bin broken', dataset: { drop: 'broken' } }, [
        el('div', { class: 'bin-title', text: t('game.broken') }),
        el('div', { class: 'bin-items' }, this.partsAt('broken').map((id) => this.renderPart(id))),
      ]),
      sc.difficulty === 'hard'
        ? el('button', { class: 'btn remove-all', text: t('game.removeAll'), onclick: () => this.removeAllToBroken() })
        : null,
    ]);
    return el('div', { class: 'board' }, [machine, bins]);
  }

  /** Update only the board in place — no full re-render, so the timer, header
   *  and entrance animations don't replay when a part is moved. */
  private refreshBoard(movedId?: string): void {
    const sc = this.scenario;
    if (!sc || !this.boardHost) {
      this.renderGame();
      return;
    }
    clear(this.boardHost);
    this.boardHost.appendChild(this.buildBoard(sc));
    if (movedId) {
      const node = this.boardHost.querySelector(`[data-part-id="${movedId}"]`);
      if (node) node.classList.add('just-placed');
    }
    this.updateProgress();
  }

  private updateProgress(): void {
    const sc = this.scenario;
    if (!sc) return;
    const prog = requiredProgress(sc, this.placement);
    const pct = prog.total ? Math.round((prog.filled / prog.total) * 100) : 0;
    const fill = this.root.querySelector('.progress-fill') as HTMLElement | null;
    if (fill) fill.style.width = `${pct}%`;
    const num = this.root.querySelector('.progress-num');
    if (num) num.textContent = `${prog.filled} / ${prog.total}`;
  }

  // ===================== HELPERS =====================
  private countUp(node: HTMLElement, to: number, duration: number): void {
    const start = performance.now();
    const tickFn = (now: number): void => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      node.textContent = String(Math.round(to * eased));
      if (p < 1) requestAnimationFrame(tickFn);
    };
    requestAnimationFrame(tickFn);
  }

  private animateStats(): void {
    this.root.querySelectorAll<HTMLElement>('.stat-value[data-count]').forEach((node) => {
      this.countUp(node, Number(node.dataset.count), 900);
    });
  }

  /** Type the hero title out one character at a time with a blinking caret.
   *  Honors prefers-reduced-motion (shows it instantly). */
  private typeTitle(node: HTMLElement, text: string): void {
    const caret = el('span', { class: 'type-caret', text: '▋' });
    const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      node.textContent = text;
      node.appendChild(caret);
      return;
    }
    const textNode = document.createTextNode('');
    node.appendChild(textNode);
    node.appendChild(caret);
    let i = 0;
    const step = (): void => {
      if (!node.isConnected) return; // a newer menu render superseded this one
      textNode.textContent = text.slice(0, i);
      if (i <= text.length) {
        i += 1;
        window.setTimeout(step, 62);
      }
    };
    window.setTimeout(step, 220); // small lead-in
  }

  private celebrate(): void {
    const flash = el('div', { class: 'boot-flash' });
    this.root.appendChild(flash);
    window.setTimeout(() => flash.remove(), 1200);

    const layer = el('div', { class: 'confetti-layer' });
    document.body.appendChild(layer);
    const colors = ['#ff9900', '#006ce0', '#00802f', '#ffffff', '#ffd591'];
    for (let i = 0; i < 90; i++) {
      const p = el('div', { class: 'confetti-piece' });
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = `${2 + Math.random() * 2}s`;
      p.style.animationDelay = `${Math.random() * 0.6}s`;
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      if (Math.random() > 0.5) p.style.borderRadius = '50%';
      layer.appendChild(p);
    }
    window.setTimeout(() => layer.remove(), 4600);
  }

  /** Rendered size/transform of a part type as it appears installed in its slot
   *  (used to size bin-drag tokens to match the on-board look). */
  private slotImgDims(type: string): { w: number; h: number; transform: string } | null {
    const sc = this.scenario;
    const stage = this.root.querySelector('.panel-stage') as HTMLElement | null;
    if (!sc || !stage) return null;
    const slot = sc.slots.find((s) => s.pos && s.accepts.includes(type));
    if (!slot?.pos) return null;
    const sr = stage.getBoundingClientRect();
    const cellW = (slot.pos.w / 100) * sr.width;
    const cellH = (slot.pos.h / 100) * sr.height;
    const w = ((slot.pos.imgW ?? 100) / 100) * cellW;
    const scale = slot.pos.scale ?? 1;
    const rot = (slot.pos.rotate ?? 0) + (sc.panels.some((p) => p.rot90) && !CALIBRATE ? 90 : 0);
    const transform = rot || scale !== 1 ? `rotate(${rot}deg) scale(${scale})` : 'none';
    return { w, h: cellH, transform };
  }

  private attachDrag(container: HTMLElement): void {
    let drag: { partId: string; clone: HTMLElement; source: HTMLElement; gx: number; gy: number; lw: number; lh: number } | null = null;

    const dropTargetAt = (x: number, y: number): HTMLElement | null => {
      const node = document.elementFromPoint(x, y) as HTMLElement | null;
      return node ? (node.closest('[data-drop]') as HTMLElement | null) : null;
    };

    const onMove = (e: PointerEvent): void => {
      if (!drag) return;
      const cx = e.clientX - drag.gx;
      const cy = e.clientY - drag.gy;
      drag.clone.style.left = `${cx - drag.lw / 2}px`;
      drag.clone.style.top = `${cy - drag.lh / 2}px`;
      container.querySelectorAll('.drop-hover').forEach((n) => n.classList.remove('drop-hover'));
      const dt = dropTargetAt(e.clientX, e.clientY);
      if (dt) dt.classList.add('drop-hover');
    };

    const onUp = (e: PointerEvent): void => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      const d = drag;
      drag = null;
      if (!d) return;
      d.clone.remove();
      d.source.style.visibility = ''; // restore (harmless when the board rebuilds)
      const dt = dropTargetAt(e.clientX, e.clientY);
      if (dt && dt.dataset.drop) {
        const code = dt.dataset.drop;
        if (code === 'spare') this.movePart(d.partId, { kind: 'spare' });
        else if (code === 'broken') this.movePart(d.partId, { kind: 'broken' });
        else if (code.startsWith('slot:')) this.movePart(d.partId, { kind: 'slot', slotId: code.slice(5) });
      }
    };

    container.addEventListener('pointerdown', (e) => {
      if (CALIBRATE) return; // authoring mode: let calibration handle pointer events
      const target = (e.target as HTMLElement).closest('.part') as HTMLElement | null;
      if (!target || this.finished || !target.dataset.partId) return;
      e.preventDefault();
      const partId = target.dataset.partId;
      const srcImg = target.querySelector('.part-img') as HTMLImageElement | null;
      const part = this.scenario?.parts.find((p) => p.id === partId);
      const board = part ? partType(part.type).boardImage : undefined;
      const fromSlot = !!target.closest('.slot.hotspot');
      const useSimple = this.difficulty === 'easy'; // easy keeps the original drag style
      // Bin drags: render the token at the module's on-board (installed) size.
      const dims = !fromSlot && srcImg && part && !useSimple ? this.slotImgDims(part.type) : null;

      let clone: HTMLElement;
      let lw: number;
      let lh: number;
      let cx0: number;
      let cy0: number;
      if (srcImg && dims) {
        lw = dims.w;
        lh = dims.h;
        const cimg = document.createElement('img');
        cimg.className = 'part-img drag-clone';
        cimg.src = board ?? srcImg.src;
        cimg.style.width = `${dims.w}px`;
        cimg.style.height = `${dims.h}px`;
        cimg.style.transform = dims.transform;
        clone = cimg;
        cx0 = e.clientX; // centre the freshly-picked module on the cursor
        cy0 = e.clientY;
      } else if (srcImg && !useSimple) {
        // Slot drags (medium/hard): match the visible image exactly, grab preserved.
        const rot90 = !!target.closest('.stage--rot90'); // keep the rotated-board look
        const cs = getComputedStyle(srcImg);
        const r = srcImg.getBoundingClientRect();
        lw = parseFloat(cs.width) || r.width;
        lh = parseFloat(cs.height) || r.height;
        cx0 = r.left + r.width / 2;
        cy0 = r.top + r.height / 2;
        const cimg = document.createElement('img');
        cimg.className = 'part-img drag-clone';
        cimg.src = board ?? srcImg.src;
        cimg.style.width = cs.width;
        cimg.style.height = cs.height;
        const own = cs.transform === 'none' ? '' : cs.transform;
        cimg.style.transform = `${rot90 ? 'rotate(90deg) ' : ''}${own}`.trim() || 'none';
        clone = cimg;
      } else {
        // Easy (original style) or no-image fallback: clone the node as-is.
        const r = target.getBoundingClientRect();
        lw = r.width;
        lh = r.height;
        cx0 = r.left + r.width / 2;
        cy0 = r.top + r.height / 2;
        clone = target.cloneNode(true) as HTMLElement;
        clone.classList.add('drag-clone');
        clone.style.width = `${r.width}px`;
      }
      document.body.appendChild(clone);
      if (!useSimple) target.style.visibility = 'hidden'; // lift the original out (medium/hard only)
      clone.style.left = `${cx0 - lw / 2}px`;
      clone.style.top = `${cy0 - lh / 2}px`;
      drag = { partId, clone, source: target, gx: e.clientX - cx0, gy: e.clientY - cy0, lw, lh };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  }

  private resetBoard(): void {
    if (!this.scenario || this.finished) return;
    this.placement = initialPlacement(this.scenario);
    this.refreshBoard();
  }

  /** Hard-mode helper: pull every installed module into the Broken bin at once. */
  private removeAllToBroken(): void {
    if (!this.scenario || this.finished) return;
    for (const p of this.scenario.parts) {
      if (this.placement.get(p.id)?.kind === 'slot') this.placement.set(p.id, { kind: 'broken' });
    }
    this.refreshBoard();
  }

  private bootTest(): void {
    if (!this.scenario || this.finished) return;
    this.attempts++;
    const av = this.root.querySelector('.attempts-val');
    if (av) av.textContent = String(this.attempts);

    const result = evaluateBoot(this.scenario, this.placement);
    this.pauseTimer();
    this.showBootPopup(result);
  }

  /** Terminal-style boot-test popup. Timer stays paused while it's open. */
  private showBootPopup(result: ReturnType<typeof evaluateBoot>): void {
    const body = el('div', { class: 'diag-body' });
    body.appendChild(el('div', { class: 'diag-line info reveal', text: t('diag.post.start') }));

    const step = 240;
    result.diagnostics.forEach((d, i) => {
      const line = el('div', { class: `diag-line ${d.level} reveal`, text: t(d.key, d.params) });
      line.style.animationDelay = `${(i + 1) * step}ms`;
      body.appendChild(line);
    });

    const footer = el('div', { class: 'boot-popup-footer' });
    const status = result.status ?? (result.booted ? 'ok' : 'fail');
    const card = el('div', { class: `boot-popup ${status}` }, [
      el('div', { class: 'boot-popup-bar' }, [
        el('span', { class: 'boot-popup-dot' }),
        el('span', { class: 'boot-popup-dot' }),
        el('span', { class: 'boot-popup-dot' }),
        el('span', { class: 'boot-popup-titlebar', text: t('game.diagnostics') }),
      ]),
      body,
      footer,
    ]);
    const overlay = el('div', { class: 'overlay boot-overlay' }, [card]);
    this.root.appendChild(overlay);

    const total = (result.diagnostics.length + 1) * step;
    if (result.booted) {
      window.setTimeout(() => {
        footer.appendChild(el('div', { class: 'boot-popup-status ok', text: t('game.bootPassed') }));
        window.setTimeout(() => {
          overlay.remove();
          if (!this.finished) this.onWin();
        }, 700);
      }, total + 300);
    } else {
      const fail = status === 'fail';
      window.setTimeout(() => {
        footer.appendChild(
          el('div', {
            class: `boot-popup-status ${fail ? 'fail' : 'partial'}`,
            text: fail ? t('game.bootFailed') : t('game.bootPartial'),
          }),
        );
        footer.appendChild(
          el('button', {
            class: 'btn primary',
            text: t('game.continueRepair'),
            onclick: () => {
              overlay.remove();
              this.resumeTimer();
            },
          }),
        );
      }, total + 200);
    }
  }

  private onWin(): void {
    this.finished = true;
    this.stopTimer();
    const timeMs = Date.now() - this.startMs;
    this.showResultOverlay(true, timeMs);
  }

  private onLose(): void {
    this.finished = true;
    this.stopTimer();
    this.showResultOverlay(false, this.timeLimitMs());
  }

  private showResultOverlay(win: boolean, timeMs: number): void {
    const sc = this.scenario!;
    const card = el('div', { class: `result-card ${win ? 'win' : 'lose'}` }, []);

    if (win) {
      const nameInput = el('input', {
        class: 'name-input',
        type: 'text',
        maxlength: '20',
        placeholder: t('win.nickname'),
      }) as HTMLInputElement;

      const save = (): void => {
        const nick = nameInput.value.trim() || '—';
        addEntry({
          nickname: nick,
          difficulty: this.difficulty,
          scenarioId: sc.id,
          timeMs,
          recordedAt: Date.now(),
        });
        this.renderLeaderboard(this.difficulty);
      };

      card.append(
        el('div', { class: 'boot-anim', text: '🖥️' }),
        el('h2', { class: 'result-title', text: t('win.title') }),
        el('div', { class: 'result-stats' }, [
          this.resultStat(t('win.time'), formatTime(timeMs), 'big'),
          this.resultStat(t('win.difficulty'), t(`diff.${this.difficulty}`)),
          this.resultStat(t('win.attempts'), String(this.attempts)),
        ]),
        el('label', { class: 'name-label', text: t('win.enterName') }),
        nameInput,
        el('div', { class: 'result-actions' }, [
          el('button', { class: 'btn primary', text: t('win.save'), onclick: save }),
          el('button', { class: 'btn ghost', text: t('win.skip'), onclick: () => this.renderMenu() }),
        ]),
      );
      setTimeout(() => nameInput.focus(), 50);
    } else {
      card.append(
        el('div', { class: 'boot-anim sad', text: '⌛' }),
        el('h2', { class: 'result-title', text: t('lose.title') }),
        el('p', { text: t('lose.desc') }),
        el('div', { class: 'result-actions' }, [
          el('button', { class: 'btn primary', text: t('common.retry'), onclick: () => this.startGame(this.difficulty) }),
          el('button', { class: 'btn ghost', text: t('common.menu'), onclick: () => this.renderMenu() }),
        ]),
      );
    }

    const overlay = el('div', { class: 'overlay' }, [card]);
    card.append(this.qrSection());
    this.root.appendChild(overlay);
    if (win) this.celebrate();
  }

  /** Prize-survey QR block shown on the result popup (placeholder until a
   *  src/assets/qr.* file is added). */
  private qrSection(): HTMLElement {
    const box = QR_IMAGE_URL
      ? el('div', { class: 'qr-box' }, [el('img', { class: 'qr-img', src: QR_IMAGE_URL, alt: 'QR' })])
      : el('div', { class: 'qr-box placeholder' }, [el('span', { class: 'qr-ph', text: 'QR' })]);
    return el('div', { class: 'qr-section' }, [box, el('div', { class: 'qr-caption', text: t('qr.caption') })]);
  }

  // ===================== LEADERBOARD =====================
  private renderLeaderboard(difficulty: Difficulty): void {
    this.scenario = null;
    this.finished = false;
    this.briefing = false;
    this.stopTimer();
    this.stopHero();
    clear(this.root);

    const body = el('div', { class: 'lb-body' });
    this.fillLeaderboard(body, difficulty);

    this.root.appendChild(this.sciFiNav());
    this.root.appendChild(
      el('div', { class: 'screen leaderboard dark' }, [
        el('div', { class: 'page-header with-back' }, [
          el('button', { class: 'btn ghost', text: '‹ ' + t('common.menu'), onclick: () => this.renderMenu() }),
          el('h1', { class: 'page-title', text: t('lb.title') }),
        ]),
        body,
      ]),
    );
  }

  /** Fill/refresh only the leaderboard body (tabs + table + actions) — no full re-render. */
  private fillLeaderboard(body: HTMLElement, difficulty: Difficulty): void {
    clear(body);
    const tabs = el('div', { class: 'lb-tabs' }, DIFFICULTIES.map((d) =>
      el('button', {
        class: `lb-tab${d === difficulty ? ' active' : ''}`,
        text: t(`diff.${d}`),
        onclick: () => this.fillLeaderboard(body, d),
      }),
    ));

    const rows = getBoard(difficulty);
    const table = rows.length
      ? el('table', { class: 'lb-table' }, [
          el('thead', {}, [
            el('tr', {}, [
              el('th', { text: t('lb.rank') }),
              el('th', { text: t('lb.name') }),
              el('th', { text: t('lb.timeCol') }),
              el('th', { text: t('lb.date') }),
            ]),
          ]),
          el('tbody', {}, rows.map((e, i) =>
            el('tr', { class: i < 3 ? 'top' : '' }, [
              el('td', { text: String(i + 1) }),
              el('td', { text: e.nickname }),
              el('td', { text: formatTime(e.timeMs) }),
              el('td', { text: new Date(e.recordedAt).toLocaleDateString() }),
            ]),
          )),
        ])
      : el('div', { class: 'lb-empty', text: t('lb.empty') });

    const actions = el('div', { class: 'lb-actions' }, [
      el('button', { class: 'btn', text: '⬇ ' + t('lb.exportCsv'), onclick: () => downloadCsv(difficulty) }),
      el('button', {
        class: 'btn danger',
        text: t('lb.clear'),
        onclick: () => {
          if (confirm(t('lb.clearConfirm'))) {
            clearBoard(difficulty);
            this.fillLeaderboard(body, difficulty);
          }
        },
      }),
    ]);

    body.appendChild(tabs);
    body.appendChild(el('div', { class: 'container' }, [el('div', { class: 'lb-content' }, [table])]));
    body.appendChild(actions);
  }
}
