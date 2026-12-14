import { Component, DestroyRef, ElementRef, afterNextRender, effect, inject, input, viewChild } from '@angular/core';
import { LangService, T } from '../lang';
import { ThemeService } from '../theme';

// Kullandığım teknolojilerin vektör haritası. Düğümler sürüklenir, teller çekilir,
// üzerine gelinen düğümün bağlantıları öne çıkar.

/** [yarıçap, x, y] (konumlar 0-1) */
type Spot = [number, number, number];

/** Ana başlıklar; merkezden bunlara, bunlardan da teknolojilere dallanır */
const GROUPS: Record<string, { name: T; spot: Spot }> = {
  mimari: { name: { tr: 'Mimari', en: 'Architecture' }, spot: [17, 0.36, 0.23] },
  web: { name: { tr: 'Web ve API', en: 'Web and APIs' }, spot: [17, 0.205, 0.38] },
  mobil: { name: { tr: 'Mobil ve gömülü', en: 'Mobile and embedded' }, spot: [17, 0.205, 0.69] },
  izleme: { name: { tr: 'İzleme', en: 'Monitoring' }, spot: [17, 0.345, 0.76] },
  yayin: { name: { tr: 'Yayın', en: 'Deployment' }, spot: [17, 0.54, 0.77] },
  veri: { name: { tr: 'Veri', en: 'Data' }, spot: [17, 0.635, 0.5] },
  mesaj: { name: { tr: 'Mesajlaşma', en: 'Messaging' }, spot: [17, 0.59, 0.21] },
};
const NODES: Record<string, Spot> = {
  '.NET': [58, 0.455, 0.48],
  'Clean Architecture': [9, 0.256, 0.175],
  'Modular Monolith': [9, 0.28, 0.05],
  CQRS: [9, 0.38, 0.05],
  Microservices: [9, 0.452, 0.08],
  'N-Layer': [9, 0.535, 0.05],
  Angular: [14, 0.085, 0.17],
  WebRTC: [9, 0.16, 0.13],
  JavaScript: [9, 0.05, 0.32],
  SOAP: [9, 0.095, 0.42],
  REST: [9, 0.045, 0.5],
  SignalR: [12, 0.12, 0.54],
  Flutter: [15, 0.08, 0.69],
  ESP32: [10, 0.05, 0.86],
  'C++': [9, 0.11, 0.92],
  'CAN-bus': [9, 0.17, 0.92],
  Sentry: [9, 0.235, 0.89],
  Serilog: [9, 0.295, 0.92],
  Grafana: [9, 0.36, 0.92],
  Elasticsearch: [11, 0.42, 0.87],
  Docker: [13, 0.472, 0.915],
  Kubernetes: [13, 0.553, 0.925],
  'Argo CD': [9, 0.63, 0.885],
  'GitHub Actions': [9, 0.65, 0.755],
  MassTransit: [20, 0.7, 0.21],
  'Quorum Queue': [12, 0.83, 0.16],
  RabbitMQ: [22, 0.93, 0.14],
  'EF Core': [21, 0.728, 0.5],
  RDBMS: [23, 0.88, 0.545],
  'SQL Server': [15, 0.95, 0.36],
  PostgreSQL: [18, 0.955, 0.54],
  MySQL: [14, 0.945, 0.72],
  MongoDB: [14, 0.72, 0.73],
  Redis: [17, 0.8, 0.77],
};
/** Bir düğümün özellikleri; merkezin çevresine güneş ışını gibi saçılır. ad: açı (derece, 0 sağ, 90 aşağı) */
const FEATURES: Record<string, Record<string, number>> = {
  MassTransit: { Consumer: -145, Retry: -90, Saga: -52, Outbox: 28 },
  'EF Core': { LINQ: -145, Migrations: -90, 'Change Tracking': -35, Concurrency: 55, 'Split Query': 128 },
};
/** [kaynak, hedef, tel sayısı] */
const EDGES: [string, string, number][] = [
  ...Object.keys(GROUPS).map((id): [string, string, number] => ['.NET', id, 8]),
  ...Object.entries({
    mimari: ['Clean Architecture', 'Modular Monolith', 'CQRS', 'Microservices', 'N-Layer'],
    web: ['Angular', 'JavaScript', 'REST', 'SOAP', 'SignalR', 'WebRTC'],
    mobil: ['Flutter', 'ESP32', 'C++', 'CAN-bus'],
    izleme: ['Sentry', 'Serilog', 'Grafana', 'Elasticsearch'],
    yayin: ['Docker', 'Kubernetes', 'Argo CD', 'GitHub Actions'],
    veri: ['MongoDB', 'Redis'],
  }).flatMap(([id, items]) => items.map((item): [string, string, number] => [id, item, 3])),
  ['mesaj', 'MassTransit', 6], ['MassTransit', 'Quorum Queue', 6], ['Quorum Queue', 'RabbitMQ', 6],
  ['veri', 'EF Core', 6], ['EF Core', 'RDBMS', 6],
  ['RDBMS', 'SQL Server', 5], ['RDBMS', 'PostgreSQL', 5], ['RDBMS', 'MySQL', 5],
  ...Object.entries(FEATURES).flatMap(([of, items]) => Object.keys(items).map((item): [string, string, number] => [of, item, 1])),
];

