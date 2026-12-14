// node tools/draw.mjs -> public/work/*.svg (proje kapak çizimleri)
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve(import.meta.dirname, '../public/work');
const NAVY = '#0b1b45', BLUE = '#1f4be0', SKY = '#8fb0ff', PALE = '#dbe6ff', WHITE = '#ffffff';
const f = (n) => +n.toFixed(1);
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const rect = (x, y, w, h, r = 0, a = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" ${a}/>`;
const line = (x1, y1, x2, y2, a = '') => `<path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}" ${a}/>`;
const circle = (x, y, r, a = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" ${a}/>`;
const save = (name, w, h, bg, body) =>
  fs.writeFileSync(path.join(out, name), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`);
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// ---- Muhasebe: her modül izometrik bir yaprak, hepsi aynı gövdeye bağlı
{
  const W = 560, H = 400;
  const iso = (x, y, body) => `<g transform="matrix(.866 .5 -.866 .5 ${x} ${y})">${body}</g>`;
  const P = (ox, oy, x, y) => [ox + 0.866 * x - 0.866 * y, oy + 0.5 * x + 0.5 * y];
  const ink = `stroke="${NAVY}" stroke-width="3"`;
  const sheet = (fill, body) => rect(0, 0, W, H, 18, `fill="${fill}" ${ink}`) + body;
  const accounts = (c) => range(6, (i) => circle(58, 62 + i * 55, 13, i === 2 ? `fill="${c}"` : `stroke="${c}" stroke-width="3"`) + line(95, 62 + i * 55, 230 + rnd() * 90, 62 + i * 55, `stroke="${c}" stroke-width="7"`) + line(430, 62 + i * 55, 505, 62 + i * 55, `stroke="${c}" stroke-width="7"`));
  const bars = (c, d) => range(9, (i) => { const b = 60 + i * 20 + rnd() * 90; return rect(48 + i * 53, 350 - b, 34, b, 5, i % 3 === 1 ? `fill="${c}"` : `fill="${d}" stroke="${c}" stroke-width="3"`); });
  const calendar = (c, d) => range(28, (i) => rect(46 + (i % 7) * 68, 46 + Math.floor(i / 7) * 80, 54, 64, 8, [3, 10, 17, 24].includes(i) ? `fill="${c}"` : `stroke="${c}" stroke-width="3"`) + ([3, 10].includes(i) ? `<path d="M${46 + (i % 7) * 68 + 15} ${46 + Math.floor(i / 7) * 80 + 33}l9 10 17-21" stroke="${d}" stroke-width="5"/>` : ''));
  const graph = (c, d) => range(5, (i) => line(44, 62 + i * 69, 516, 62 + i * 69, `stroke="${c}" stroke-width="1.5" opacity=".45"`)) + `<path d="M44 300C110 290 130 210 190 220S270 290 320 230 400 90 516 78V338H44Z" fill="${d}"/><path d="M44 300C110 290 130 210 190 220S270 290 320 230 400 90 516 78" stroke="${c}" stroke-width="6"/>` + circle(516, 78, 12, `fill="${c}"`) + circle(190, 220, 9, `fill="${c}"`) + circle(320, 230, 9, `fill="${c}"`);
  const sheets = [
    [300, 330, '#050608', accounts(WHITE)],
    [760, 250, WHITE, bars(BLUE, PALE)],
    [1220, 330, BLUE, calendar(WHITE, BLUE)],
    [1690, 250, WHITE, graph(BLUE, PALE)],
  ];
  let body = range(34, (i) => line(-500 + i * 90, 0, -500 + i * 90 + 1905, 1100, `stroke="${SKY}" stroke-width="1" opacity=".16"`));
  body += `<g transform="translate(86 70) scale(.86)">`;
  // Yaprakları tabana bağlayan teller
  sheets.forEach(([x, y], i) => {
    const [ax, ay] = P(x, y, W, H);
    body += range(9, (k) => { const s = (k - 4) * 15; return `<path d="M${f(ax + s)} ${f(ay - 10)}C${f(ax + s)} ${f(ay + 190)} ${f(1000 + s * 2.4 + (i - 1.5) * 90)} 880 ${f(1000 + s * 2.4 + (i - 1.5) * 90)} 1240" stroke="${SKY}" stroke-width="2.5"/>`; });
  });
  sheets.forEach(([x, y, fill, inner]) => {
    body += iso(x, y + 26, rect(0, 0, W, H, 18, `fill="${SKY}" ${ink}`)) + iso(x, y + 13, rect(0, 0, W, H, 18, `fill="${PALE}" ${ink}`)) + iso(x, y, sheet(fill, inner));
  });
  save('muhasebe.svg', 2000, 1100, NAVY, body + '</g>');
}

// ---- Tarayıcı ve telefon çizimleri
const browser = (x, y, w, h, fill, c, inner) => rect(x, y, w, h, 20, `fill="${fill}" stroke="${c}" stroke-width="4"`) + line(x, y + 54, x + w, y + 54, `stroke="${c}" stroke-width="4"`) + range(3, (i) => circle(x + 34 + i * 28, y + 27, 7, `stroke="${c}" stroke-width="3"`)) + inner;
const phone = (x, y, w, h, fill, c, inner) => rect(x, y, w, h, 36, `fill="${fill}" stroke="${c}" stroke-width="4"`) + line(x + w / 2 - 26, y + 26, x + w / 2 + 26, y + 26, `stroke="${c}" stroke-width="6"`) + inner;

// ---- Mermer: damarlar kontur çizgisi; panel ile telefon arasında canlı bağlantı
{
  let body = '';
  const vein = (k) => { let d = ''; for (let x = -20; x <= 1520; x += 20) { const y = 60 + k * 23 + Math.sin(x / 190 + k * 0.09) * 70 + Math.sin(x / 74 + k * 0.16) * 24 * Math.sin(x / 410) + (x - 750) * 0.22 + 90 * Math.exp(-(((x - 980) / 210) ** 2)) * Math.sin(k / 4); d += `${d ? 'L' : 'M'}${x} ${f(y)}`; } return d; };
  for (let k = -12; k < 56; k++) body += `<path d="${vein(k)}" stroke="${k % 7 === 0 ? BLUE : SKY}" stroke-width="${k % 7 === 0 ? 3.5 : 1.4}" opacity="${k % 7 === 0 ? 0.95 : 0.6}"/>`;
  const c = NAVY;
  const slab = (x, y, w, h, i) => `<clipPath id="s${i}">${rect(x, y, w, h, 8)}</clipPath>` + rect(x, y, w, h, 8, `fill="${i === 1 ? BLUE : PALE}"`) + `<g clip-path="url(#s${i})">${range(9, (k) => `<path d="M${x - 20} ${f(y - 60 + k * 34)}C${x + w * 0.3} ${f(y - 90 + k * 44)} ${x + w * 0.55} ${f(y + 50 + k * 22)} ${x + w + 20} ${f(y + 10 + k * 36)}" stroke="${i === 1 ? WHITE : BLUE}" stroke-width="${k % 3 ? 1.5 : 3.5}"/>`)}</g>`;
  body += browser(190, 250, 760, 560, WHITE, c,
    slab(228, 342, 684, 214, 1) + range(3, (i) => slab(228 + i * 234, 586, 216, 130, i + 2) + line(232 + i * 234, 746, 350 + i * 234, 746, `stroke="${c}" stroke-width="7"`) + line(232 + i * 234, 772, 306 + i * 234, 772, `stroke="${SKY}" stroke-width="7"`)));
  body += range(11, (k) => `<path d="M950 ${470 + k * 9}C1030 ${430 + k * 17} 1040 ${560 + k * 8} 1120 ${540 + k * 9}" stroke="${NAVY}" stroke-width="2.5"/>`);
  body += phone(1080, 330, 270, 540, BLUE, NAVY,
    range(3, (i) => circle(1215, 560, 46 + i * 26, `stroke="${WHITE}" stroke-width="${3.5 - i}" opacity="${1 - i * 0.25}"`)) + circle(1215, 560, 46, `fill="${WHITE}"`) +
    `<path d="M1196 545c0 20 15 35 35 35l5-11-13-7-6 5c-6-3-9-6-12-12l5-6-7-13z" fill="${BLUE}"/>` + line(1160, 690, 1270, 690, `stroke="${WHITE}" stroke-width="8"`) + line(1182, 720, 1248, 720, `stroke="${SKY}" stroke-width="8"`) + rect(1126, 782, 178, 46, 23, `stroke="${WHITE}" stroke-width="3"`));
  save('mermer.svg', 1500, 1100, WHITE, body);
}

// ---- CAN: 16 pinli soket, CAN-H / CAN-L sinyali ve telefon
{
  let body = '';
  const bits = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1];
  const wave = (y, amp, dir) => { let d = `M-20 ${y}`; bits.forEach((b, i) => { const v = y + (b ? dir * amp : 0), x = i * 62; d += `L${x - 8} ${f(v)}L${x + 46} ${f(v)}`; }); return d + `L1520 ${y}`; };
  for (let k = 0; k < 9; k++) {
    body += `<path d="${wave(190 - k * 4, 34 + k * 9, -1)}" stroke="${WHITE}" stroke-width="${k ? 1.5 : 5}" opacity="${k ? 0.6 - k * 0.05 : 1}"/>`;
    body += `<path d="${wave(930 + k * 4, 34 + k * 9, 1)}" stroke="${WHITE}" stroke-width="${k ? 1.5 : 5}" opacity="${k ? 0.6 - k * 0.05 : 1}"/>`;
  }
  const trap = (x, y, w, h, s, r, a) => `<path d="M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w - r * 0.25} ${y + r}L${x + w - s + r * 0.25} ${y + h - r}Q${x + w - s} ${y + h} ${x + w - s - r} ${y + h}H${x + s + r}Q${x + s} ${y + h} ${x + s - r * 0.25} ${y + h - r}L${x + r * 0.25} ${y + r}Q${x} ${y} ${x + r} ${y}Z" ${a}/>`;
  const pins = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) pins.push([244 + i * 76, 452 + r * 130]);
  // Pinlerden telefona teller
  pins.forEach(([x, y], i) => { body += `<path d="M${x + 10} ${y + 30}C${x + 420} ${y + (i < 8 ? -60 : 110)} 980 ${f(470 + i * 11)} 1180 ${f(470 + i * 11)}" stroke="${WHITE}" stroke-width="2"/>`; });
  body += trap(110, 330, 800, 440, 84, 54, `fill="${NAVY}" stroke="${WHITE}" stroke-width="4"`) + trap(162, 376, 696, 348, 66, 38, `fill="${BLUE}" stroke="${WHITE}" stroke-width="3"`) + rect(262, 538, 496, 24, 6, `fill="${NAVY}" stroke="${WHITE}" stroke-width="3"`);
  const used = [5, 13, 3, 15];
  pins.forEach(([x, y], i) => { body += rect(x - 12, y - 22, 24, 62, 5, used.includes(i) ? `fill="${WHITE}" stroke="${WHITE}" stroke-width="3"` : `fill="${NAVY}" stroke="${WHITE}" stroke-width="3"`); });
  // Pinden çıkan teller gövdenin önünden geçer
  used.forEach((i, k) => { const [x, y] = pins[i]; body += `<path d="M${x} ${y + 10}C${x + 260} ${y - 40 + k * 22} 960 ${500 + k * 34} 1150 ${500 + k * 34}" stroke="${WHITE}" stroke-width="6"/>`; });
  const needle = (a, r) => [1285 + Math.cos(a) * r, 560 + Math.sin(a) * r];
  let gauge = '';
  for (let i = 0; i <= 24; i++) { const a = Math.PI * (0.8 + (i / 24) * 1.4); const [x1, y1] = needle(a, 92), [x2, y2] = needle(a, i % 4 ? 80 : 68); gauge += line(x1, y1, x2, y2, `stroke="${NAVY}" stroke-width="${i % 4 ? 3 : 5}"`); }
  const [nx, ny] = needle(Math.PI * 1.75, 66);
  body += phone(1145, 290, 280, 560, WHITE, NAVY, gauge + line(1285, 560, nx, ny, `stroke="${BLUE}" stroke-width="8"`) + circle(1285, 560, 13, `fill="${BLUE}"`) + `<path d="M1180 735l28-22 26 30 30-54 28 40 26-22 30 12 42-38" stroke="${BLUE}" stroke-width="6"/>` + line(1180, 790, 1290, 790, `stroke="${SKY}" stroke-width="8"`));
  save('can.svg', 1500, 1100, BLUE, body);
}
