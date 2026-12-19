// Things the ghosts use. Every letter is a colour from INK.
export const INK = {k: '#1c1638', w: '#ffffff', g: '#c9d3e6', s: '#8c97b0', r: '#d8402f', R: '#9c2b20', o: '#f28a3c', O: '#b9602a', y: '#ffd24a', Y: '#fff0a8', t: '#2b9c97', b: '#3f78e0', B: '#27468f', n: '#7a4a2c', N: '#50301d', m: '#f3d9a6', v: '#4fa84f', V: '#2f7a39', p: '#ff8fab', l: '#39c0f0'};
export const ART = {
    chef: ['..wwww..ww..', '.wwwwwwwwww.', 'wwwwgwwwwwww', 'wwwgwwwgwwww', '.wwwwwwwwww.', '..wwwwwwww..', '..wgwgwgww..', '..gggggggg..'],
    egg: ['...wwww...', '.wwwwwwww.', 'wwwyyywwww', 'wwyYyyywww', 'wwyyyyywww', '.wwyyywwg.', '..gwwwgg..'],
    coffee: ['..g..g....', '...g..g...', 'wwwwwwww..', 'wnnnnnnwww', 'wwwwwwww.w', 'wwwwwwwwww', '.wwwwww...', '..gggg....'],
    carrot: ['......v.v.', '.....vvvv.', '....oovvv.', '...oooov..', '..ooOoo...', '.ooooo....', 'oooo......', 'oo........'],
    somsa: ['.....oo.....', '....omoo....', '...omkmoo...', '..ommmmmoo..', '.omkmmkmmoo.', 'ommmmmmmmmoo', '.OOOOOOOOOO.'],
    plov: ['....nn......', '..oyynoyo...', '.yonyyoynyo.', 'yyoyynyyoyyy', 'bwbwbwbwbwbw', '.wbwbwbwbwb.', '..wwwwwwww..', '...bbbbbb...'],
    apple: ['....n.vv..', '....nvv...', '.rrrnrrr..', 'rwrrrrrrr.', 'rwrrrrrrR.', 'rrrrrrrrR.', '.rrrrrrR..', '..rr.RR...'],
    letter: ['wwwwwwwwwwwwww', 'wgwwwwwwwwwwgw', 'wwgwwwwwwwwgww', 'wwwgwwwwwwgwww', 'wwwwgwwwwgwwww', 'wwwwwggggwwwww', 'wwwwwwwwwwwwww', 'wwwwwwwwwwwwww', 'gggggggggggggg'],
    angry: ['rrrrrrrrrrrrrr', 'rRrrrrrrrrrrRr', 'rrkkrrrrrrkkrr', 'rrrrkkrrkkrrrr', 'rrrwwrrrrwwrrr', 'rrrkwrrrrwkrrr', 'rrrrrrkkrrrrrr', 'rrrrrkrrkrrrrr', 'RRRRRRRRRRRRRR'],
    phone: ['kkkkkk', 'kllllk', 'kllllk', 'klwwlk', 'kllllk', 'kllllk', 'kkwwkk', 'kkkkkk'],
    lock: ['..ssss..', '.s....s.', '.s....s.', 'yyyyyyyy', 'yyykkyyy', 'yyykkyyy', 'yyyyyyyy', 'oooooooo'],
    page: ['wwwwwwwwwwwww..', 'wrrrwwwwwwwwgw.', 'wrrrwwwwwwwwggg', 'wwwwwwwwwwwwwww', 'wsssssssssssssw', 'wwwwwwwwwwwwwww', 'wssssssssssswww', 'wwwwwwwwwwwwwww', 'wsssssssssssssw', 'wwwwwwwwwwwwwww', 'wssssssssswwwww', 'wwwwwwwwwwwwwww', 'wsssssssssssssw', 'wwwwwwwwwwwwwww', 'ggggggggggggggg'],
    note: ['..kkkk', '..k..k', '..k..k', '.kk.kk', 'kkkkkk', '.k..k.'],
    tune: ['..YYYY', '..Y..Y', '..Y..Y', '.YY.YY', 'YYYYYY', '.Y..Y.'],
    car: ['.....wwwwwwww.......', '....wBBwBBBBww......', '...wBBBwBBBBBww.....', '.wwwwwwwwwwwwwwwww..', 'ywwwwwwgwwwwwwwwwwr.', 'wwwwwwwwwwwwwwwwwww.', 'gggkkkgggggggkkkggg.', '..kkskk.....kkskk...', '...kkk.......kkk....'],
};
export const GHOSTS = {
    food: {skin: 'mint', shape: 'ghost', eyes: 'classic', hat: 'none', face: 'mustache', neck: 'none'},
    ticket: {skin: 'sky', shape: 'ghost', eyes: 'classic', hat: 'none', face: 'none', neck: 'none'},
    pc: {skin: 'midnight', shape: 'cat', eyes: 'classic', hat: 'cap', face: 'none', neck: 'none'},
    pdf: {skin: 'cream', shape: 'ghost', eyes: 'classic', hat: 'tophat', face: 'glasses', neck: 'none'},
};
// figures and a few signs, 3 x 5
export const FONT = {0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '.##', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'], 6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
    '+': ['...', '.#.', '###', '.#.', '...'], '!': ['.#.', '.#.', '.#.', '...', '.#.'], '?': ['###', '..#', '.##', '...', '.#.'], z: ['###', '..#', '.#.', '#..', '###'], k: ['#.#', '#.#', '##.', '#.#', '#.#'], c: ['###', '#..', '#..', '#..', '###'], a: ['###', '#.#', '###', '#.#', '#.#'], l: ['#..', '#..', '#..', '#..', '###'], ' ': []};