const WHITE = '#ffffff';
const BLUE = '#1f4be0';

/** center: özellik noktasının bağlı olduğu düğüm; hx, hy o zaman merkeze göre uzaklıktır */
interface Node { label: string; leaf: boolean; group?: T; half: number; center?: Node; hx: number; hy: number; x: number; y: number; vx: number; vy: number; r: number; }
interface Edge { a: Node; b: Node; n: number; ox: number; oy: number; vx: number; vy: number; glow: number; phase: number; }
type Curve = [number, number, number, number, number, number, number, number];

@Component({
  selector: 'app-network',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styles: `
    :host { display: block; overflow: auto hidden; overscroll-behavior-x: contain; scrollbar-width: thin; scrollbar-color: rgb(143 176 255 / 0.45) transparent; }
    canvas { position: absolute; top: 0; left: 0; width: 100%; height: 100%; touch-action: pan-x pan-y; }
    /* Telefonda harita küçülmez, yana kaydırılır */
    @media (max-width: 760px) { canvas { width: 78rem; } }
  `,
})
export class Network {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  /** Düğümlerin dizildiği alan; tuval daha büyüktür, düğümler menünün altına kadar sürüklenebilir */
  readonly area = input.required<HTMLElement>();
  private readonly destroyRef = inject(DestroyRef);

  private readonly lang = inject(LangService);
  private readonly theme = inject(ThemeService);
  private redraw = () => {};

  constructor() {
    effect(() => {
      this.lang.current();
      this.theme.current();
      this.redraw();
    });
    afterNextRender(() => this.start());
  }

