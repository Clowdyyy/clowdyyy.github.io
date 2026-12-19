// The real desk-pet on a small desktop. Everything he says here comes from his own code, without any AI.
import {addScene, bob, still, wake} from './rooms.js';
import {glowSprite} from './sprites.js';

const stage = document.querySelector('.stage'), canvas = stage.querySelector('canvas'), says = document.querySelector('#says'), form = document.querySelector('#ask'), box = form.querySelector('input');
const H = 74;
const look = {skin: 'classic', shape: 'ghost', eyes: 'classic', hat: 'none', face: 'none', neck: 'none'};
let glow = 'blue', glowPic = null, x = 26, y = 52, to = [26, 52], asleep = false, happy = 0, spin = -9, now = 0, dark = true, music = false, flash = -9, timer = null, note = '';
const windows = [{x: 0.36, y: 8, w: 34, h: 25, kind: 'music', down: 0, want: 0}, {x: 0.66, y: 22, w: 30, h: 27, kind: 'note', down: 0, want: 0}];

function light() {
    const s = glowSprite(look.shape, glow), c = new OffscreenCanvas(s.w, s.h);
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.data), s.w, s.h), 0, 0);
    glowPic = c;
}
light();
const PLACES = {left: [0.16, 46], right: [0.86, 46], top: [0.5, 30], bottom: [0.5, 64], center: [0.5, 46], here: [0.5, 46], top_left: [0.16, 30], top_right: [0.86, 30], bottom_left: [0.16, 64], bottom_right: [0.86, 64]};

const room = {draw(b, w, t) {
    now = t;
    const ctx = canvas.getContext('2d');
    b.r(0, 0, w, H, dark ? '#20264f' : '#8fd0ee');
    b.r(0, 34, w, 40, dark ? '#272e60' : '#b5e2f2');
    for (const [hx, hy, hw] of [[-10, 46, 60], [30, 52, 70], [70, 44, 70]]) // hills on the wallpaper
        for (let i = 0; i < 30; i += 2) b.r(hx + i * 0.9, hy + 30 - i, hw - i * 1.8, 2, dark ? ['#2f3a78', '#38468c', '#2a3369'][hx < 0 ? 0 : hx < 40 ? 1 : 2] : ['#7cc08a', '#93d19a', '#68b07a'][hx < 0 ? 0 : hx < 40 ? 1 : 2]);
    b.r(0, H - 8, w, 8, dark ? '#12142e' : '#f4f1ff');
    ['r', 'y', 't', 'b'].forEach((c, i) => b.r(w / 2 - 14 + i * 8, H - 6, 4, 4, c));
    for (const o of windows) {
        o.down += (o.want - o.down) * 0.14;
        if (o.down > 0.97 || o.gone) continue;
        const s = 1 - o.down, ox = o.x * w + (w / 2 - o.x * w) * o.down, oy = o.y + (H - 10 - o.y) * o.down, ow = o.w * s, oh = o.h * s;
        b.r(ox, oy, ow, oh, dark ? '#e9e6f7' : '#ffffff'); b.r(ox, oy, ow, Math.min(4, oh), 'k');
        if (s < 0.9) continue;
        ['r', 'y', 'v'].forEach((c, i) => b.r(ox + 2 + i * 3, oy + 1, 2, 2, c));
        if (o.kind === 'music') {
            for (let i = 0; i < 9; i++) { const h = music ? 3 + Math.abs(Math.sin(t * (3 + i % 4) + i * 1.7)) * 12 : 2; b.r(ox + 4 + i * 3, oy + 21 - h, 2, h, ['p', 'l', 't'][i % 3]); }
        } else for (let i = 0; i < (note ? 7 : 5); i++) b.r(ox + 3, oy + 7 + i * 3, i === 5 ? 22 : 12 + (i * 7) % 11, 1, i > 4 ? 'R' : 's');
    }
    const far = Math.hypot(to[0] * 1 - x, to[1] - y);
    x += (to[0] - x) * 0.07;
    y += (to[1] - y) * 0.07;
    const turn = t - spin < 1.2 ? `turn${Math.floor((t - spin) / 1.2 * 24) % 12}` : null, top = y - (asleep ? 0 : bob(t) + (t < happy ? Math.abs(Math.sin(t * 8)) * 4 : 0));
    if (glowPic) { ctx.globalAlpha = asleep ? 0.3 : 0.75; ctx.drawImage(glowPic, Math.round(x - glowPic.width / 2), Math.round(top - 12 - glowPic.height / 2)); ctx.globalAlpha = asleep ? 0.7 : 1; }
    b.ghost(look, turn ?? (asleep ? 'sleep' : t < happy ? 'happy' : far > 6 ? to[0] > x ? 'look_r' : 'look_l' : t % 4.1 < 0.13 ? 'blink' : 'idle'), x, top);
    ctx.globalAlpha = 1;
    if (asleep) for (let i = 0; i < 3; i++) { const z = (t * 0.5 + i / 3) % 1; b.text('z', x + 8 + z * 8, y - 20 - z * 16, 'w'); }
    if (music) for (let i = 0; i < 3; i++) { const n = (t * 0.4 + i / 3) % 1; b.art(dark ? 'tune' : 'note', x + 10 + Math.sin(n * 7 + i) * 5 + i * 3, y - 18 - n * 26); }
    if (t - flash < 0.16) b.r(0, 0, w, H, 'w');
    if (timer) { const left = Math.max(0, Math.ceil(timer.end - Date.now() / 1000)); b.r(w - 26, 3, 23, 9, 'k'); b.text(`${String(Math.floor(left / 60)).padStart(2, '0')}${t % 1 < 0.5 ? ' ' : ''}`, w - 24, 5, 'y'); b.text(String(left % 60).padStart(2, '0'), w - 12, 5, 'y'); if (!left) { timer = null; say('Time is up!'); happy = t + 3; } }
    place();
}};
const scene = addScene(canvas, room, H);
function place() {
    const z = canvas.clientWidth / canvas.width, half = says.offsetWidth / 2, wide = stage.clientWidth;
    const left = Math.max(half + 8, Math.min(wide - half - 8, x * z)), under = (y - 24) * z - says.offsetHeight - 14 < 4;
    says.style.transform = `translate(${Math.round(left - half)}px, ${Math.round(under ? Math.min((y + 2) * z, canvas.clientHeight - says.offsetHeight - 4) : (y - 24) * z - says.offsetHeight - 14)}px)`;
}
let hush = 0;
function say(text, ms = 0) {
    says.textContent = text;
    says.hidden = false;
    clearTimeout(hush);
    hush = setTimeout(() => { says.hidden = true; }, ms || 3500 + String(text).length * 70);
    scene.until = scene.t + 4;
    wake();
}
const HERE = 'On your computer I would do it. This is only a web page';

