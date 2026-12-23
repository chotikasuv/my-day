// All drawings: the person, the puppy, the room, food, shop items and postcards.
let artId = 0;
const shade = (hex, k) => { // k<0 darker, k>0 lighter
  const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(c => Math.round(c + (t - c) * a).toString(16).padStart(2, '0')).join('');
};

const HAIR_COLOURS = { brown: '#5b3a2a', black: '#2b2526', chestnut: '#7a4327', caramel: '#a56a3c', blonde: '#d9a95e', ash: '#7d736f', red: '#a63f2c', pink: '#d98aa0', blue: '#4c6791' };
const SKINS = { light: '#f9dcc4', peach: '#f6cfae', warm: '#eebb92', tan: '#d99e70', brown: '#a86f47', deep: '#6f452d' };
const HAIRS = { wavy: 'Long wavy', long: 'Long straight', bangs: 'Bangs', bob: 'Bob', bun: 'Bun', pony: 'Ponytail', short: 'Short' };
const GLASSES = { none: 'None', round: 'Round', square: 'Square' };
const FACIAL = { none: 'None', moustache: 'Moustache', beard: 'Beard' };

// Clothes: c main colour, in inner tee, leg trousers, k kind
const OUTFITS = {
  navy: { name: 'Navy zip hoodie', cost: 0, c: '#37415a', in: '#fdfcf8', leg: '#6f86ab', k: 'zip', lanyard: 1 },
  tee: { name: 'White tee', cost: 0, c: '#fbf8f0', leg: '#5e7599', k: 'tee' },
  sage: { name: 'Sage hoodie', cost: 60, c: '#9dbd86', leg: '#4d5f80', k: 'hood' },
  mustard: { name: 'Mustard cardigan', cost: 90, c: '#e2ae45', in: '#fdfaf0', leg: '#7a5a46', k: 'cardi' },
  stripe: { name: 'Striped top', cost: 80, c: '#fbf8f0', s: '#c8564b', leg: '#46597c', k: 'tee' },
  gym: { name: 'Gym set', cost: 100, c: '#e8826b', leg: '#3d4152', k: 'tank' },
  dungaree: { name: 'Dungarees', cost: 140, c: '#f6dfa0', d: '#6184ad', leg: '#6184ad', k: 'dung' },
  rain: { name: 'Yellow raincoat', cost: 160, c: '#f3c73c', leg: '#5b6b7d', k: 'zip', in: '#f3c73c' },
  silk: { name: 'Thai silk set', cost: 240, c: '#fdf3e3', s2: '#c58b2d', leg: '#8d3f63', k: 'silk' },
};

function hairArt(style, u) {
  const F = `fill="url(#h${u})"`, S = `fill="none" stroke="url(#hl${u})" stroke-width="2.6" stroke-linecap="round" opacity=".55"`;
  const curtain = (l, r) => `<path ${F} d="M101 37C70 26 41 48 41 90${l} C57 108 57 92 64 80 C75 72 92 62 101 37Z"/><path ${F} d="M99 37C130 26 159 48 159 90${r} C143 108 143 92 136 80 C125 72 108 62 99 37Z"/>
    <path ${S} d="M90 45C70 48 54 64 50 88M96 48C84 62 70 66 61 76M110 45C130 48 146 64 150 88M104 48C116 62 130 66 139 76"/>`;
  const cap = `<path ${F} d="M40 92C36 48 62 22 100 22s64 26 60 70c-2 16-6 26-12 32H52c-6-6-10-16-12-32Z"/>`;
  switch (style) {
    case 'long': return [`<path ${F} d="M38 92C34 46 62 20 100 20s66 26 62 72c2 34 4 66 2 100-18 8-110 8-128 0-2-34 0-66 2-100Z"/>`,
      curtain('C40 126 40 158 44 190C52 194 62 192 66 188C62 160 58 134 56 118', 'C160 126 160 158 156 190C148 194 138 192 134 188C138 160 142 134 144 118')];
    case 'bangs': return [`<path ${F} d="M38 92C34 46 62 20 100 20s66 26 62 72c2 34 4 60 2 92-18 8-110 8-128 0-2-32 0-58 2-92Z"/>`,
      `<path ${F} d="M40 96C36 46 64 24 100 24s64 22 60 72C160 130 160 156 155 182C147 186 139 184 135 180C140 150 145 122 144 92C142 80 138 74 134 70C128 76 74 78 66 70C62 74 58 80 56 92C55 122 60 150 65 180C61 184 53 186 45 182C40 156 40 130 40 96Z"/><path ${S} d="M76 40C70 50 70 60 72 70M100 34V71M124 40C130 50 130 60 128 70"/>`];
    case 'bob': return [`<path ${F} d="M36 96C30 48 60 20 100 20s70 28 64 76c2 20 2 34-4 46-14 8-106 8-120 0-6-12-6-26-4-46Z"/>`,
      curtain('C38 112 36 130 42 144C52 148 62 142 63 134C58 128 57 122 56 114', 'C162 112 164 130 158 144C148 148 138 142 137 134C142 128 143 122 144 114')];
    case 'bun': return [`<circle ${F} cx="100" cy="17" r="21"/><path ${S} d="M86 14c6-10 22-10 28 0M90 24c6 4 14 4 20 0"/>${cap}`, curtain('C42 102 45 110 50 114', 'C158 102 155 110 150 114')];
    case 'pony': return [`<path ${F} d="M132 34C176 30 190 70 180 104C176 126 186 140 172 158C158 150 150 132 152 110C154 80 146 60 128 50Z"/>${cap}<circle cx="146" cy="42" r="8" fill="#e8826b"/>`, curtain('C42 102 45 110 50 114', 'C158 102 155 110 150 114')];
    case 'short': return [`<path ${F} d="M42 92C36 46 64 22 100 22s64 24 58 70c-2 10-6 14-10 16H52c-4-2-8-6-10-16Z"/>`,
      `<path ${F} d="M46 94C36 52 60 22 104 24C146 24 164 56 154 94C150 88 148 80 144 72C130 74 116 68 108 58C100 70 76 78 58 74C54 80 50 88 46 94Z"/><path ${S} d="M108 34C98 50 80 60 62 62M118 36C122 50 134 60 146 62"/>`];
    default: // long, wavy, centre part, lighter ends
      return [`<path ${F} d="M38 90C34 46 62 20 100 20s66 26 62 70c0 22 10 34 7 54-2 14 6 26-2 40-10 16-124 16-134 0-8-14 0-26-2-40-3-20 7-32 7-54Z"/>`,
        curtain('C42 114 30 124 32 144C34 158 26 166 32 182C38 200 56 204 66 198C74 190 64 178 69 166C74 154 62 148 62 136C62 128 57 122 56 114',
          'C158 114 170 124 168 144C166 158 174 166 168 182C162 200 144 204 134 198C126 190 136 178 131 166C126 154 138 148 138 136C138 128 143 122 144 114') +
        `<path ${S} d="M50 104C50 122 40 130 42 146C44 160 36 168 42 182M56 126C56 140 48 146 53 158C58 170 48 178 54 192M150 104C150 122 160 130 158 146C156 160 164 168 158 182M144 126C144 140 152 146 147 158C142 170 152 178 146 192"/>`];
  }
}

