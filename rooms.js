// The ghosts at work: a small living picture in every window.
import {petSprite} from './sprites.js';
import {ART, FONT, GHOSTS, INK} from './art.js';

export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const zoom = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--px'));
const cache = new Map();
export function ghostPicture(look, frame = 'idle', extra = {}) {
    const key = JSON.stringify([look, frame, extra]);
    if (!cache.has(key)) {
        const s = petSprite(look, frame, extra), c = new OffscreenCanvas(s.w, s.h);
        c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.data), s.w, s.h), 0, 0);
        cache.set(key, c);
    }
    return cache.get(key);
}
export function brush(ctx) {
    const r = (x, y, w, h, color) => { ctx.fillStyle = INK[color] ?? color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const rows = (list, x, y, color) => list.forEach((row, dy) => [...row].forEach((p, dx) => p !== '.' && p !== ' ' && r(Math.round(x) + dx, Math.round(y) + dy, 1, 1, color ?? p)));
    return {r, art: (name, x, y) => rows(ART[name], x, y), text: (s, x, y, color) => [...String(s)].forEach((ch, i) => rows(FONT[ch] ?? [], x + i * 4, y, color)),
        // x is the middle, y the floor under the feet
        ghost: (look, frame, x, y, extra) => { const p = ghostPicture(look, frame, extra); ctx.drawImage(p, Math.round(x) - 12, Math.round(y) - p.height); }};
}
export const bob = (t, k = 0) => Math.floor(t * 1.25 + k) % 2;
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

// each room: draw(b, w, t) with t the seconds it has been open; poke() when somebody clicks
const FOOD = [['egg', 78], ['coffee', 5], ['somsa', 310], ['apple', 95], ['plov', 620], ['carrot', 25]];
function kitchen() {
    let n = 0, start = 0, total = 0, now = 0, eaten = false;
    const next = () => { if (!eaten) total += FOOD[n][1]; n = (n + 1) % FOOD.length; start = now; eaten = false; if (total > 2000) total = 0; };
    return {poke: next, draw(b, w, t) {
        now = t;
        if (t - start > 3.4) next();
        const H = 58, c = Math.round(w / 2), age = t - start, [name, kcal] = FOOD[n];
        b.r(0, 0, w, H, '#ffe3ae');
        for (let y = 26; y < 46; y += 5) for (let x = y % 2 * 4; x < w; x += 8) b.r(x, y, 7, 4, '#f6cf8b');
        b.r(8, 18, 34, 2, 'n'); // the shelf
        [['r', 5], ['v', 7], ['b', 6], ['o', 5]].forEach(([col, h], i) => { b.r(11 + i * 8, 18 - h, 5, h, col); b.r(11 + i * 8, 17 - h, 5, 1, 'k'); });
        b.r(w - 33, 9, 27, 13, 'k'); b.text(String(total).padStart(4, ' '), w - 30, 13, '#8df08a'); // what was eaten today
        const g = c - 14, mouth = age > 1.7 && age < 2.6;
        b.ghost(GHOSTS.food, age > 0.3 && age < 0.9 ? 'boo' : mouth ? 'happy' : 'look_r', g, 48 - bob(t), {});
        b.art('chef', g - 6, 25 - bob(t));
        b.r(0, 46, w, 2, 'O'); b.r(0, 48, w, 10, 'n'); b.r(0, 53, w, 1, 'N');
        b.r(c + 5, 45, 18, 1, 'w'); b.r(c + 8, 46, 12, 1, 'g');
        const a = ART[name], fx = c + 14 - a[0].length / 2, fy = 45 - a.length, fly = ease((age - 1.5) / 0.35);
        if (age < 1.85)
            b.art(name, fx + (g + 2 - fx) * fly, fy - 26 * (1 - Math.min(1, age / 0.35) ** 2) - Math.sin(fly * Math.PI) * 5);
        else if (!eaten) { eaten = true; total += kcal; }
        if (age > 0.75 && age < 0.87) b.r(0, 0, w, 46, 'rgba(255,255,255,.8)'); // the photo
        if (age > 0.9 && age < 2.6) b.text('+' + kcal, c + 8, 28 - (age - 0.9) * 6, 'R');
    }};
}
function office() {
    let mail = [], count = 0, mad = 0, born = -9, alarm = -9, last = 0, done = [];
    const send = (t, angry) => { mail.push({x: -16, angry}); born = t; count++; };
    return {poke() { mad = 1; born = -9; }, draw(b, w, t) {
        const dt = Math.min(0.05, t - last), H = 58, gx = w - 27; last = t;
        if (t < 0.1 && !mail.length) mail = [{x: gx * 0.55}, {x: gx * 0.2, angry: true}];
        if (t - born > 2.1) { send(t, mad > 0 || count % 5 === 4); mad = 0; }
        b.r(0, 0, w, H, '#bfe0e6');
        for (let x = 0; x < w; x += 12) b.r(x, 0, 1, 46, '#aed3da');
        b.r(9, 8, 36, 17, 'n'); b.r(10, 9, 34, 15, '#e8c48e'); // the board with papers
        [[13, 11, 'Y'], [22, 12, 'w'], [32, 11, 'p'], [17, 17, 'w'], [28, 18, 'Y']].forEach(([x, y, c]) => b.r(x, y, 7, 5, c));
        const ring = t - alarm < 1.7, shake = ring ? Math.floor(t * 18) % 2 : 0;
        b.r(gx - 23 + shake, 13, 11, 14, 'k'); b.r(gx - 22 + shake, 14, 9, 11, ring ? 'l' : '#31406b'); // the phone of a human
        if (ring) { b.text('!', gx - 19 + shake, 17, 'w'); b.r(gx - 27, 12, 2, 1, 'r'); b.r(gx - 28, 17, 2, 1, 'r'); b.r(gx - 10, 12, 2, 1, 'r'); b.r(gx - 9, 17, 2, 1, 'r'); }
        const front = mail[0];
        b.ghost(GHOSTS.ticket, ring ? 'boo' : done.length && t - done[done.length - 1].t < 0.5 ? 'happy' : 'look_l', gx, 48 - bob(t), {headphones: true});
        b.r(0, 46, w, 3, 'k'); for (let x = -((t * 15) % 6); x < w; x += 6) b.r(w - x - 3, 47, 3, 1, 's');
        b.r(0, 49, w, 9, '#56719a'); for (let x = 6; x < w; x += 14) b.r(x, 51, 3, 3, '#37507a');
        for (const m of mail) {
            m.x += dt * 15;
            const j = m.angry ? Math.floor(t * 14 + m.x) % 2 : 0;
            b.art(m.angry ? 'angry' : 'letter', m.x, 37 - j);
        }
        if (front && front.x > gx - 22) { mail.shift(); done.push({t, x: front.x, angry: front.angry}); if (front.angry) alarm = t; }
        done = done.filter(d => t - d.t < 0.9);
        for (const d of done) {
            const k = (t - d.t) / 0.9;
            b.art(d.angry ? 'angry' : 'letter', d.x + (d.angry ? -4 * k : 24 * k), 37 - 34 * ease(k) - (d.angry ? 0 : 12 * k));
            if (!d.angry) { b.r(d.x + 24 * k + 8, 40 - 34 * ease(k) - 12 * k, 5, 4, 'v'); }
        }
    }};
}
function bedroom() {
    let on = true, sent = 0, now = 0, waits = 3.2;
    const press = () => { if (now - sent > 0.6) { sent = now; waits = 4; } };
    return {poke: press, draw(b, w, t) {
        now = t;
        if (t - sent > waits) press();
        const k = (t - sent) / 0.6, H = 58, mx = w - 40, flip = sent > 0 && k >= 1, lit = flip ? !this.was : this.was ?? true;
        if (sent !== this.mark) { this.was = this.lit ?? true; this.mark = sent; }
        this.lit = sent === 0 ? true : k >= 1 ? !this.was : this.was;
        on = this.lit;
        b.r(0, 0, w, H, on ? '#4a4f94' : '#262a58');
        b.r(10, 7, 21, 17, 'w'); b.r(11, 8, 19, 15, '#10142f'); b.r(20, 8, 1, 15, 'w'); b.r(11, 15, 19, 1, 'w'); // a window with the night in it
        [[14, 11], [25, 10], [27, 19], [16, 19]].forEach(([x, y]) => b.r(x, y, 1, 1, 'Y'));
        b.r(0, 50, w, 8, on ? '#6b4a52' : '#3a2c44');
        b.r(mx - 6, 41, 44, 2, 'n'); b.r(mx - 3, 43, 2, 9, 'N'); b.r(mx + 33, 43, 2, 9, 'N'); // the desk
        b.r(mx, 14, 31, 22, 'k'); b.r(mx + 13, 36, 5, 3, 'k'); b.r(mx + 8, 39, 15, 2, 'k');
        if (on) {
            b.r(mx + 2, 16, 27, 18, '#16325c');
            for (let i = 0; i < 8; i++) { const line = i + Math.floor(t * 3), len = 5 + (line * 7) % 15; b.r(mx + 4 + (line % 3) * 2, 17 + i * 2, len, 1, ['l', '#8df08a', 'y', 'p'][line % 4]); }
            b.r(mx - 3, 41, 37, 1, 'l');
        } else {
            b.r(mx + 2, 16, 27, 18, '#0b0e22');
            for (let i = 0; i < 3; i++) { const z = (t * 0.6 + i / 3) % 1; b.text('z', mx + 18 + z * 9 + i, 22 - z * 20, z > 0.8 ? '#5a62a8' : '#b9c3ff'); }
        }
        b.r(5, 41, 39, 11, 'r'); b.r(5, 34, 5, 18, 'R'); b.r(8, 47, 36, 5, 'R'); b.r(7, 52, 2, 3, 'N'); b.r(40, 52, 2, 3, 'N'); // the sofa
        b.ghost(GHOSTS.pc, k < 1.5 && sent ? 'happy' : 'look_r', 22, 46 - bob(t));
        b.art('phone', 33, 33 - bob(t) - (k < 0.2 && sent ? 1 : 0));
        if (sent && k < 1) for (let i = 0; i < 4; i++) { const p = k * 1.3 - i * 0.1; if (p > 0 && p < 1) b.r(40 + (mx - 42) * p, 32 - Math.sin(p * Math.PI) * 9, 2, 2, 'l'); }
    }};
}
function library() {
    let start = 0, now = 0, line = 1;
    const ask = () => { start = now; line = (line * 3 + 2) % 7; };
    return {poke: ask, draw(b, w, t) {
        now = t;
        if (t - start > 4.6) ask();
        const H = 58, age = t - start, gx = w - 24, px = Math.round(w / 2) - 19;
        b.r(0, 0, w, H, '#8a5634');
        const COL = ['r', 't', 'y', 'b', 'm', 'V', 'p', 'B'];
        for (let s = 0; s < 3; s++) { // the books
            b.r(0, 16 + s * 16, w, 2, 'N');
            for (let x = 1, i = s * 5; x < w - 1; i++) { const bw = 2 + (i * 7) % 3, bh = 9 + (i * 5) % 5; if (i % 9 !== 8) { b.r(x, 16 + s * 16 - bh, bw, bh, COL[(i * 3 + s) % 8]); b.r(x, 18 + s * 16 - bh, bw, 1, 'rgba(255,255,255,.35)'); } x += bw + (i % 4 === 3 ? 1 : 0); }
        }
        b.r(0, 50, w, 8, '#5b3620');
        b.r(px + 2, 9, 32, 46, 'rgba(20,8,20,.4)'); b.r(px, 0, 32, 53, '#fffaf0'); b.r(px + 3, 10, 9, 3, 'r'); // a big page
        const look = ease((age - 0.8) / 1.1), y0 = 16 + line * 4;
        if (age > 1.9) b.r(px + 2, y0 - 1, 28, 3, 'y');
        for (let i = 0; i < 8; i++) b.r(px + 4, 16 + i * 4, 24 - (i * 5) % 9, 1, age > 1.9 && i === line ? 'k' : 's');
        if (age > 0.7 && age < 2) { const y = 12 + (y0 - 12) * look; b.r(px + 20, y - 5, 9, 9, 'k'); b.r(px + 21, y - 4, 7, 7, '#bfe9ff'); b.r(px + 29, y + 4, 2, 2, 'k'); b.r(px + 31, y + 6, 3, 3, 'O'); }
        b.art('lock', px - 5, 43);
        b.ghost(GHOSTS.pdf, age > 1.9 && age < 3 ? 'happy' : 'look_l', gx, 51 - bob(t));
        const s = age < 0.8 ? '?' : age > 1.9 && age < 3.4 ? '!' : '';
        if (s) { b.r(gx - 4, 11, 9, 9, 'w'); b.r(gx - 1, 20, 3, 2, 'w'); b.text(s, gx - 1, 13, s === '?' ? 'B' : 'R'); }
    }};
}
function door() {
    let open = -9, now = 0;
    const me = {skin: 'classic', shape: 'ghost', eyes: 'classic', hat: 'none', face: 'none', neck: 'scarf'};
    return {poke() { open = now; }, draw(b, w, t) {
        now = t;
        const age = t - open, k = age < 3.4 ? ease(age / 0.3) - ease((age - 3) / 0.4) : 0, leaf = Math.round(15 * (1 - k * 0.75));
        b.r(0, 0, w, 60, '#2a2a55'); b.r(2, 2, 30, 58, 'y');
        if (k > 0.1) { b.r(2, 50, 30, 10, 'o'); b.ghost(me, age > 0.7 ? 'happy' : 'boo', 17, 57 - bob(t * 3)); }
        for (const x of [2, 32 - leaf]) { b.r(x, 2, leaf, 58, 't'); if (leaf > 8) { b.r(x + 4, 7, leaf - 8, 14, 'y'); b.r(x + 4, 13, leaf - 8, 1, '#1f7c78'); } b.r(x === 2 ? 1 + leaf : x, 2, 1, 58, '#17565a'); }
        if (k < 0.1) b.r(19, 33, 1, 5, 'y');
    }};
}
// cars, and somebody walking home with a cat
function street() {
    const LOOKS = [{skin: 'classic', shape: 'ghost', hat: 'ushanka', neck: 'scarf'}, {skin: 'ember', shape: 'cat', hat: 'none', neck: 'bell'}].map(o => ({eyes: 'classic', face: 'none', ...o}));
    return {draw(b, w, t) {
        b.r(0, 0, w, 12, 'rgba(0,0,0,0)');
        for (let x = w < 180 ? 62 : 18; x < w; x += 74) { // lamps with their light
            b.r(x, 4, 1, 25, '#1c1a3a'); b.r(x, 4, 6, 1, '#1c1a3a'); b.r(x + 4, 5, 4, 2, 'y');
            for (let i = 0; i < 4; i++) b.r(x + 4 - i * 2, 7 + i * 6, 4 + i * 4, 6, `rgba(255,210,122,${0.16 - i * 0.035})`);
        }
        b.r(0, 29, w, 1, '#8a88ad'); b.r(0, 30, w, 4, '#54527c'); b.r(0, 34, w, 18, '#2b2a4a');
        for (let x = 0; x < w; x += 16) b.r(x + 4, 42, 8, 1, '#8a88ad');
        const walk = (t * 7) % (w + 60) - 30;
        b.ghost(LOOKS[0], 'look_r', walk, 33 - bob(t * 3)); b.ghost(LOOKS[1], 'look_r', walk - 22, 33 - bob(t * 3, 1));
        for (const [speed, gap, y] of [[44, 120, 36], [31, 210, 36]]) { const x = w + 20 - (t * speed + gap) % (w + 260); b.r(x - 16, y + 4, 16, 3, 'rgba(255,240,168,.16)'); b.art('car', x, y); }
    }};
}

const MAKE = {kitchen, office, bedroom, library, door, street}, rooms = [];
let running = false;
export function addScene(canvas, room, height, fixed = 0) {
    const r = {canvas, room, t: 0, seen: false, size() {
        const z = zoom(), w = fixed || Math.ceil(canvas.parentElement.clientWidth / z);
        if (canvas.width !== w || canvas.height !== height) Object.assign(canvas, {width: w, height});
        Object.assign(canvas.style, {width: `${w * z}px`, height: `${height * z}px`});
    }, paint() { const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height); room.draw(brush(ctx), canvas.width, r.t); }};
    r.size();
    r.paint();
    rooms.push(r);
    new IntersectionObserver(([e]) => { r.seen = e.isIntersecting; wake(); }).observe(canvas);
    addEventListener('resize', () => { r.size(); r.paint(); });
    return r;
}
let last = 0;
function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const open = rooms.filter(r => r.seen && (!still || r.until > r.t));
    running = !document.hidden && open.length > 0;
    for (const r of open) {
        r.t += dt;
        r.paint();
    }
    if (running)
        requestAnimationFrame(tick);
}
export function wake() {
    if (!running && !document.hidden) {
        running = true;
        last = performance.now();
        requestAnimationFrame(tick);
    }
}
document.addEventListener('visibilitychange', wake);

for (const canvas of document.querySelectorAll('canvas[data-room]')) {
    const name = canvas.dataset.room, room = MAKE[name](), r = addScene(canvas, room, {door: 60, street: 52}[name] ?? 58, name === 'door' ? 34 : 0);
    const poke = () => { room.poke(); r.until = r.t + 3.5; wake(); };
    if (room.poke) {
        canvas.addEventListener('click', poke);
        canvas.closest('section').querySelector('.poke')?.addEventListener('click', poke);
    }
}
