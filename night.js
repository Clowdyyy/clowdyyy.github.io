// The sky over the house, the ghost above the roof and the lights in the windows.
import {petSprite, glowSprite, SHAPE_NAMES, SKIN_NAMES, GLOW_NAMES} from './sprites.js';

const sky = document.querySelector('.sky'), canvas = document.querySelector('#night'), ctx = canvas.getContext('2d');
const pet = document.querySelector('#ghost'), body = pet.querySelector('canvas'), pen = body.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const zoom = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--px'));

const LETTERS = {c: ['', '', '.###', '#', '#', '#', '.###'], l: ['#', '#', '#', '#', '#', '#', '#'], o: ['', '', '.##.', '#..#', '#..#', '#..#', '.##.'],
    w: ['', '', '#...#', '#...#', '#.#.#', '#.#.#', '.#.#.'], d: ['...#', '...#', '.###', '#..#', '#..#', '#..#', '.###'], y: ['', '', '#..#', '#..#', '#..#', '#..#', '.###', '...#', '###.']};
const WIDE = {c: 4, l: 1, o: 4, w: 5, d: 4, y: 4};

let W = 0, H = 0;
// the houses on both sides
function neighbours(z) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), w = 44, h = 72;
    c.width = w; c.height = h;
    const r = (a, b, d, e, color) => { x.fillStyle = color; x.fillRect(a, b, d, e); };
    r(0, 0, w, h, '#2b2954'); r(0, 0, w, 1, '#232148'); r(0, 24, w, 1, '#232148'); r(0, 48, w, 1, '#232148'); r(0, 0, 1, h, '#232148');
    [[0, 0, 1], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 2], [2, 1, 0], [0, 2, 0], [1, 2, 0], [2, 2, 1]].forEach(([i, j, on]) => {
        const a = 4 + i * 14, b = 6 + j * 24;
        r(a, b, 9, 11, '#3d3a6e'); r(a + 1, b + 1, 7, 9, on ? on === 2 ? '#7c93c9' : '#c99a55' : '#1a1937'); r(a + 4, b + 1, 1, 9, '#3d3a6e'); r(a - 1, b + 11, 11, 1, '#3d3a6e');
    });
    document.body.style.background = `url(${c.toDataURL()}) 50% 0 / ${w * z}px ${h * z}px`;
    document.body.style.imageRendering = 'pixelated';
}

function scenery() {
    const z = zoom(), w = Math.ceil(sky.clientWidth / z), h = Math.ceil(sky.clientHeight / z);
    if (w === W && h === H)
        return;
    [W, H] = [w, h];
    Object.assign(canvas, {width: W, height: H});
    Object.assign(canvas.style, {width: `${W * z}px`, height: `${H * z}px`});
    const r = (x, y, rw, rh, color) => { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), rw, rh); };
    let seed = 11;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, n = k => Math.floor(rnd() * k);
    const top = [11, 14, 34], low = [52, 48, 98];
    for (let y = 0; y < H; y += 4)
        r(0, y, W, 4, `rgb(${top.map((v, i) => Math.round(v + (low[i] - v) * y / H))})`);
    const words = document.querySelector('h1').getBoundingClientRect(), up = sky.getBoundingClientRect().top;
    for (let i = 0; i < W * H / 190; i++) {
        const sx = n(W), sy = n(H - 30), light = 0.15 + rnd() * 0.6;
        if (sx * z < words.left - 2 * z || sx * z > words.right || sy * z > words.bottom - up + 2 * z) // no stars behind the words
            r(sx, sy, 1, 1, `rgba(223,230,255,${light})`);
    }
    if (W > 180)
        ['..####..', '.######.', '######..', '#####...', '#####...', '######..', '.######.', '..####..'].forEach((row, y) => [...row].forEach((p, x) => p === '#' && r(W - 26 + x, 12 + y, 1, 1, '#ffe9b0')));
    for (const [tall, color, lamp] of [[24, '#22244c', 0.25], [14, '#191b3c', 0.5]]) // the city, far and near
        for (let x = 0; x < W;) {
            const bw = 6 + n(11), bh = 5 + n(tall);
            r(x, H - bh, bw, bh, color);
            for (let k = 0; k < bh / 3; k++)
                if (rnd() < lamp)
                    r(x + 1 + n(bw - 2), H - bh + 1 + n(bh - 3), 1, 1, '#e3b764');
            x += bw;
        }
    const tx = Math.round(W * (W > 180 ? 0.64 : 0.3)), base = H, t = (x, y, tw, th, color) => r(tx + x, base - y, tw, th, color);
    for (let y = 1; y <= 30; y++) { // the television tower
        const k = Math.round((30 - y) / 5) + 1;
        t(-k, y, 1, 1, '#8f96c8'); t(k, y, 1, 1, '#8f96c8'); t(0, y, 1, 1, '#b9c0ea');
    }
    t(-3, 35, 7, 1, '#b9c0ea'); t(-4, 34, 9, 2, '#ffd98a'); t(-3, 32, 7, 1, '#8f96c8'); t(-1, 43, 3, 8, '#b9c0ea'); t(-2, 45, 5, 2, '#ff9d5c');
    for (let y = 46; y < 66; y++)
        t(0, y, 1, 1, Math.floor(y / 2) % 2 ? '#ff6b4a' : '#ffe3d0');
    // on our own roof: an aerial
    const roof = document.querySelector('.house').getBoundingClientRect(), rx = Math.round(roof.left / z);
    r(rx + 9, H - 17, 1, 17, '#8f8dbb'); r(rx + 5, H - 16, 9, 1, '#8f8dbb'); r(rx + 6, H - 13, 7, 1, '#8f8dbb'); r(rx + 7, H - 10, 5, 1, '#8f8dbb');
    neighbours(z);
    const left = document.querySelector('h1').getBoundingClientRect().left;
    let x = Math.round(left / z);
    for (const ch of 'clowdy') {
        for (const [dy, color] of [[1, '#4a4f95'], [0, '#f4f7ff']])
            LETTERS[ch].forEach((row, y) => [...row].forEach((p, i) => p === '#' && r(x + i * 3, 10 + y * 3 + dy, 3, 3, color)));
        x += (WIDE[ch] + 1) * 3;
    }
}