function avatar(a, o = {}) {
  const u = 'a' + (++artId), skin = SKINS[a.skin] || SKINS.peach, hc = HAIR_COLOURS[a.hairColour] || HAIR_COLOURS.brown;
  const f = OUTFITS[o.outfit || a.outfit] || OUTFITS.navy, mood = o.mood || 'calm', dk = shade(skin, -.16);
  const tips = a.hairColour === 'brown' ? '#a06a40' : shade(hc, .2);
  const [back, front] = hairArt(a.hair, u);
  const body = 'M78 137C62 140 56 152 55 170L57 212Q100 224 143 212L145 170C144 152 138 140 122 137Q100 146 78 137Z';
  const bare = f.k === 'tank', half = f.k === 'tee' || f.k === 'dung';
  const arm = s => { const X = x => s < 0 ? x : 200 - x, d = `M${X(65)} 154Q${X(50)} 178 ${X(51)} 204`;
    return `<g class="arm ${s < 0 ? 'l' : 'r'}"><circle cx="${X(51)}" cy="213" r="9.5" fill="${skin}"/><path d="${d}" fill="none" stroke="${bare || half ? skin : `url(#c${u})`}" stroke-width="${bare || half ? 17 : 23}" stroke-linecap="${bare || half ? 'round' : 'butt'}"/>
      ${bare ? '' : `<path d="M${X(65)} 154Q${X(56)} 166 ${X(54)} ${half ? 180 : 170}" fill="none" stroke="url(#c${u})" stroke-width="23" stroke-linecap="${half ? 'butt' : 'round'}"/>`}
      ${bare || half ? '' : `<path d="M${X(51)} 199v6" stroke="${shade(f.c, -.14)}" stroke-width="23"/>`}</g>`; };
  const seam = shade(f.c, -.2);
  let top = `<path d="${body}" fill="url(#c${u})"/>`;
  if (f.s) top += `<g clip-path="url(#b${u})">${[156, 171, 186, 201].map(y => `<path d="M50 ${y}Q100 ${y + 10} 150 ${y}" stroke="${f.s}" stroke-width="6" fill="none"/>`).join('')}</g>`;
  if (f.k === 'zip' || f.k === 'cardi') top += `<path d="M85 138L96 ${f.k === 'cardi' ? 217 : 188}H104L115 138Q100 148 85 138Z" fill="${f.in}"/>
    ${f.k === 'zip' ? `<path d="M100 188V218" stroke="${shade(f.c, .4)}" stroke-width="2.4"/><rect x="97.500" y="184" width="5" height="9" rx="2" fill="#d8d9dc"/><path d="M76 137C84 152 92 160 97 186M124 137C116 152 108 160 103 186" stroke="${shade(f.c, .12)}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M66 194L82 188M134 194L118 188" stroke="${seam}" stroke-width="2.500" stroke-linecap="round"/>`
      : `<circle cx="91" cy="178" r="2.600" fill="${seam}"/><circle cx="93" cy="196" r="2.600" fill="${seam}"/>`}`;
  if (f.lanyard) top += `<path d="M86 140L99 184M114 140L101 184" stroke="#2f6b4d" stroke-width="3.600" fill="none"/><rect x="92" y="183" width="16" height="20" rx="3" fill="#fff" stroke="#d5d3c8"/><circle cx="100" cy="190" r="3" fill="#9dbd86"/><path d="M96 197h8" stroke="#bdbbb0" stroke-width="1.800"/>`;
  if (f.k === 'hood') top += `<path d="M74 140C82 156 118 156 126 140" fill="none" stroke="${shade(f.c, -.1)}" stroke-width="9" stroke-linecap="round"/><path d="M92 152v18M108 152v18" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/><path d="M78 208L84 186H116L122 208" fill="${shade(f.c, -.07)}" stroke="${seam}" stroke-width="1.500"/>`;
  if (f.k === 'tee' || f.k === 'dung') top += `<path d="M84 138Q100 152 116 138" fill="${skin}" stroke="${shade(f.c, -.12)}" stroke-width="3"/>`;
  if (f.k === 'tank') top += `<path d="M82 136Q100 164 118 136Z" fill="${skin}"/><path d="M61 200Q100 212 139 200" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/>`;
  if (f.k === 'dung') top += `<path d="M76 140L80 168M124 140L120 168" stroke="${f.d}" stroke-width="8"/><path d="M76 166H124V184Q142 186 143 212Q100 224 57 212Q58 186 76 184Z" fill="${f.d}"/><rect x="88" y="174" width="24" height="16" rx="4" fill="${shade(f.d, -.12)}"/><circle cx="80" cy="168" r="3" fill="#f3d27a"/><circle cx="120" cy="168" r="3" fill="#f3d27a"/>`;
  if (f.k === 'silk') top += `<g clip-path="url(#b${u})"><path d="M128 132L62 220" stroke="${f.s2}" stroke-width="20"/><path d="M128 132L62 220" stroke="#f0cf7e" stroke-width="4" stroke-dasharray="5 5"/></g><path d="M58 208Q100 220 142 208" stroke="#e0b04c" stroke-width="7" fill="none"/>`;
  const legs = f.k === 'silk'
    ? `<path d="M62 210H138L132 268Q100 274 68 268Z" fill="url(#l${u})"/><path d="M96 212L90 270M108 212L112 270" stroke="${shade(f.leg, -.2)}" stroke-width="2"/><path d="M68 262Q100 270 132 262" stroke="#e0b04c" stroke-width="6" fill="none"/>`
    : `<path d="M62 208H138L132 270Q117 274 104 270L100 228L96 270Q83 274 68 270Z" fill="url(#l${u})"/>`;
  const shoe = x => `<path d="M${x - 17} 284C${x - 18} 270 ${x - 8} 266 ${x} 266S${x + 18} 270 ${x + 17} 284Q${x} 290 ${x - 17} 284Z" fill="#fffdf8"/><path d="M${x - 17} 282Q${x} 288 ${x + 17} 282" stroke="#d9d3c4" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M${x - 6} 272h12" stroke="#cfd8c4" stroke-width="2.500" stroke-linecap="round"/>`;
  const eye = x => mood === 'sleepy' ? `<path d="M${x - 8} 95Q${x} 101 ${x + 8} 95" stroke="#3a2824" stroke-width="3.200" fill="none" stroke-linecap="round"/>`
    : mood === 'happy' ? `<path d="M${x - 8} 97Q${x} 86 ${x + 8} 97" stroke="#3a2824" stroke-width="3.600" fill="none" stroke-linecap="round"/>`
      : `<g class="eye"><ellipse cx="${x}" cy="94" rx="7.200" ry="8.400" fill="#33221e"/><ellipse cx="${x}" cy="97" rx="4.600" ry="4.600" fill="#6b4433"/><circle cx="${x + 2.4}" cy="90.500" r="2.700" fill="#fff"/><circle cx="${x - 2.2}" cy="97.500" r="1.300" fill="#fff" opacity=".8"/><path d="M${x - 8.500} 91Q${x} 82 ${x + 8.500} 91" stroke="#33221e" stroke-width="2.800" fill="none" stroke-linecap="round"/></g>`;
  const mouth = mood === 'happy' ? `<path d="M91 113Q100 127 109 113Z" fill="#a8453f"/><path d="M95 119Q100 115 105 119L100 121Z" fill="#ef9a8e"/>` : mood === 'sleepy' ? `<ellipse cx="100" cy="117" rx="3.600" ry="3" fill="#b5605a"/>` : `<path d="M92 114Q100 121 108 114" stroke="#b9605a" stroke-width="3.200" fill="none" stroke-linecap="round"/>`;
  const g = a.glasses === 'round' ? `<g fill="#ffffff22" stroke="#33302f" stroke-width="3"><circle cx="79" cy="94" r="14.500"/><circle cx="121" cy="94" r="14.500"/><path d="M93.500 92Q100 88 106.500 92" fill="none"/></g>`
    : a.glasses === 'square' ? `<g fill="#ffffff22" stroke="#33302f" stroke-width="3"><rect x="64" y="82" width="30" height="24" rx="7"/><rect x="106" y="82" width="30" height="24" rx="7"/><path d="M94 91h12" fill="none"/></g>` : '';
  const hairDark = shade(hc, -.1);
  const facial = a.facial === 'beard' ? `<path d="M56 100C58 126 78 138 100 138S142 126 144 100C138 112 126 108 116 107Q100 101 84 107C74 108 62 112 56 100Z" fill="${hairDark}"/>` : a.facial === 'moustache' ? `<path d="M100 107C92 103 84 107 82 113C90 114 96 113 100 110C104 113 110 114 118 113C116 107 108 103 100 107Z" fill="${hairDark}"/>` : '';
  return `<svg class="av ${mood}" viewBox="${o.box || '0 -8 200 304'}" role="img" aria-label="${o.label || 'Your character'}"><defs>
  <linearGradient id="h${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(hc, .08)}"/><stop offset=".5" stop-color="${hc}"/><stop offset="1" stop-color="${['wavy', 'long'].includes(a.hair) ? tips : hc}"/></linearGradient>
  <linearGradient id="hl${u}" gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="200"><stop offset="0" stop-color="${a.hairColour === 'brown' ? '#a87650' : shade(hc, .3)}"/><stop offset="1" stop-color="${a.hairColour === 'brown' ? '#d09a68' : shade(tips, .25)}"/></linearGradient>
  <radialGradient id="s${u}" cx=".42" cy=".36" r=".75"><stop offset="0" stop-color="${shade(skin, .28)}"/><stop offset=".6" stop-color="${skin}"/><stop offset="1" stop-color="${dk}"/></radialGradient>
  <linearGradient id="c${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(f.c, .14)}"/><stop offset=".6" stop-color="${f.c}"/><stop offset="1" stop-color="${shade(f.c, -.14)}"/></linearGradient>
  <linearGradient id="l${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(f.leg, .12)}"/><stop offset="1" stop-color="${shade(f.leg, -.14)}"/></linearGradient><clipPath id="b${u}"><path d="${body}"/></clipPath></defs>
  ${o.flat ? '' : '<ellipse cx="100" cy="286" rx="58" ry="8" fill="#5a3d20" opacity=".22"/>'}
  <g class="breathe">${back}</g>${legs}${shoe(81)}${shoe(119)}
  <g class="breathe">${arm(-1)}${arm(1)}<path d="M88 126h24v14q-12 9-24 0Z" fill="${dk}"/>${top}
  <ellipse cx="51" cy="98" rx="8" ry="10" fill="${dk}"/><ellipse cx="149" cy="98" rx="8" ry="10" fill="${dk}"/>
  <path d="M51 86C49 44 151 44 149 86C151 116 130 138 100 138C70 138 49 116 51 86Z" fill="url(#s${u})"/>
  <ellipse cx="68" cy="110" rx="10" ry="6.500" fill="#ee8f7c" opacity=".42"/><ellipse cx="132" cy="110" rx="10" ry="6.500" fill="#ee8f7c" opacity=".42"/>
  <path d="M69 79Q78 73.500 88 77.500M131 79Q122 73.500 112 77.500" stroke="${shade(hc, .08)}" stroke-width="3.600" fill="none" stroke-linecap="round" opacity=".85"/>
  ${eye(79)}${eye(121)}<path d="M96 105Q100 108.500 104 105" stroke="${shade(skin, -.3)}" stroke-width="2.600" fill="none" stroke-linecap="round"/>${facial}${mouth}${front}${g}</g></svg>`;
}

function puppy(wear = []) {
  const u = 'p' + (++artId);
  return `<svg class="pup" viewBox="0 0 120 130" role="img" aria-label="Your puppy"><defs><radialGradient id="${u}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fbe3bd"/><stop offset=".6" stop-color="#eec38a"/><stop offset="1" stop-color="#cf9759"/></radialGradient></defs>
  <ellipse cx="60" cy="122" rx="38" ry="6" fill="#5a3d20" opacity=".22"/><path class="tail" d="M88 102C108 100 110 80 100 74" stroke="#e6b678" stroke-width="12" fill="none" stroke-linecap="round"/>
  <path d="M34 118C28 86 42 70 60 70S92 86 86 118Q60 126 34 118Z" fill="url(#${u})"/><path d="M48 118C46 96 50 84 60 84S74 96 72 118Z" fill="#fff6e6"/>
  <ellipse cx="46" cy="117" rx="11" ry="7" fill="#fff6e6"/><ellipse cx="74" cy="117" rx="11" ry="7" fill="#fff6e6"/>
  ${wear.includes('bandana') ? '<path d="M36 74Q60 88 84 74L80 82L60 102L40 82Z" fill="#c8564b"/><circle cx="52" cy="85" r="2" fill="#fff"/><circle cx="62" cy="91" r="2" fill="#fff"/><circle cx="70" cy="84" r="2" fill="#fff"/>' : ''}
  <ellipse cx="60" cy="44" rx="34" ry="31" fill="url(#${u})"/><path d="M60 26C54 40 42 44 42 56C42 70 78 70 78 56C78 44 66 40 60 26Z" fill="#fff6e6"/>
  <path d="M32 26C14 26 12 50 20 64C30 66 34 50 38 36Z" fill="#b97c45"/><path d="M88 26C106 26 108 50 100 64C90 66 86 50 82 36Z" fill="#b97c45"/>
  <g class="eye"><ellipse cx="46" cy="44" rx="4.600" ry="5.400" fill="#2f2220"/><ellipse cx="74" cy="44" rx="4.600" ry="5.400" fill="#2f2220"/><circle cx="47.600" cy="42" r="1.700" fill="#fff"/><circle cx="75.600" cy="42" r="1.700" fill="#fff"/></g>
  <ellipse cx="60" cy="52" rx="5.500" ry="4" fill="#2f2220"/><path d="M56 61Q60 72 64 61Z" fill="#ec8a86"/><path d="M52 59Q56 63 60 58Q64 63 68 59" stroke="#2f2220" stroke-width="2.200" fill="none" stroke-linecap="round"/>
  ${wear.includes('bow') ? '<path d="M60 77L44 68V86ZM60 77L76 68V86Z" fill="#4c6791"/><circle cx="60" cy="77" r="4.500" fill="#33486c"/>' : ''}
  ${wear.includes('party') ? '<path d="M60 -2L48 20Q60 25 72 20Z" fill="#e2ae45"/><path d="M55 8L68 12M51 15L70 19" stroke="#fff" stroke-width="2.500"/><circle cx="60" cy="0" r="4" fill="#e8826b"/>' : ''}</svg>`;
}

function room(items, hour) {
  const night = hour >= 19 || hour < 5, dusk = !night && (hour >= 17 || hour < 7), has = i => items.includes(i);
  const sky = night ? ['#26345c', '#5a6a9a'] : dusk ? ['#f0a877', '#fbe0b4'] : ['#9fd3ec', '#e6f5f4'];
  const rug = has('rugstripe') ? ['#e8826b', '#fbe3c4'] : ['#a9c394', '#dfe8cf'];
  return `<svg class="room" viewBox="0 0 440 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
  <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7e8cb"/><stop offset="1" stop-color="#ead3aa"/></linearGradient><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98f58"/><stop offset="1" stop-color="#e3b27a"/></linearGradient>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d49a5d"/><stop offset="1" stop-color="#b87a42"/></linearGradient>
  <linearGradient id="quilt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a48c"/><stop offset="1" stop-color="#d97b63"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#ffdf8f" stop-opacity=".85"/><stop offset="1" stop-color="#ffdf8f" stop-opacity="0"/></radialGradient></defs>
  <rect y="-400" width="440" height="750" fill="url(#wall)"/><rect y="262" width="440" height="90" fill="#b9cda2"/><path d="M0 262H440" stroke="#fff8e8" stroke-width="8"/>${[...Array(11)].map((_, i) => `<path d="M${20 + i * 40} 268V348" stroke="#a5bb8d" stroke-width="2"/>`).join('')}
  <rect y="346" width="440" height="200" fill="url(#fl)"/><path d="M0 346H440" stroke="#fff3da" stroke-width="7"/>${[-260, -170, -90, -30, 30, 90, 170, 260].map(x => `<path d="M${220 + x * .7} 350L${220 + x * 1.7} 500" stroke="#a96f3d" stroke-width="1.600" opacity=".5"/>`).join('')}
  <g><rect x="138" y="92" width="164" height="146" rx="10" fill="#fff8ea"/><rect x="150" y="104" width="140" height="122" rx="4" fill="url(#sky)"/>
  ${night ? '<circle cx="256" cy="132" r="12" fill="#fff3c9"/><g fill="#fff"><circle cx="174" cy="124" r="1.800"/><circle cx="200" cy="142" r="1.500"/><circle cx="226" cy="118" r="1.800"/><circle cx="184" cy="162" r="1.400"/></g>' : '<g fill="#fff" opacity=".9"><ellipse cx="184" cy="136" rx="17" ry="6"/><ellipse cx="194" cy="131" rx="10" ry="7"/><ellipse cx="258" cy="152" rx="15" ry="5"/></g>'}
  <path d="M150 204Q184 178 220 200T290 190V226H150Z" fill="${night ? '#35513f' : '#8fb574'}"/><path d="M220 104V226M150 164H290" stroke="#fff8ea" stroke-width="7"/><rect x="128" y="234" width="184" height="12" rx="5" fill="#fffaf0"/>
  <path d="M120 84H164C164 140 154 190 126 222Z" fill="#fffdf5" opacity=".92"/><path d="M320 84H276C276 140 286 190 314 222Z" fill="#fffdf5" opacity=".92"/><rect x="108" y="78" width="224" height="9" rx="4.500" fill="#b87a42"/></g>
  ${has('lights') ? `<path d="M0 60Q70 100 140 62T290 62T440 58" fill="none" stroke="#7d6a4d" stroke-width="2"/>${[[24, 72], [66, 81], [108, 76], [150, 60], [196, 47], [240, 48], [282, 60], [328, 73], [372, 74], [414, 64]].map(([x, y], i) => `<circle cx="${x}" cy="${y + 8}" r="13" fill="url(#glow)"/><circle cx="${x}" cy="${y + 8}" r="5" fill="${['#ffd36a', '#f3987f', '#a9d08a'][i % 3]}"/>`).join('')}` : ''}
  ${has('painting') ? '<g><rect x="30" y="112" width="70" height="86" rx="4" fill="#b87a42"/><rect x="37" y="119" width="56" height="72" fill="#fbe6c8"/><circle cx="72" cy="140" r="10" fill="#e8826b"/><path d="M37 172Q56 148 72 168T93 162V191H37Z" fill="#6d9aa6"/></g>' : ''}
  <g><rect x="340" y="130" width="92" height="238" rx="8" fill="url(#wood)"/><g fill="#8e5a2e"><rect x="349" y="140" width="74" height="62" rx="3"/><rect x="349" y="210" width="74" height="62" rx="3"/><rect x="349" y="280" width="74" height="76" rx="3"/></g>
  <g><rect x="354" y="158" width="10" height="44" fill="#c8564b"/><rect x="365" y="152" width="9" height="50" fill="#e2ae45"/><rect x="375" y="162" width="12" height="40" fill="#5f86a0"/><path d="M392 202V178Q404 164 416 178V202Z" fill="#fff3da"/><rect x="356" y="250" width="34" height="22" rx="4" fill="#fbe6c8"/><circle cx="408" cy="258" r="13" fill="#e8826b"/><rect x="354" y="318" width="64" height="38" rx="5" fill="#dfc294"/><path d="M374 336h24" stroke="#a87b49" stroke-width="5" stroke-linecap="round"/></g></g>
  <g><rect x="-30" y="246" width="28" height="140" rx="8" fill="url(#wood)"/><path d="M-10 300H112Q128 300 128 318V372H-10Z" fill="url(#quilt)"/><path d="M-10 288H50Q58 312 50 322H-10Z" fill="#fff"/><ellipse cx="18" cy="292" rx="34" ry="15" fill="#fffaf0"/><path d="M64 302V370M96 302V370M52 336H128" stroke="#fff" stroke-width="2" opacity=".35"/><rect x="-10" y="366" width="142" height="18" rx="5" fill="url(#wood)"/><rect x="118" y="380" width="10" height="14" fill="#9c6636"/></g>
  <g>${night ? '<circle cx="134" cy="258" r="70" fill="url(#glow)"/>' : ''}</g>
  ${has('guitar') ? '<g transform="rotate(10 322 330)"><rect x="318" y="224" width="7" height="90" fill="#7a4a26"/><rect x="315" y="214" width="13" height="18" rx="3" fill="#4f2f18"/><path d="M321 296C304 296 304 316 308 326C294 340 300 374 321 374S348 340 334 326C338 316 338 296 321 296Z" fill="#d98f45"/><circle cx="321" cy="334" r="9" fill="#4f2f18"/></g>' : ''}
  <g><path d="M388 396h42l-6 40h-30Z" fill="#c9704c"/><rect x="384" y="390" width="50" height="11" rx="4" fill="#dd8560"/>${[[409, 392, 372, 340], [409, 392, 392, 318], [409, 392, 418, 312], [409, 392, 442, 336], [409, 392, 446, 362], [409, 392, 370, 368]].map(([a, b, c, d], i) => `<path d="M${a} ${b}Q${(a + c) / 2 - 14} ${(b + d) / 2} ${c} ${d}Q${(a + c) / 2 + 14} ${(b + d) / 2} ${a} ${b}Z" fill="${i % 2 ? '#5f9150' : '#7bab63'}"/>`).join('')}</g>
  ${has('cushion') ? '<ellipse cx="46" cy="450" rx="46" ry="17" fill="#c76f55"/><ellipse cx="46" cy="441" rx="40" ry="14" fill="#ee9d84"/><ellipse cx="46" cy="441" rx="26" ry="8" fill="#f9d3bf"/>' : '<ellipse cx="46" cy="450" rx="44" ry="15" fill="#c9b08a"/><ellipse cx="46" cy="444" rx="36" ry="10" fill="#f4e6cb"/>'}
  <ellipse cx="222" cy="452" rx="136" ry="36" fill="${rug[0]}"/><ellipse cx="222" cy="451" rx="116" ry="29" fill="${rug[1]}"/><ellipse cx="222" cy="450" rx="92" ry="21" fill="${rug[0]}"/><ellipse cx="222" cy="450" rx="70" ry="15" fill="${rug[1]}"/>
  ${night ? '<rect y="-400" width="440" height="950" fill="#1c2450" opacity=".24"/>' : ''}</svg>`;
}

// ---- food ----
const svg64 = (s, c = '') => `<svg class="ico ${c}" viewBox="0 0 64 64" aria-hidden="true">${s}</svg>`;
const bowl = (soup, top, col = '#c8564b') => svg64(`<ellipse cx="32" cy="55" rx="16" ry="4" fill="${shade(col, -.35)}"/><path d="M5 28C5 46 18 55 32 55S59 46 59 28Z" fill="${col}"/><path d="M9 38C13 48 22 53 32 53" stroke="#fff" stroke-width="2.500" fill="none" opacity=".35" stroke-linecap="round"/><ellipse cx="32" cy="28" rx="27" ry="13" fill="${shade(col, .25)}"/><ellipse cx="32" cy="29" rx="23" ry="10" fill="${soup}"/>${top}`);
const plate = top => svg64(`<ellipse cx="32" cy="42" rx="30" ry="15" fill="#c9d3d6"/><ellipse cx="32" cy="39" rx="30" ry="15" fill="#fff"/><ellipse cx="32" cy="39" rx="22" ry="10" fill="#eef2f0"/>${top}`);
const glass = (c, milk) => svg64(`<path d="M17 14H47L43 57Q32 61 21 57Z" fill="#e4eef0"/><path d="M18.500 22H45.500L42.500 55Q32 58 21.500 55Z" fill="${c}"/>${milk ? `<path d="M18.500 22H45.500L44.500 33Q38 28 32 34T19.500 32Z" fill="${milk}"/>` : ''}<g fill="#fff" opacity=".5"><rect x="24" y="27" width="8" height="8" rx="2" transform="rotate(12 28 31)"/><rect x="34" y="34" width="8" height="8" rx="2" transform="rotate(-14 38 38)"/></g><path d="M36 22L41 4" stroke="#e8826b" stroke-width="3.500" stroke-linecap="round"/><ellipse cx="32" cy="14" rx="15" ry="3.500" fill="none" stroke="#c5d4d8" stroke-width="2"/>`);
const egg = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-13 0C-13-7-4-7 0-8S13-6 13 1 5 7-1 7-13 6-13 0Z" fill="#fff"/><circle r="4.600" cy="-1" fill="#f6b22d"/><circle r="1.300" cx="-1.500" cy="-2.500" fill="#fff"/></g>`;
const rice = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="9" fill="#fffdf4"/><path d="M${x - 11} ${y + 3}Q${x} ${y + 9} ${x + 11} ${y + 3}" stroke="#e2dcc8" stroke-width="2" fill="none"/>`;
const dots = (list, c, r = 2.6) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const leaf = (x, y, r = 0) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-6 0Q0-6 6 0Q0 5-6 0Z" fill="#4f9148"/>`;
const noodle = `<path d="M14 28q5-5 9 0t9 0 9 0 8 0M17 33q5-4 9 0t9 0 9 0" stroke="#fbeec2" stroke-width="2.600" fill="none" stroke-linecap="round"/>`;
const FOOD_ART = {
  basil: () => bowl('#fffdf4', dots([[17, 27], [22, 31], [18, 33], [25, 27], [27, 33], [22, 24], [31, 34]], '#94502f', 3.6) + dots([[20, 29], [28, 30]], '#d63d2e', 1.8) + leaf(25, 25, 20) + leaf(17, 30, -30) + egg(42, 26, .95)),
  skewer: () => svg64([[16, -8], [32, 0], [48, 8]].map(([x, r]) => `<g transform="rotate(${r} ${x} 34)"><path d="M${x} 4V62" stroke="#dcb57c" stroke-width="3" stroke-linecap="round"/>${[14, 26, 38].map(y => `<rect x="${x - 7}" y="${y - 5}" width="14" height="12" rx="5" fill="#a2582c"/><path d="M${x - 4} ${y}l7-3" stroke="#e39a55" stroke-width="2.500" stroke-linecap="round"/>`).join('')}</g>`).join('')),
  boat: () => bowl('#7c432a', noodle + dots([[44, 25], [49, 29], [42, 31]], '#d9b99c', 4) + leaf(18, 25, 10) + leaf(24, 23, -20), '#4c6791'),
  clear: () => bowl('#f3dca4', noodle + dots([[43, 25], [48, 30]], '#e9cdb1', 4) + leaf(20, 25, 10) + leaf(33, 23, -10), '#5f9150'),
  tomyum: () => bowl('#e8794b', noodle + `<path d="M40 22q9 1 8 8q-4 3-8 0q4-3 0-8Z" fill="#fbb395" stroke="#e25e40" stroke-width="1.500"/>` + leaf(19, 25, 10) + dots([[27, 24], [31, 33]], '#c8322a', 2)),
  chicken: () => plate(rice(22, 32) + `<g fill="#f7dfb6" stroke="#dcb176" stroke-width="1.200">${[0, 6, 12, 18].map(i => `<path d="M${30 + i} 28q6-2 7 4l-2 8q-6 1-7-3Z"/>`).join('')}</g><g fill="#b7d79a">${dots([[18, 45], [25, 47], [32, 47]], '#b7d79a', 3.4)}</g>`),
  padthai: () => plate(`<path d="M14 38q4-14 18-14t18 14q-18 10-36 0Z" fill="#e09a50"/><path d="M18 36q6-8 13-3t13-1M22 31q8-6 18 0M20 40q9-5 24-2" stroke="#f7cf8c" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M34 22q10 0 9 9q-4 3-8 0q5-4-1-9Z" fill="#fbb395" stroke="#e25e40" stroke-width="1.500"/>${leaf(22, 28, -20)}<path d="M50 30l6 9h-9Z" fill="#a9d064"/>`),
  fried: () => plate(`<path d="M13 39C14 26 24 21 32 21S50 26 51 39Q32 48 13 39Z" fill="#f1cd80"/>${dots([[22, 34], [30, 28], [38, 37], [28, 39]], '#e8794b')}${dots([[26, 31], [35, 33], [42, 32], [20, 39]], '#5f9150', 2.2)}${egg(38, 24, .75)}`),
  curry: () => bowl('#a9c56a', dots([[20, 28], [28, 32], [24, 25]], '#f2e2c4', 4) + dots([[38, 25], [45, 30]], '#5f9150', 4) + dots([[36, 32]], '#d63d2e', 2.4) + leaf(33, 26, 30), '#e2ae45'),
  salad: () => plate(`<path d="M14 39C15 27 24 22 33 22S50 27 50 39Q32 47 14 39Z" fill="#dfe7a3"/><path d="M19 37l9-10M26 40l9-14M34 40l7-12M40 38l5-8" stroke="#f0a24c" stroke-width="2.400" stroke-linecap="round"/><path d="M22 32l8 6M33 30l8 8" stroke="#8fbf5e" stroke-width="3" stroke-linecap="round"/>${dots([[24, 29], [39, 33]], '#d6402f', 3.4)}`),
  congee: () => bowl('#fbf3df', dots([[22, 28], [29, 32]], '#d3a27c', 4) + egg(42, 28, .8) + dots([[30, 25], [34, 28], [26, 34]], '#5f9150', 1.7), '#5f86a0'),
  tea: () => glass('#e5873f', '#fbe3c4'), americano: () => glass('#5b3825'), latte: () => glass('#a8744a', '#fbf0de'), matcha: () => glass('#9cb95f', '#fdf8e8'),
  mango: () => plate(rice(22, 33) + `<g fill="#f8b933" stroke="#e79b1e" stroke-width="1.200">${[0, 5, 10].map(i => `<path d="M${32 + i} 26q9 3 8 15q-7 1-9-3Z"/>`).join('')}</g>`),
  boiled: () => svg64(`<ellipse cx="22" cy="54" rx="16" ry="4" fill="#0002"/><path d="M22 14C11 14 6 30 6 38S13 54 22 54 38 46 38 38 33 14 22 14Z" fill="#f0c79c"/><ellipse cx="43" cy="42" rx="16" ry="14" fill="#fff" stroke="#ebe3d2" stroke-width="1.500"/><circle cx="43" cy="43" r="7.500" fill="#f6b22d"/>`),
  banana: () => svg64(`<path d="M12 12C10 40 28 56 54 50C57 48 56 44 53 44C36 44 24 32 19 11Z" fill="#f8d04a"/><path d="M15 14C15 36 30 50 52 48" stroke="#dba724" stroke-width="2.400" fill="none"/><path d="M11 13l2-7 6 1 1 6Z" fill="#8c6a2e"/>`),
  fruit: () => svg64(`<path d="M6 24A28 28 0 0 0 58 24Z" fill="#5f9150"/><path d="M10 24A24 24 0 0 0 54 24Z" fill="#fff"/><path d="M13 24A21 21 0 0 0 51 24Z" fill="#ec5d56"/>${dots([[24, 30], [32, 36], [40, 30], [32, 28]], '#3b2220', 1.8)}`),
  toast: () => svg64(`<path d="M12 26C4 14 18 8 32 8S60 14 52 26V52Q52 56 48 56H16Q12 56 12 52Z" fill="#c98946"/><path d="M17 26C11 17 21 13 32 13S53 17 47 26V51H17Z" fill="#f8dca6"/><rect x="25" y="26" width="14" height="13" rx="3" fill="#fdef9c" transform="rotate(-8 32 32)"/>`),
  yogurt: () => bowl('#fffdf8', dots([[22, 27], [28, 32]], '#c8405a', 4) + dots([[40, 26], [45, 30], [37, 32]], '#4c5f91', 3.6) + dots([[32, 26], [33, 30]], '#d29b52', 2.4), '#d98aa0'),
  steak: () => plate(`<path d="M14 36C12 26 26 20 36 24S50 40 40 44 16 46 14 36Z" fill="#9c5a38"/><path d="M22 30l12 10M29 27l11 9" stroke="#66341d" stroke-width="2.600" stroke-linecap="round"/>${dots([[48, 32], [52, 37]], '#5f9150', 4)}`),
  sweet: () => svg64(`<path d="M8 34L46 18Q58 24 57 36V50L8 54Z" fill="#f8dca6"/><path d="M8 34L46 18Q58 24 57 36Z" fill="#f3a5a5"/><path d="M8 43L57 41" stroke="#e8826b" stroke-width="4"/><circle cx="42" cy="20" r="6" fill="#d63d2e"/>`),
  any: () => plate(`<path d="M20 38C20 26 44 26 44 38Z" fill="#e2ae45"/><path d="M16 39h32" stroke="#b9822d" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="26" r="3" fill="#b9822d"/>`),
};
const camera = () => svg64(`<rect x="4" y="18" width="56" height="38" rx="9" fill="#46505a"/><path d="M20 18l4-8h16l4 8Z" fill="#f3f1ea"/><rect x="4" y="18" width="56" height="12" rx="6" fill="#f3f1ea"/><circle cx="32" cy="38" r="15" fill="#2c343c"/><circle cx="32" cy="38" r="10" fill="#4c7391"/><circle cx="28" cy="34" r="3.500" fill="#fff" opacity=".8"/><circle cx="51" cy="24" r="2.600" fill="#e8826b"/>`);
const coin = () => svg64(`<circle cx="32" cy="34" r="26" fill="#b9771f"/><circle cx="32" cy="31" r="26" fill="#f0b63e"/><circle cx="32" cy="31" r="19" fill="#dd9a28"/><path d="M32 20c-4-6-12 0-8 5l8 8 8-8c4-5-4-11-8-5Z" fill="#fbdc82" transform="translate(0 5)"/>`, 'coin');
const flame = on => svg64(`<path d="M33 4C38 18 54 24 52 42C51 54 42 60 32 60S12 53 12 41C12 30 20 28 21 17C27 20 29 25 29 29C34 22 35 13 33 4Z" fill="${on ? '#ee6b3b' : '#cfc8b8'}"/><path d="M33 30C36 38 43 40 42 48C41 55 37 58 32 58S22 54 22 48C22 42 26 41 27 36C30 38 31 40 31 42C33 38 34 34 33 30Z" fill="${on ? '#fbc64a' : '#e8e3d6'}"/>`, 'coin');
const ITEM_ART = {
  rugstripe: () => svg64('<ellipse cx="32" cy="36" rx="29" ry="17" fill="#e8826b"/><ellipse cx="32" cy="36" rx="22" ry="12" fill="#fbe3c4"/><ellipse cx="32" cy="36" rx="14" ry="7" fill="#e8826b"/>'),
  lights: () => svg64('<path d="M2 16Q32 46 62 16" fill="none" stroke="#7d6a4d" stroke-width="2.500"/><circle cx="12" cy="31" r="6" fill="#ffd36a"/><circle cx="26" cy="38" r="6" fill="#f3987f"/><circle cx="40" cy="38" r="6" fill="#a9d08a"/><circle cx="53" cy="30" r="6" fill="#ffd36a"/>'),
  painting: () => svg64('<rect x="10" y="5" width="44" height="54" rx="4" fill="#b87a42"/><rect x="16" y="11" width="32" height="42" fill="#fbe6c8"/><circle cx="36" cy="24" r="6" fill="#e8826b"/><path d="M16 42Q26 28 34 39T48 36V53H16Z" fill="#6d9aa6"/>'),
  guitar: () => svg64('<g transform="rotate(35 32 34)"><rect x="29" y="0" width="6" height="34" fill="#7a4a26"/><path d="M32 26C22 26 22 36 25 41C17 48 20 64 32 64S47 48 39 41C42 36 42 26 32 26Z" fill="#d98f45"/><circle cx="32" cy="45" r="5" fill="#4f2f18"/></g>'),
  cushion: () => svg64('<ellipse cx="32" cy="42" rx="29" ry="14" fill="#c76f55"/><ellipse cx="32" cy="34" rx="26" ry="13" fill="#ee9d84"/><ellipse cx="32" cy="34" rx="16" ry="7" fill="#f9d3bf"/>'),
  bandana: () => puppy(['bandana']), bow: () => puppy(['bow']), party: () => puppy(['party']),
};
const PLACES = [['Khao Yai', 'hill'], ['Hua Hin', 'sea'], ['Ayutthaya', 'temple'], ['Chiang Mai', 'hill2'], ['Phi Phi', 'rock'], ['Pai', 'field'], ['Sukhothai', 'temple2'], ['Krabi', 'rock2']];
function postcard(i, locked) {
  const k = PLACES[i][1], pal = [['#a9d9ea', '#fdf0cf'], ['#8fd0e4', '#fff1d4'], ['#f6b27d', '#fde4b6'], ['#b7cdee', '#fbe9ef'], ['#7fcbe0', '#e4f6ee'], ['#f7c98d', '#fdf0cf'], ['#c8a3cf', '#fbd7b8'], ['#8ccfd9', '#fdf0cf']][i], u = 'pc' + (++artId);
  const sun = `<circle cx="112" cy="26" r="11" fill="#fff" opacity=".85"/>`;
  const stupa = (x, c) => `<path d="M${x - 24} 82h48l-5-10h-5C${x + 12} 56 ${x + 4} 54 ${x} 22C${x - 4} 54 ${x - 12} 56 ${x - 14} 72h-5Z" fill="${c}"/>`;
  const art = k.startsWith('hill') ? `<path d="M0 66Q30 30 62 58T140 44V100H0Z" fill="#8bb58f"/><path d="M0 80Q50 54 90 78T140 70V100H0Z" fill="#5f9150"/>${k === 'hill2' ? '<path d="M36 82v-14l12-9 12 9v14Z" fill="#c9704c"/><path d="M32 69l16-13 16 13" stroke="#7a4a26" stroke-width="4" fill="none"/>' : ''}`
    : k === 'sea' ? '<rect y="56" width="140" height="44" fill="#4aa3b8"/><path d="M0 80Q50 68 140 86V100H0Z" fill="#f6dba4"/><path d="M42 84V50" stroke="#a87b49" stroke-width="3"/><path d="M18 54Q42 26 66 54Z" fill="#e8826b"/><path d="M34 54Q42 28 50 54Z" fill="#fff"/>'
      : k.startsWith('temple') ? `<rect y="78" width="140" height="22" fill="#7f9b62"/>${stupa(44, k === 'temple' ? '#b8673f' : '#8e6a86')}${stupa(92, k === 'temple' ? '#a45632' : '#7b5876')}`
        : k.startsWith('rock') ? `<path d="M22 78C22 40 30 22 42 22S60 42 62 78ZM76 78C78 50 84 40 94 40S110 54 112 78Z" fill="#7e9a74"/><rect y="70" width="140" height="30" fill="${k === 'rock' ? '#2fa7a5' : '#4aa3b8'}"/><path d="M56 82h36l-6 9H62Z" fill="#8e5a2e"/><path d="M60 82Q74 72 88 82" stroke="#e2ae45" stroke-width="3" fill="none"/>`
          : `<path d="M0 62Q70 40 140 62V100H0Z" fill="#a9bd62"/>${dots([[14, 80], [34, 88], [56, 78], [78, 90], [98, 80], [122, 88]], '#f3c73c', 6)}${dots([[14, 80], [34, 88], [56, 78], [78, 90], [98, 80], [122, 88]], '#8c5a24', 2.4)}`;
  return `<svg class="card-art${locked ? ' locked' : ''}" viewBox="0 0 140 100" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs><rect width="140" height="100" fill="url(#${u})"/>${sun}${art}</svg>`;
}
const icon = n => `<svg class="ui" viewBox="0 0 24 24" aria-hidden="true">${{
  home: '<path d="M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19Z"/><path d="M9.500 20v-6h5v6"/>', day: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', quests: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8Z"/>', shop: '<path d="M5 8.500h14l1 10.500a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19Z"/><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', edit: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500-11 11Z"/>',
  move: '<path d="M3 9.500v5M6.500 6.500v11M17.500 6.500v11M21 9.500v5M6.500 12h11"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>' }[n]}</svg>`;