  private start() {
    const canvas = this.canvas().nativeElement;
    const host = canvas.parentElement!;
    const g = canvas.getContext('2d');
    if (!g) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const nodes: Node[] = [
      ...Object.entries(NODES).map(([label, spot]) => ({ label, spot, group: undefined })),
      ...Object.entries(GROUPS).map(([label, { name, spot }]) => ({ label, spot, group: name })),
    ].map(({ label, group, spot: [r] }) => ({ label, group, leaf: false, half: r, hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, r }));
    const byName = (label: string) => nodes.find((n) => n.label === label)!;
    for (const [of, items] of Object.entries(FEATURES)) {
      for (const label of Object.keys(items)) nodes.push({ label, leaf: true, half: 4.5, center: byName(of), hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, r: 4.5 });
    }
    const edges: Edge[] = EDGES.map(([a, b, n], i) => ({ a: byName(a), b: byName(b), n, ox: 0, oy: 0, vx: 0, vy: 0, glow: 0, phase: i * 0.37 }));
    // Her düğümün altında kalan dal; başlığın üzerine gelince tamamı yanar
    const branch = new Map(nodes.map((n) => [n, new Set([n])]));
    for (const [n, set] of branch) {
      if (n.label === '.NET') continue;
      for (const m of set) for (const e of edges) if (e.a === m) set.add(e.b);
    }
    const lit = (e: Edge) => !!hover && (e.a === hover || e.b === hover || branch.get(hover)!.has(e.a));
    const pointer = { x: -999, y: -999, dx: 0, dy: 0 };
    let w = 0, h = 0, top = 0, room = 0, scale = 1;
    let hover: Node | null = null;
    let held: Node | null = null;
    let time = 0;
    let drawn = still ? 1 : 0;

    const color = { ink: '', bg: '', wire: '' };
    const readColors = () => {
      const css = getComputedStyle(document.documentElement);
      for (const key of ['ink', 'bg', 'wire'] as const) color[key] = css.getPropertyValue(`--${key}`).trim();
    };
    readColors();

    const layout = () => {
      if (!canvas.clientWidth || !canvas.clientHeight) return;
      // Telefonda harita kaydırılır; ilk açılışta merkez ortada dursun
      if (!w) host.scrollLeft = canvas.clientWidth * NODES['.NET'][1] - host.clientWidth / 2;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const box = this.area().getBoundingClientRect();
      top = box.top - canvas.getBoundingClientRect().top;
      room = box.height;
      scale = Math.min(Math.max(Math.min(w / 1300, room / 560), 0.6), 1.5);
      const dpr = Math.min(devicePixelRatio, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes.filter((n) => !n.leaf).forEach((n) => {
        const [r, x, y] = NODES[n.label] ?? GROUPS[n.label].spot;
        n.r = r * scale;
        n.hx = n.x = w * x;
        n.hy = n.y = top + room * y;
      });
      for (const n of nodes) {
        if (!n.center) continue;
        const angle = (FEATURES[n.center.label][n.label] * Math.PI) / 180;
        const reach = n.center.r + Math.max(44 * scale, 34);
        n.hx = Math.cos(angle) * reach;
        n.hy = Math.sin(angle) * reach;
        n.x = n.center.x + n.hx;
        n.y = n.center.y + n.hy;
      }
      draw();
    };

    /** k. telin eğrisi; teller uçta toplanır, ortada yelpaze gibi açılır */
    const curve = (e: Edge, k: number): Curve => {
      const t = e.n > 1 ? (k / (e.n - 1)) * 2 - 1 : 0;
      const bend = 1 + t * 0.35;
      const ea = t * e.a.r * 0.72, eb = t * e.b.r * 0.72;
      const fan = t * e.n * 2.6 * scale;
      const px = e.ox * bend, py = e.oy * bend;
      // Özellikler merkezden düz ışın olarak çıkar
      if (e.b.leaf) {
        const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y;
        return [e.a.x, e.a.y, e.a.x + dx / 3 + px, e.a.y + dy / 3 + py, e.a.x + (dx * 2) / 3 + px, e.a.y + (dy * 2) / 3 + py, e.b.x, e.b.y];
      }
      // Tel, iki uç birbirine hangi yönde uzaksa o yönde çıkar
      if (Math.abs(e.b.hy - e.a.hy) > Math.abs(e.b.hx - e.a.hx)) {
        const d = (e.b.y - e.a.y) * 0.5;
        return [e.a.x + ea, e.a.y, e.a.x + ea + fan + px, e.a.y + d + py, e.b.x + eb - fan + px, e.b.y - d + py, e.b.x + eb, e.b.y];
      }
      const d = (e.b.x - e.a.x) * 0.5;
      return [e.a.x, e.a.y + ea, e.a.x + d + px, e.a.y + ea + fan + py, e.b.x - d + px, e.b.y + eb - fan + py, e.b.x, e.b.y + eb];
    };
    const at = (c: Curve, t: number) => {
      const u = 1 - t, p = u * u * u, q = 3 * u * u * t, r = 3 * u * t * t, s = t * t * t;
      return [p * c[0] + q * c[2] + r * c[4] + s * c[6], p * c[1] + q * c[3] + r * c[5] + s * c[7]];
    };

    const draw = () => {
      g.clearRect(0, 0, w, h);
      for (const e of edges) {
        const dim = hover && !lit(e);
        g.lineWidth = ((e.b.leaf ? 1.7 : 1.15) + e.glow * 0.5) * Math.max(scale, 0.8);
        for (let k = 0; k < e.n; k++) {
          const c = curve(e, k);
          g.globalAlpha = dim ? 0.16 : e.b.leaf ? 1 : 0.62 + e.glow * 0.38;
          g.strokeStyle = e.glow > 0.5 ? color.ink : color.wire;
          if (drawn < 1) { g.setLineDash([2400]); g.lineDashOffset = 2400 * (1 - drawn); }
          g.beginPath();
          g.moveTo(c[0], c[1]);
          g.bezierCurveTo(c[2], c[3], c[4], c[5], c[6], c[7]);
          g.stroke();
          g.setLineDash([]);
          if (k % 3 === 1 && drawn >= 1 && !still) {
            const [x, y] = at(c, (time * 0.13 + e.phase + k * 0.29) % 1);
            g.globalAlpha = dim ? 0.2 : 1;
            g.fillStyle = color.ink;
            g.beginPath();
            g.arc(x, y, 2.9 * scale, 0, 7);
            g.fill();
          }
        }
        // Seçili bağlantıda kalem aracının tutamaçları
        if (e.glow > 0.05 && !e.b.leaf && (e.a === hover || e.b === hover)) {
          const c = curve(e, e.n >> 1);
          g.globalAlpha = e.glow;
          g.strokeStyle = g.fillStyle = color.ink;
          g.lineWidth = 1;
          for (const [x0, y0, x1, y1] of [[c[0], c[1], c[2], c[3]], [c[6], c[7], c[4], c[5]]]) {
            g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
            g.fillRect(x1 - 3.5, y1 - 3.5, 7, 7);
          }
        }
      }
      g.textBaseline = 'middle';
      nodes.forEach((n) => {
        const main = n.label === '.NET';
        const dim = hover && hover !== n && !edges.some((e) => lit(e) && (e.a === n || e.b === n));
        g.globalAlpha = 1;
        g.fillStyle = main ? color.ink : n === hover || n.leaf ? color.ink : BLUE;
        g.strokeStyle = color.ink;
        g.lineWidth = 1.5;
        g.beginPath();
        if (n.group) {
          const name = this.lang.t(n.group);
          g.font = `600 ${Math.max(16 * scale, 13)}px 'Familjen Grotesk Variable', sans-serif`;
          n.r = Math.max(17 * scale, 14);
          n.half = g.measureText(name).width / 2 + n.r * 0.85;
          g.roundRect(n.x - n.half, n.y - n.r, n.half * 2, n.r * 2, n.r);
          g.fill();
          g.stroke();
          g.textAlign = 'center';
          g.fillStyle = n === hover ? color.bg : WHITE;
          g.fillText(name, n.x, n.y + 1);
          return;
        }
        g.arc(n.x, n.y, n.r, 0, 7);
        g.fill();
        g.stroke();
        g.globalAlpha = dim ? 0.45 : 1;
        if (main) {
          g.textAlign = 'center';
          g.fillStyle = color.bg;
          g.font = `600 ${34 * scale}px 'Familjen Grotesk Variable', sans-serif`;
          g.fillText(n.label, n.x, n.y + 1);
          return;
        }
        if (n.leaf) {
          g.font = `450 ${Math.max(14 * scale, 12)}px 'Familjen Grotesk Variable', sans-serif`;
          // Yazı ışının dışa bakan ucunda durur
          const side = Math.abs(n.hx) < 4 ? 0 : Math.sign(n.hx);
          const x = n.x + side * 11, y = n.y + (side ? 1 : -15);
          g.textAlign = side > 0 ? 'left' : side < 0 ? 'right' : 'center';
          g.strokeStyle = color.bg;
          g.lineWidth = 5;
          g.lineJoin = 'round';
          g.globalAlpha = 1;
          g.strokeText(n.label, x, y);
          g.globalAlpha = dim ? 0.45 : 1;
          g.fillStyle = color.ink;
          g.fillText(n.label, x, y);
          return;
        }
        const size = Math.max(14.5 * scale, 12);
        g.font = `550 ${size}px 'Familjen Grotesk Variable', sans-serif`;
        g.textAlign = 'center';
        const half = g.measureText(n.label).width / 2 + 10;
        const x = Math.min(Math.max(n.x, half), w - half);
        const y = n.y + n.r + size * 0.95;
        // Telin üstünde okunabilsin diye zemin renginde kontur
        g.strokeStyle = color.bg;
        g.lineWidth = 6;
        g.lineJoin = 'round';
        g.globalAlpha = 1;
        g.strokeText(n.label, x, y);
        g.globalAlpha = dim ? 0.45 : 1;
        g.fillStyle = color.ink;
        g.fillText(n.label, x, y);
      });
      g.globalAlpha = 1;
    };

    const step = (dt: number) => {
      time += dt;
      drawn = Math.min(1, drawn + dt / 1.5);
      const damp = Math.exp(-4.2 * dt);
      nodes.forEach((n, i) => {
        if (n === held) {
          n.vx = n.vy = 0;
          n.x += (pointer.x - n.x) * 0.35;
          n.y += (pointer.y - n.y) * 0.35;
          return;
        }
        const tx = (n.center?.x ?? 0) + n.hx + Math.sin(time * 0.5 + i * 1.7) * (n.leaf ? 1.5 : 5) * scale;
        const ty = (n.center?.y ?? 0) + n.hy + Math.cos(time * 0.43 + i * 2.3) * (n.leaf ? 1.5 : 7) * scale;
        n.vx = (n.vx + (tx - n.x) * 38 * dt) * damp;
        n.vy = (n.vy + (ty - n.y) * 38 * dt) * damp;
        n.x += n.vx * dt;
        n.y += n.vy * dt;
      });
      for (const e of edges) {
        const on = lit(e) ? 1 : 0;
        e.glow += (on - e.glow) * Math.min(1, dt * 10);
        if ((pointer.dx || pointer.dy) && !held) {
          const c = curve(e, e.n >> 1);
          let best = 1e9;
          for (let t = 0.15; t < 0.9; t += 0.1) {
            const [x, y] = at(c, t);
            best = Math.min(best, Math.hypot(x - pointer.x, y - pointer.y));
          }
          const reach = 70 * scale;
          if (best < reach) {
            const f = (1 - best / reach) * 14;
            e.vx += Math.max(-40, Math.min(40, pointer.dx)) * f;
            e.vy += Math.max(-40, Math.min(40, pointer.dy)) * f;
          }
        }
        const soft = Math.exp(-3 * dt);
        e.vx = (e.vx - e.ox * 130 * dt) * soft;
        e.vy = (e.vy - e.oy * 130 * dt) * soft;
        e.ox += e.vx * dt;
        e.oy += e.vy * dt;
      }
      pointer.dx = pointer.dy = 0;
    };

    this.redraw = () => {
      readColors();
      draw();
    };
    const abort = new AbortController();
    const resize = new ResizeObserver(layout);
    resize.observe(canvas);
    resize.observe(this.area());
    void document.fonts.load("600 20px 'Familjen Grotesk Variable'").then(draw);

    let frame = 0, last = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const dt = Math.min(Math.max(now - last, 0) / 1000, 1 / 30);
      last = now;
      step(dt);
      draw();
    };
    // Ekranda değilken çizme
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    });
    if (!still) visible.observe(host);

    let pan: { x: number; left: number } | null = null;
    const locate = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      if (pointer.x > -900) {
        pointer.dx += x - pointer.x;
        pointer.dy += y - pointer.y;
      }
      pointer.x = x;
      pointer.y = y;
      if (!held) hover = nodes.find((n) => (n.group ? Math.abs(n.x - x) < n.half + 8 && Math.abs(n.y - y) < n.r + 8 : Math.hypot(n.x - x, n.y - y) < n.r + 10)) ?? null;
      canvas.style.cursor = held ? 'grabbing' : hover ? 'grab' : '';
      if (still) {
        edges.forEach((edge) => (edge.glow = lit(edge) ? 1 : 0));
        draw();
      }
    };
    const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void) =>
      canvas.addEventListener(type, fn, { signal: abort.signal });
    on('pointermove', (e) => {
      if (pan) host.scrollLeft = pan.left - (e.clientX - pan.x);
      else locate(e);
    });
    on('pointerdown', (e) => {
      locate(e);
      // Dokunmada parmak sayfayı ve haritayı kaydırır, dokunulan düğüm yalnızca yanar
      if (e.pointerType === 'touch') return;
      if (!hover && host.scrollWidth > host.clientWidth) {
        pan = { x: e.clientX, left: host.scrollLeft };
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
      if (hover && !still) {
        held = hover;
        canvas.setPointerCapture(e.pointerId);
        canvas.style.cursor = 'grabbing';
      }
    });
    const release = (e: PointerEvent) => {
      held = pan = null;
      if (e.pointerType === 'touch' && e.type !== 'pointercancel') return;
      if (e.type !== 'pointerup' || e.pointerType !== 'mouse') {
        hover = null;
        pointer.x = pointer.y = -999;
        pointer.dx = pointer.dy = 0;
        if (still) { edges.forEach((edge) => (edge.glow = 0)); draw(); }
      }
      canvas.style.cursor = '';
    };
    on('pointerup', release);
    on('pointercancel', release);
    on('pointerleave', release);

    this.destroyRef.onDestroy(() => {
      abort.abort();
      cancelAnimationFrame(frame);
      visible.disconnect();
      resize.disconnect();
    });
  }
}