// ---------- the ghost ----------
const SIZE = 64, HATS = ['none', 'crown', 'wizard', 'party', 'santa', 'beanie', 'tophat', 'flower', 'bow', 'halo', 'horns', 'cap', 'pumpkin', 'ushanka', 'earmuffs', 'antlers', 'elf', 'tree'];
const FACES = ['none', 'none', 'none', 'glasses', 'shades', 'monocle', 'mustache'], NECKS = ['none', 'none', 'scarf', 'bowtie', 'bell', 'knitted', 'lights'];
let look = {skin: 'classic', shape: 'ghost', eyes: 'classic', hat: 'none', face: 'none', neck: 'none'}, glow = 'blue', happy = 0, pos = null, mouse = null, drawn = '', busy = false;
const any = a => a[Math.floor(Math.random() * a.length)];
const picture = s => {
    const c = new OffscreenCanvas(s.w, s.h);
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.data), s.w, s.h), 0, 0);
    return c;
};
function paint(frame) {
    const key = JSON.stringify([look, glow, frame, zoom()]);
    if (key === drawn)
        return;
    drawn = key;
    const g = picture(glowSprite(look.shape, glow)), p = picture(petSprite(look, frame));
    body.style.width = `${SIZE * zoom()}px`;
    pen.clearRect(0, 0, SIZE, SIZE);
    pen.globalAlpha = 0.8;
    pen.drawImage(g, Math.round((SIZE - g.width) / 2), Math.round((SIZE - g.height) / 2));
    pen.globalAlpha = 1;
    pen.drawImage(p, Math.round((SIZE - p.width) / 2), Math.round(SIZE / 2 + 12 - p.height));
}
const home = () => W > 180 ? [W * 0.84, H - 42] : [W * 0.72, H - 30];
function place(now) {
    const [hx, hy] = home();
    let [x, y] = [hx + Math.sin(now / 2600) * 7, hy + Math.sin(now / 900) * 3];
    if (mouse) { // comes closer to the cursor, but not onto the words
        x = Math.max(W * 0.6, Math.min(W - 16, mouse[0]));
        y = Math.max(20, Math.min(H - 20, mouse[1])) + Math.sin(now / 900) * 2;
    }
    pos ??= [x, y];
    pos = [pos[0] + (x - pos[0]) * 0.035, pos[1] + (y - pos[1]) * 0.035];
    const z = zoom();
    pet.style.transform = `translate(${Math.round(pos[0] - 14) * z}px, ${Math.round(pos[1] - 14) * z}px)`;
    const dx = mouse ? mouse[0] - pos[0] : 0;
    paint(now < happy ? 'happy' : now % 4300 < 130 ? 'blink' : dx < -14 ? 'look_l' : dx > 14 ? 'look_r' : 'idle');
}
let seen = true;
function live(now) {
    busy = seen && !document.hidden && !still;
    if (!busy)
        return;
    place(now);
    requestAnimationFrame(live);
}
const wake = () => { if (!busy && !still) { busy = true; requestAnimationFrame(live); } };
sky.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') {
        const b = sky.getBoundingClientRect(), z = zoom();
        mouse = [(e.clientX - b.left) / z, (e.clientY - b.top) / z];
    }
});
sky.addEventListener('pointerleave', () => { mouse = null; });
pet.addEventListener('click', () => {
    const old = look.hat;
    while (look.hat === old)
        look = {...look, hat: any(HATS)};
    look = {...look, shape: any(SHAPE_NAMES), skin: any(SKIN_NAMES), face: any(FACES), neck: any(NECKS)};
    glow = any(GLOW_NAMES);
    happy = performance.now() + 1200;
    if (still)
        paint('happy');
});
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(sky);
document.addEventListener('visibilitychange', wake);

function fit() {
    scenery();
    if (still) {
        pos = null;
        place(0);
    }
}
addEventListener('resize', fit);
await document.fonts.ready;
fit();
wake();

// ---------- somebody comes home and turns the light on ----------
if (!still) {
    const eye = new IntersectionObserver(list => list.filter(e => e.isIntersecting).forEach((e, i) => {
        eye.unobserve(e.target);
        setTimeout(() => e.target.classList.remove('dark'), 250 + i * 260);
    }), {threshold: 0.2});
    for (const w of document.querySelectorAll('.window')) {
        if (w.getBoundingClientRect().top > innerHeight * 0.6)
            w.classList.add('dark');
        eye.observe(w);
    }
}

const clock = document.querySelector('#clock');
const time = () => { clock.textContent = new Date().toLocaleTimeString('en-GB', {timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit'}); };
time();
setInterval(time, 10000);