// one wish -> what he answers
function obey(a, reply) {
    const g = a.args;
    if (a.name !== 'power') asleep = false;
    switch (a.name) {
    case 'set_look':
        if (g.part === 'glow') glow = g.value;
        else if (g.part in look) look[g.part] = g.value;
        else return HERE;
        light();
        happy = now + 1.2;
        return reply(a);
    case 'move_pet': { const p = PLACES[g.place]; if (!p) return HERE; to = [p[0] * canvas.width, p[1]]; return reply(a); }
    case 'fly_around': spin = now; return reply(a);
    case 'window_action': {
        if (!['minimize', 'restore', 'close', 'quit', 'maximize', 'focus'].includes(g.action)) return HERE;
        const shut = g.action === 'close' || g.action === 'quit', list = g.target === 'all' ? windows : windows.filter(o => !o.gone).slice(-1);
        for (const o of g.action === 'restore' ? windows : list) { o.gone = shut; o.want = g.action === 'minimize' ? 1 : 0; }
        return reply(a);
    }
    case 'theme': dark = g.dark; return reply(a);
    case 'media': music = !['pause', 'stop'].includes(g.action); return reply(a);
    case 'play_music': music = true; return 'Starting the music';
    case 'timer': timer = {end: Date.now() / 1000 + g.seconds}; return g.seconds < 6000 ? reply(a) : (timer = null, 'That is too long for a web page');
    case 'note': note = g.text; windows[1].want = 0; windows[1].gone = false; return reply(a);
    case 'screenshot': flash = now; return 'Click! Here it stays only in your memory';
    case 'power': if (g.action === 'suspend' && !g.minutes) { asleep = true; return 'Going to sleep…'; } return HERE;
    }
    return HERE;
}
let brain = null, met = false;
async function ask(text) {
    met = true;
    brain ??= Promise.all([import('./brain/quick.js'), import('./brain/asklogic.js'), import('./brain/i18n.js')]);
    const [quick, words, i18n] = await brain;
    i18n.setLang(/[а-яё]/i.test(text) ? 'ru' : 'en');
    const q = quick.quickCommand(text);
    if (/^(spin|dance|turn around|покружись|танцуй|крутись)\b/i.test(text.trim()) || /^(покружись|танцуй|крутись)/i.test(text.trim())) {
        spin = now;
        asleep = false;
        return say('Wheee!');
    }
    if (!q)
        return say('For that I ask an AI, with your own key. Here I only know what I know by myself', 6000);
    const steps = quick.quickSteps(q).length ? quick.quickSteps(q) : [q];
    const out = [];
    for (const s of steps) {
        if (s.ask) {
            asleep = false;
            if (['battery', 'weather', 'computer'].includes(s.ask)) out.push(HERE);
            else { out.push(quick.quickSay(s.ask, {arg: s.arg})); happy = now + 0.8; }
        } else if (s.actions) s.actions.forEach(a => out.push(obey(a, words.actionReply)));
        else out.push(HERE);
    }
    say([...new Set(out.filter(Boolean))].join('. '));
}
form.addEventListener('submit', e => { e.preventDefault(); const t = box.value.trim(); if (t) { ask(t); box.value = ''; } });
document.querySelector('.tries').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
canvas.addEventListener('click', e => { const r = canvas.getBoundingClientRect(), z = r.width / canvas.width; asleep = false; to = [Math.max(12, Math.min(canvas.width - 12, (e.clientX - r.left) / z)), Math.max(26, Math.min(H - 9, (e.clientY - r.top) / z + 10))]; scene.until = scene.t + 3; wake(); });
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => met || say('Hi! Ask me something', 7000), still ? 0 : 900); } }, {threshold: 0.5}).observe(stage);
