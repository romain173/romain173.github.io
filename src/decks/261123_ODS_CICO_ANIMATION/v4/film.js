/* Film Visit Qatar — planches 1 à 8 du storyboard V7.
   Tout est une fonction du numéro d'image (24 images par seconde, clés sur des images entières) : dessine(f).
   Aucun flou d'animation, aucune déformation. Le glow des planches 6 et 7 est gardé. */
const FPS = 24, DEBUT = 24, FIN = 2688, FIN_BARRE = 2716, VOIX0 = 48;   /* V3 (2026-12-17) DEBUT : le film commence 1 s plus tard dans son animation (la voix arrive 1 s plus tôt) ; image affichée = image de l'animation - DEBUT ; la musique part toujours avec l'image affichée 0 */      // la voix d'origine (non retouchée) démarre à l'image 48, après le logo

/* ---------- Courbes de Romain (influence de sortie S %, d'arrivée A % -> cubic-bezier(S,0,1-A,1)) ---------- */
function cb(x1, y1, x2, y2) {
  return function (p) {
    if (p <= 0) return 0; if (p >= 1) return 1;
    let lo = 0, hi = 1, t = p;
    for (let i = 0; i < 26; i++) { t = (lo + hi) / 2; const x = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t; if (x < p) lo = t; else hi = t; }
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  };
}
const C = {
  lin: p => p,
  pop: cb(0, 0, .04, 1),          // pop d'un élément : départ sec, longue pose (0 / 96)
  ui: cb(.75, 0, .25, 1),         // interface : 75 / 75
  cam: cb(.5, 0, 0, 1),           // caméra : 50 / 100
  pose: cb(.17, .17, 0, 1),       // départ à pleine vitesse, arrivée à 100 %
  menu: cb(.16, .9, .22, 1),       // la courbe « menu-bounce » du vrai téléphone (apparition des rooms)
  in100: cb(1, 0, .83, .83),      // départ à 100 % d'amorti, sortie sans se poser
  sortie: cb(.98, 0, .03, 1),     // sortie d'un élément : 98 / 97
  texte: cb(.06, 0, 0, 1),      // texte qui monte : 100 % d'amorti à l'arrivée
  clic: cb(.6, 0, .4, 1),         // clic du curseur : 60 / 60
  derive: cb(.35, 0, .5, .8),      // long dézoom qui ne s'arrête jamais : il recule encore quand le zoom suivant part
  long: cb(.45, 0, .12, 1),       // long mouvement de caméra : départ doux, très longue pose
  jet: cb(.1, .5, .4, 1),         // lancé : part vite, ralentit jusqu'au sommet
  onde: cb(.42, 0, .58, 1),       // va-et-vient souple d'un rebond
  bascule: cb(.3, .3, .3, 1),     // bascule de la flèche : visible dès le départ, régulière, puis posée
  aspire: cb(.85, 0, .9, .75),    // aspiration : départ à 100 % (très doux), puis ça file ; la tuile tourne au même rythme qu'elle avance
  depart: cb(1, 0, .6, 1),        // départ à 100 % : part très doucement
  elan: cb(.6, 0, 1, 1),          // prend de l'élan et ne se pose pas (enchaîne sur le pop du téléphone)
  fondu: cb(.33, 0, .67, 1)       // fondu : 33 / 33
};
/* clés : [[image, valeur], [image, valeur, courbe], ...] ; la courbe est celle du trajet qui ARRIVE à la clé */
function cles(f, k) {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (f <= k[i][0]) { const a = k[i - 1], b = k[i]; const p = (f - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (b[2] || C.lin)(p); }
  }
  return k[k.length - 1][1];
}
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
/* Recalage sur la voix D'ORIGINE (1 min 30, sans silence ajouté) : les clés ci-dessous sont écrites dans l'ancien minutage (voix aérée),
   R() les ramène au nouveau. Débuts des planches : ancien -> nouveau. */
const RECAL = [[0, 0], [60, 42], [216, 174], [378, 316], [448, 380], [532, 416], [604, 448], [757, 547], [838, 628], [860, 650]];
function R(f) {
  for (let i = 1; i < RECAL.length; i++) if (f <= RECAL[i][0]) { const a = RECAL[i - 1], b = RECAL[i]; return Math.round(a[1] + (f - a[0]) * (b[1] - a[1]) / (b[0] - a[0])); }
  return f - 210;
}

/* ---------- Le sol : même grille que la planche 2 (outils/tuiles_iso.html) ---------- */
const W = 400, H = W * 820 / 378, GAPX = 150, GAP = 64, RAP = .83;
const PX = W + GAPX, PY = H + GAP;
const ORDRE = 'LOGO,social,sponsorship,adbanners,site,brandapp,promoted,qr,text,email,billboard,stadium,tradeshow,announcer,product,shelf,packaging,catalog'.split(',');
const LAY = [[0, 0], [-1, -.5], [0, -RAP], [1, -.5], [-1, .5], [0, RAP], [1, .5], [2, 0], [-1, -1.5], [1, -1.5], [-2, 0], [-2, 1], [-2, -1], [2, 1], [2, -1], [-1, 1.5], [0, -2], [1, 1.5]];
const NO = ORDRE.length;
(function doubles() { /* pourtour sans trou : les 7 prioritaires doublées sur les cases libres */
  const IMP = ['social', 'sponsorship', 'adbanners', 'site', 'brandapp', 'promoted', 'qr'], lib = [];
  for (let c = -5; c <= 5; c++) { const odd = Math.abs(c) % 2; for (let r = odd ? -4.5 : -4; r <= 4.5; r++) { if (!LAY.slice(0, NO).some(([a, b]) => a === c && Math.abs(b - r) < .6)) lib.push([c, r]); } }
  lib.sort((a, b) => (a[0] * a[0] * .6 + a[1] * a[1]) - (b[0] * b[0] * .6 + b[1] * b[1]));
  lib.forEach((p, j) => { ORDRE.push(IMP[(j * 3 + 1) % 7]); LAY.push(p); });
})();
const SOC = { x: LAY[1][0] * PX, y: LAY[1][1] * PY };   // centre de la tuile Social post
const plan = document.getElementById('plan');
const tuiles = [];
ORDRE.forEach((cle, i) => {
  const [c, r] = LAY[i], dup = i >= NO, X = c * PX, Y = r * PY;
  if (cle === 'LOGO') return;
  /* on ne garde que les doubles qui peuvent entrer dans le cadre (autour du centre ou autour de Social post) */
  if (dup && Math.min(Math.hypot(X, Y), Math.hypot(X - SOC.x, Y - SOC.y)) > 2450) return;
  const d = document.createElement('div'); d.className = 't';
  d.style.cssText = `width:${W}px;height:${H}px;left:${X - W / 2}px;top:${Y - H / 2}px;visibility:hidden`;
  const [svg, h] = T[cle];
  const soc = cle === 'social' && !dup;
  d.innerHTML = `<div class="g">${svg}<h3>${h}</h3></div><div class="ph"><img src="assets/photos/${soc ? '_entree' : cle}.jpg" alt=""></div><span class="blanc"></span>`;
  if (soc) {
    d.id = 'social';
    d.querySelector('.ph').insertAdjacentHTML('beforeend', `<div class="po h"><span class="av"><img src="assets/logo_visit_qatar_couleur.png" alt=""></span>visitqatar</div><div class="po b"><svg viewBox="0 0 24 24"><path d="M12 20.3s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10-7.5 10z"/></svg><svg viewBox="0 0 24 24"><path d="M20 11.6a7.9 7.9 0 0 1-11.6 7L4 20l1.4-4.2A7.9 7.9 0 1 1 20 11.6z"/></svg></div><div class="po pc"><div class="tx"><p><b>visitqatar</b><svg viewBox="0 0 24 24"><path fill="#0095f6" stroke="none" d="M12 1.5l2.6 2 3.2-.3 1.2 3 2.9 1.5-.7 3.2 1.6 2.8-2.3 2.3-.2 3.300-3.1.9L15 22.4l-3-1.400-3 1.400-1.900-2.700-3.100-.900-.200-3.300L1.500 13.200 3.100 10.400 2.400 7.200 5.300 5.700 6.500 2.700 9.700 3z"/><path d="M8.200 12.200l2.600 2.600 5-5.200" fill="none" stroke="#fff" stroke-width="2.200"/></svg>Welcome to Qatar</p><p class="ar" dir="rtl">مرحبا بكم في قطر</p><p class="ur">experiencevisitqatar.com</p></div></div>`);   /* (Romain, 2026-12-16) du texte et une adresse en bas, pour qu'on comprenne que c'est un post ; la phrase est celle de l'écran d'entrée du téléphone */
  }
  plan.appendChild(d);
  const dist = Math.hypot(c, r * 1.25);                       // distance au centre, en cases
  /* quand le logo disparaît, la colonne du milieu remonte pour boucher le trou */
  const monte = (c === 0 && r > 0) ? (i === 5 ? (1 - RAP) - r : -RAP) * PY : 0;
  tuiles.push({ el: d, cle, dup, soc, X, Y, monte, dist, phase: (i * 0.37) % 1, prio: !dup && i >= 1 && i <= 7,
    g: d.querySelector('.g'), ph: d.querySelector('.ph'), blanc: d.querySelector('.blanc'), memo: {} });
});
/* le logo, posé à plat sur le sol */
const logo = document.createElement('img'); logo.id = 'logo'; logo.src = 'assets/logo_visit_qatar_couleur.png'; logo.alt = 'Visit Qatar'; plan.appendChild(logo);
/* la lumière du téléphone (trois couches blanches, comme sur les planches 6 et 7), son ombre, le téléphone, le curseur */
const lueurs = [[-260, 200, 150, .9], [-70, 110, 55, 1], [-22, 60, 16, 1]].map(([inset, r, flou, o], n) => {
  const l = document.createElement('div'); l.className = 'lueur';
  l.style.cssText = `width:${394 - 2 * inset}px;height:${836 - 2 * inset}px;left:${SOC.x - 197 + inset}px;top:${SOC.y - 418 + inset}px;border-radius:${r}px;filter:blur(${flou}px);transform:translateZ(${24 + n}px);opacity:0`;
  l._o = o; plan.appendChild(l); return l;
});
const ombre = document.createElement('div'); ombre.id = 'ombre'; ombre.style.cssText = `transform:translate3d(${SOC.x}px,${SOC.y}px,1px);opacity:0`; plan.appendChild(ombre);
/* ALIGNEMENT EXACT de la photo d'entrée sur le fond de l'écran du téléphone (mesuré par corrélation, au demi-pixel) :
   dans le repère de l'écran (378 x 820), la photo fait 462,25 x 822 et son coin haut gauche est en (-51,75 ; -1,75). */
const PHOTO = { x: -51.75, y: -1.75, w: 462.25, h: 822 };
const tel = document.createElement('div'); tel.id = 'tel';
{ let h = ''; for (let z = 0; z <= 26; z += 6) h += `<b style="transform:translateZ(${z}px)"></b>`; tel.innerHTML = h + '<img src="assets/ecran_entree.png" alt="" style="transform:translateZ(27px)"><div id="telphoto" style="position:absolute;left:-8px;top:-8px;width:394px;height:836px;border-radius:44px;overflow:hidden;background:url(assets/photos/_entree.jpg) center/cover;transform:translateZ(27.5px)"><img src="assets/photos/_entree.jpg" alt="" style="inset:auto;left:' + (PHOTO.x + 8) + 'px;top:' + (PHOTO.y + 8) + 'px;width:' + PHOTO.w + 'px;height:' + PHOTO.h + 'px;border-radius:0;box-shadow:none;object-fit:fill"></div>'; }
const telphoto = tel.querySelector('#telphoto');
/* le glow DU téléphone quand les tuiles entrent dedans : un halo blanc autour de lui (à sa hauteur, il le suit en l'air) et un voile de lumière sur lui */
const telHalo = document.createElement('div'); telHalo.style.cssText = 'position:absolute;inset:-8px;border-radius:44px;background:#fff;transform:translateZ(-3px);opacity:0;box-shadow:0 0 26px 14px #fff,0 0 70px 40px #fff,0 0 170px 90px #ffffffe6,0 0 340px 170px #ffffffb3,0 0 620px 260px #ffffff66';
const telVoile = document.createElement('div'); telVoile.style.cssText = 'position:absolute;inset:-8px;border-radius:44px;background:radial-gradient(ellipse at 50% 50%,#ffffff59 0%,#ffffff8c 55%,#ffffff 100%);box-shadow:inset 0 0 46px 18px #fff;transform:translateZ(28.5px);opacity:0';
tel.prepend(telHalo); tel.append(telVoile);
plan.appendChild(tel);
const CUR_ANGLE = 50;   // la flèche penche vers la droite (sa pointe reste le point de clic)
const curseur = document.createElement('div'); curseur.id = 'curseur';
curseur.innerHTML = '<svg viewBox="0 0 24 24" fill="#fff" stroke="#054554" stroke-width="1.1" stroke-linejoin="round"><path d="M5 3l12.5 7.2-5.4 1.5 3.4 6-2.3 1.3-3.4-6L6 17z"/></svg>';
const CUR = { x: SOC.x - W / 2 + .96 * W, y: SOC.y - H / 2 + .37 * H };     // la pointe : bord droit de la tuile, en haut de la photo
curseur.style.left = CUR.x + 'px'; curseur.style.top = CUR.y + 'px'; plan.appendChild(curseur);

const el = id => document.getElementById(id);
const fond2 = el('fond2'), lumhaut = el('lumhaut'), mots = [...document.querySelectorAll('#mots span')];
const social = tuiles.find(t => t.soc);
const signes = [...social.el.querySelectorAll('.po')], poBas = [social.el.querySelector('.po.b'), social.el.querySelector('.po.pc')];
const socBoite = document.createElement('div'); socBoite.style.cssText = `position:absolute;left:${social.el.style.left};top:${social.el.style.top};width:${W}px;height:${H}px;transform-style:preserve-3d;pointer-events:none`;
const socOmbre = document.createElement('div'); socOmbre.style.cssText = `position:absolute;inset:0;opacity:0;box-shadow:${'14px 30px 46px -12px #05455433,4px 8px 12px -4px #0545541f'}`;
socBoite.appendChild(socOmbre); plan.insertBefore(socBoite, social.el);
const socImg = social.ph.querySelector(':scope > img'); social.ph.style.background = 'url(assets/photos/_entree.jpg) center/cover';
function pose(t, prop, v) { if (t.memo[prop] !== v) { t.memo[prop] = v; t.el.style[prop] = v; } }

/* ---------- Le minutage (images) ----------
   ANCIEN minutage (voix aérée), dans lequel les clés sont écrites : P1 0–60 · P2 60–216 · P3 216–378 · P4 378–448 · P5 448–532 · P6 532–604 · P7 604–757 · P8 757–838
   NOUVEAU (voix d'origine, après R()) : P1 0–42 · P2 42–174 · P3 174–316 · P4 316–380 · P5 380–416 · P6 416–448 (le téléphone surgit à 380 = 13,83 s de la voix, début de « a real conversation? ») · P7 448–547 · P8 547–628 */
/* le zoom sur Social post part sur « where do you send them? » (7,53 s de la voix = image 229) : clés 279 -> 331 dans l'ancien minutage */
/* RACCORD tuile -> téléphone : à l'image du raccord, la tuile (photo seule) a exactement la taille, la place et la hauteur du téléphone.
   tuile visible = 395 x 838,1 (rognée) ; téléphone = 394 x 836 x 1,015 x TS0 */
const TS0 = 395 / (394 * 1.015), ROGNE_Y = (H - 836 * 395 / 394) / 2, Z_RACCORD = 16 + 27.5 * 1.015 * TS0;
const K = {
  /* la caméra : UN SEUL long dézoom du logo (image 0) jusqu'à l'image 229, SANS ARRÊT : il recule encore quand part le zoom tranquille sur Social post 229 -> 287 */
  rx: [[0, 0], [279, 52, C.long], [741.545, 52], [814, 0, C.long]],
  rz: [[0, 0], [279, 28, C.long], [741.545, 28], [814, 0, C.long]],
  k: [[0, 1.2], [279, .74, C.derive], [344.915, 1.22, C.cam], [448, 1.22], [741.545, .74, C.derive], [814, 1.103, C.long]],
  cx: [[0, 960], [279, 965, C.derive], [344.915, 930, C.cam], [448, 930], [741.545, 965, C.derive], [814, 960, C.long]],
  cy: [[0, 540], [279, 530, C.derive], [344.915, 600, C.cam], [448, 600], [741.545, 530, C.derive], [814, 540, C.long]],
  vise: [[279, 0], [344.915, 1, C.cam]],                                   // 0 = centre de la grille, 1 = la tuile Social post
  /* le logo */
  logo: [[0, 1], [287, 1],   /* le logo est DÉJÀ LÀ à la première image, il n'arrive pas en fondu (Romain, 2026-12-15) */ [338, .3, C.fondu], [457.333, .3], [508.667, 0, C.fondu]],   // il se voile avec les tuiles pendant le zoom, puis disparaît quand elles reprennent leur pleine opacité
  /* les autres tuiles se voilent quand on vient sur Social post */
  voile: [[287, 1], [338, .3, C.fondu], [457.333, .3], [508.667, 1, C.fondu]],
  /* le curseur : il arrive très amorti, clique, repart */
  curIn: [[359.746, 1], [410.812, 0, C.cam], [428.312, 0], [485.333, 1, C.depart]],
  curO: [[359.746, 0], [367.732, 1, C.fondu], [466.667, 1], [485.333, 0, C.fondu]],
  curR: [[360.887, CUR_ANGLE], [410.812, 0, C.bascule]],   // dès que la flèche apparaît, penchée à droite, elle commence à basculer vers sa position finale et se pose à 346
  curS: [[410.812, 1], [418.469, 0.6, C.clic], [428.312, 1, C.clic]],
  /* clic (images du film) : le curseur appuie 350-357, la tuile DESCEND 352-360 et reste enfoncée pendant que la photo prend la place 358-373,
     elle REMONTE 371-380 et devient le téléphone à 380, qui monte, dépasse et se pose avec un petit rebond 380-401 */
  /* la tuile cliquée : petit rebond, puis l'en-tête sort par le haut et la photo prend toute la tuile */
  rebond: [[415.188, 1], [426.125, 0.88, C.clic], [448, 1, C.elan]],
  ouvre: [[343.775, 0], [359.746, 1, C.ui]],      // le post se transforme AVANT l'arrivée du curseur (images 286 -> 300)
  /* le téléphone surgit à la place de la tuile */
  telO: [[446.906, 0], [448, 1]],
  tuileO: [[446.906, 1], [448, 0]],
  telZ: [[448, 16], [485.333, 212, C.jet], [518, 126, C.onde], [545.5, 162, C.onde], [568, 146, C.onde], [586, 150, C.onde], [741.545, 150], [814, 40, C.long]],
  telS: [[448, TS0], [485.333, 1.07, C.jet], [518, 0.975, C.onde], [545.5, 1.012, C.onde], [568, 0.997, C.onde], [586, 1, C.onde]],
  socZ: [[426.125, 0], [448, 1, C.elan]],      // la tuile remonte jusqu'à la hauteur exacte de l'écran du téléphone
  signes: [[428.312, 1], [443.625, 0, C.fondu]],    // les petits signes du post s'effacent pendant la remontée
  telPhoto: [[448, 1], [455, 1], [480.667, 0, C.fondu]],  // la même photo, plein téléphone, à l'instant du raccord, puis l'écran apparaît
  /* le glow des planches 6 et 7 */
  telHalo: [[494.667, 0], [607.091, .55, C.fondu], [707.545, 1, C.fondu], [757, 1], [810, 0, C.fondu]],   /* (Romain, 2026-12-15) le halo s'en va TOUT AU LONG de la planche 8 (images 547 -> 600) : il est complètement parti à la fin, plus de coupure en passant à la planche 9 */ //   // halo autour du téléphone : monte avec les tuiles qui entrent, reste (plus doux) sur la planche 8
  telVoile: [[494.667, 0], [607.091, .25, C.fondu], [707.545, .5, C.fondu], [733.818, .5], [782, 0, C.fondu]],   // voile de lumière sur le téléphone, qui s'éteint quand il vient face à nous
  glow: [[494.667, 0], [607.091, .5, C.fondu], [715.273, 1, C.fondu]],
  lueurFin: [[757, 1], [810, 0, C.fondu]],   /* (Romain, 2026-12-16) les lueurs au sol s'en vont elles aussi tranquillement, tout au long de la planche 8, comme le halo : plus rien ne s'éteint d'un coup à la planche 9 */
  doubles: [[0, 1], [1, 1]],
  monte: [[494.667, 0], [568, 1, C.cam]],
  /* la planche 8 : fond retourné, lumière du haut */
  fond2: [[753.909, 0], [802, 1, C.fondu]]
};
Object.values(K).forEach(k => k.forEach((c, i) => { c[0] = R(c[0]); if (i && c[0] <= k[i - 1][0]) c[0] = k[i - 1][0] + 1; }));   // clés recalées, toujours sur des images entières
const MOTS = [764, 772, 788, 795].map(R);                                       // « One » « tap, » « they’re » « in. », calés sur la voix
const POP0 = R(70), POP_FIN = R(275), POP_DUREE = 16;                            // planche 2 : les tuiles sortent du sol UNE PAR UNE, au hasard, les 7 importantes d'abord, jusqu'au zoom de la planche 3
let popsPrets = false;
function ordreDesPops() {
  popsPrets = true;
  let g = 20261214; const hasard = () => (g = (g * 1664525 + 1013904223) >>> 0) / 4294967296;   // hasard fixe : le même à chaque lecture
  const melange = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* quelles tuiles sont dans le cadre de la planche 2 ? on les mesure avec la caméra de la planche 2 */
  plan.style.transform = 'translate(965px,530px) scale(.74) rotateX(52deg) rotateZ(28deg)';
  const c = document.getElementById('scene').getBoundingClientRect();
  tuiles.forEach(t => { const r = t.el.getBoundingClientRect(); t.vue = r.right > c.left && r.left < c.right && r.bottom > c.top && r.top < c.bottom; });
  /* cercles concentriques autour du logo, en alternant gauche et droite de l'écran pour remplir les deux côtés également */
  const cx = (c.left + c.right) / 2;
  tuiles.forEach(t => { const r = t.el.getBoundingClientRect(); t.gauche = (r.left + r.right) / 2 < cx; });
  const alterne = liste => {
    const g = liste.filter(t => t.gauche).sort((a, b) => a.dist - b.dist), d = liste.filter(t => !t.gauche).sort((a, b) => a.dist - b.dist), out = [];
    while (g.length || d.length) { if (g.length) out.push(g.shift()); if (d.length) out.push(d.shift()); }
    return out;
  };
  const vues = alterne(tuiles.filter(t => t.prio)).concat(alterne(tuiles.filter(t => !t.prio && t.vue)));
  const pas = (POP_FIN - POP0) / Math.max(1, vues.length - 1);
  vues.forEach((t, i) => { t.debut = Math.round(POP0 + i * pas); });
  tuiles.filter(t => !t.prio && !t.vue).forEach(t => { t.debut = Math.round(POP0 + 40 + hasard() * (POP_FIN - POP0 - 40)); });   // hors cadre : n'importe quand
  window.POPS = { vues: vues.length, pas, total: tuiles.length };
}
const ASP_A = 402, ASP_B = 488, ASP_DUREE = 48, TEL0 = R(448);   // images du film : première et dernière tuile aspirée, durée du trajet de chacune
{ const l = tuiles.filter(t => !t.soc).sort((a, b) => Math.hypot(a.X - SOC.x, a.Y - SOC.y) - Math.hypot(b.X - SOC.x, b.Y - SOC.y)); l.forEach((t, i) => { t.asp0 = Math.round(ASP_A + i * (ASP_B - ASP_A) / (l.length - 1)); }); }                                             // les tuiles convergent vers le téléphone

const PENCHE = (() => { const v = new URLSearchParams(location.search).get('penche'); return v === null ? 40 : +v; })();   // ESSAI (Romain, 2026-12-14) : angle maximal, en degrés ; ?penche=0 pour l'enlever
const TEST_RACCORD = new URLSearchParams(location.search).get('raccord') === 'tuile';
const OMBRE_TUILE = '14px 30px 46px -12px #05455433,4px 8px 12px -4px #0545541f';   // l'ombre portée des tuiles (celle du CSS) : on la garde sous le halo blanc, jusqu'au bout
function dessine(f) {
  if (!popsPrets) ordreDesPops();
  const rx = cles(f, K.rx), rz = cles(f, K.rz), k = cles(f, K.k), cx = cles(f, K.cx), cy = cles(f, K.cy), vise = cles(f, K.vise);
  plan.style.transform = `translate(${cx}px,${cy}px) scale(${k}) rotateX(${rx}deg) rotateZ(${rz}deg) translate(${-SOC.x * vise}px,${-SOC.y * vise}px)`;
  logo.style.opacity = cles(f, K.logo);
  const voile = cles(f, K.voile), glow = cles(f, K.glow), oDoubles = cles(f, K.doubles), monte = cles(f, K.monte);
  const telLa = f >= TEL0;
  tuiles.forEach(t => {
    const debut = t.debut;
    if (f < debut) { pose(t, 'visibility', 'hidden'); return; }
    const p = C.pop(borne((f - debut) / POP_DUREE, 0, 1));
    let s = p, z = 16 * p + 5 * Math.sin(2 * Math.PI * (f / 110 + t.phase)) * p;       // elles flottent un peu au-dessus du sol
    let o = borne((f - debut) / 4, 0, 1);
    let X = t.X, Y = t.Y + t.monte * monte;
    if (!t.soc) o *= voile;
    const asp = t.soc ? 0 : C.aspire(borne((f - t.asp0) / ASP_DUREE, 0, 1));   // chaque tuile est aspirée à son tour vers le téléphone, les plus proches d'abord
    let penche = 0;
    if (asp > 0) {
      if (PENCHE) { const dx = SOC.x - X, dy = SOC.y - Y; const haut = t.Y < SOC.y - H * .3 && Math.abs(dx) < Math.abs(dy) * .5;   /* seulement les tuiles vraiment AU-DESSUS (dans l'axe du téléphone) ; celles des côtés penchent toutes la tête, pour ne pas « se battre » */   /* tuile AU-DESSUS du téléphone : c'est son BAS qui est attiré ; à sa hauteur ou en dessous : sa tête */
        penche = borne((haut ? Math.atan2(-dx, dy) : Math.atan2(dx, -dy)) * 180 / Math.PI, -PENCHE, PENCHE) * asp; }   // ESSAI : la tuile penche la tête vers le téléphone en partant
      X = SOC.x + (X - SOC.x) * (1 - asp); Y = SOC.y + (Y - SOC.y) * (1 - asp);
      s *= 1 - .8 * asp; if (asp > .7) o *= (1 - asp) / .3;
      z = z * (1 - asp) + 110 * asp;                                          // elle monte vers le téléphone, qui reste en l'air
    }
    if (t.soc) { s *= cles(f, K.rebond); o *= cles(f, K.tuileO); if (TEST_RACCORD) o = 1; const m = cles(f, K.socZ); z = z * (1 - m) * s + Z_RACCORD * m; }
    if (o <= 0.001) { pose(t, 'visibility', 'hidden'); return; }
    pose(t, 'visibility', 'visible');
    pose(t, 'opacity', o.toFixed(3));
    pose(t, 'transform', `translate3d(${(X - t.X).toFixed(2)}px,${(Y - t.Y).toFixed(2)}px,${z.toFixed(2)}px) rotate(${penche.toFixed(2)}deg) scale(${s.toFixed(4)})`);
    if (glow > 0 && !t.soc) {                                              // halo blanc ; plus une tuile est près du téléphone, plus elle blanchit
      const pr = borne(1 - (Math.hypot(X - SOC.x, (Y - SOC.y) * .62) - W * .35) / (W * 2.1), 0, 1);
      pose(t, 'boxShadow', `0 0 ${(26 + 50 * pr).toFixed(0)}px ${(6 + 16 * pr).toFixed(0)}px rgba(255,255,255,${((.55 + .45 * pr) * glow).toFixed(3)}),0 0 ${(90 + 120 * pr).toFixed(0)}px ${(20 + 40 * pr).toFixed(0)}px rgba(255,255,255,${((.3 + .5 * pr) * glow).toFixed(3)}),${OMBRE_TUILE}`);
      const b = t.dup ? 0 : (.6 * pr * pr * glow); if (t.memo.b !== b) { t.memo.b = b; t.blanc.style.opacity = b.toFixed(3); }
    } else { pose(t, 'boxShadow', ''); if (t.memo.b) { t.memo.b = 0; t.blanc.style.opacity = 0; } }
  });
  /* la tuile Social post s'ouvre : l'en-tête sort par le haut, la photo prend toute la place */
  const ouv = cles(f, K.ouvre);
  social.g.style.transform = `translateY(${-340 * ouv}px)`;
  social.ph.style.left = social.ph.style.right = (22 * (1 - ouv)) + 'px';
  social.ph.style.top = (330 * (1 - ouv) + (ROGNE_Y - 2.5) * ouv) + 'px';
  social.ph.style.bottom = (22 * (1 - ouv) + (ROGNE_Y - 2.5) * ouv) + 'px';
  { /* la photo dans la tuile : cadrée « cover » au départ, puis EXACTEMENT comme dans le téléphone quand elle prend toute la tuile */
    const bw = 395 - 44 * (1 - ouv), bh = (H - 5) - (330 * (1 - ouv) + (ROGNE_Y - 2.5) * ouv) - (22 * (1 - ouv) + (ROGNE_Y - 2.5) * ouv);
    const k0 = Math.max(bw / 1080, bh / 1920), w0 = 1080 * k0, h0 = 1920 * k0, x0 = (bw - w0) / 2, y0 = (bh - h0) / 2;
    const F = 395 / 394, w1 = PHOTO.w * F, h1 = PHOTO.h * F, x1 = (PHOTO.x + 8) * F, y1 = (PHOTO.y + 8) * F, m = ouv;
    socImg.style.cssText = `inset:auto;object-fit:fill;left:${(x0 + (x1 - x0) * m).toFixed(2)}px;top:${(y0 + (y1 - y0) * m).toFixed(2)}px;width:${(w0 + (w1 - w0) * m).toFixed(2)}px;height:${(h0 + (h1 - h0) * m).toFixed(2)}px`;
  }
  /* (Romain, 2026-12-16) quand la photo prend toute la tuile, le cœur, la bulle et le cartouche NE BOUGENT PAS : on annule le déplacement du bord de la photo */
  { const dy = (ROGNE_Y - 2.5 - 22) * ouv; poBas[0].style.transform = `translate(${(22 * ouv).toFixed(2)}px,${dy.toFixed(2)}px)`; poBas[1].style.transform = `translateY(${dy.toFixed(2)}px)`; }
  social.ph.style.borderRadius = (28 + 16.1 * ouv) + 'px';
  /* l'ombre portée de la tuile Social post : le rognage coupe la sienne, donc une ombre à part la remplace, la suit (clic, descente, remontée) et s'en va quand le téléphone arrive */
  socOmbre.style.transform = social.el.style.transform + ' translateZ(-0.5px)';
  socOmbre.style.inset = `${(ROGNE_Y * ouv).toFixed(2)}px ${(2.5 * ouv).toFixed(2)}px`;
  socOmbre.style.borderRadius = (46 - 1.9 * ouv).toFixed(1) + 'px';
  socOmbre.style.opacity = ouv > 0 ? cles(f, K.tuileO) : 0;
  social.el.style.clipPath = ouv > 0 ? `inset(${(ROGNE_Y * ouv).toFixed(2)}px ${(2.5 * ouv).toFixed(2)}px round ${(46 - 1.9 * ouv).toFixed(1)}px)` : '';
  const sg = cles(f, K.signes); signes.forEach(e => { e.style.opacity = sg; });
  telphoto.style.opacity = cles(f, K.telPhoto);
  /* le curseur, à plat sur la tuile */
  const ci = cles(f, K.curIn), co = cles(f, K.curO);
  curseur.style.opacity = co; curseur.style.visibility = co > 0 ? 'visible' : 'hidden';
  curseur.style.transform = `translate3d(${750 * ci}px,${357 * ci}px,24px) rotate(${cles(f, K.curR)}deg) scale(${cles(f, K.curS)})`;
  /* le téléphone */
  const tz = cles(f, K.telZ);
  tel.style.visibility = telLa ? 'visible' : 'hidden';
  tel.style.opacity = cles(f, K.telO);
  tel.style.transform = `translate3d(${SOC.x}px,${SOC.y}px,${tz}px) scale(${1.015 * cles(f, K.telS)})`;
  ombre.style.opacity = telLa ? .3 * (1 - glow * cles(f, K.lueurFin)) * cles(f, K.telO) * (1 - cles(f, K.fond2)) : 0;
  telHalo.style.opacity = cles(f, K.telHalo).toFixed(3); telVoile.style.opacity = 0;   /* le téléphone ne blanchit JAMAIS : il glow autour, pas dedans (Romain, 2026-12-14) */
  const lf = cles(f, K.lueurFin); lueurs.forEach(l => { l.style.opacity = (glow * lf * l._o).toFixed(3); l.style.visibility = glow > 0 ? 'visible' : 'hidden'; });
  if (TEST_RACCORD) { tel.style.visibility = 'hidden'; social.el.style.visibility = 'visible'; social.el.style.opacity = 1; }   // contrôle du match cut : ?raccord=tuile montre la tuile à la place du téléphone
  /* la planche 8 */
  fond2.style.opacity = 0; lumhaut.style.opacity = 0;   // UN SEUL FOND du début à la fin (Romain, 2026-12-14) : plus de fond retourné ni de lumière du haut sur la planche 8
  mots.forEach((m, i) => {
    const d = MOTS[i]; m.style.clipPath = '';
    m.style.opacity = C.fondu(borne((f - d) / 5, 0, 1));
    m.style.transform = `translateY(${cles(f - d, [[0, 100], [15, 0, C.texte]])}px)`;   // tout petit rebond très discret
  });
  if (window.SUITE) window.SUITE(f);   // planches 9 à 17 (film9.js)
}

/* ---------- Lecture : la voix donne le temps, l'image suit à 24 images par seconde ---------- */
const q = new URLSearchParams(location.search);
const voix = el('voix'), barre = el('temps'), bouton = el('jouer'), compteur = el('compteur'), etiquette = el('planche'), scene = el('scene');
const PLANCHES = [[0, 'P1 logo'], [60, 'P2 les tuiles'], [216, 'P3 zoom sur Social post'], [378, 'P4 le clic'], [448, 'P5 le téléphone surgit'], [532, 'P6 dézoom'], [604, 'P7 les tuiles vers le téléphone'], [757, 'P8 One tap']].map(([f, n]) => [Math.max(0, R(f) - DEBUT), n]).concat([[576, 'P9 No app'], [773, 'P10 la carte'], [837, 'P11 AI Host'], [1200, 'P12 les rooms'], [1392, 'P13 les sujets'], [1429, 'P14 la conversation'], [1947, 'P15 l’action'], [2010, 'P16 conversations'], [2108, 'P17 intelligence'], [2174, 'P18 dashboard'], [2504, 'P21 l’éventail'], [2619, 'P23 logo du client']]);   /* repères en images AFFICHÉES (début du film décalé de DEBUT) */
/* repères des planches sous le curseur de temps : un trait et un numéro par planche, cliquable */
const reperes = el('reperes');
PLANCHES.forEach(([f, nom]) => { const x = (f / FIN_BARRE * 100) + '%'; const i = document.createElement('i'); i.style.left = x; const b = document.createElement('b'); b.style.left = x; b.textContent = nom.split(' ')[0]; b.title = nom + ' — image ' + f; b.onclick = () => { arrete(); va(f); }; b._f = f; reperes.append(i, b); });
let image = 0, joue = false, t0 = 0, sansSon = q.get('muet') === '1';
function va(f) {
  image = borne(Math.round(f), 0, FIN_BARRE); dessine(image + DEBUT); barre.value = image;
  { const d = n => String(n).padStart(2, '0'), sec = Math.floor(image / FPS); compteur.textContent = `${d(Math.floor(sec / 3600))}:${d(Math.floor(sec / 60) % 60)}:${d(sec % 60)}:${d(image % FPS)} · image ${image}`; }   /* (Romain, 2026-12-18) timecode comme Premiere Pro : heures:minutes:secondes:images (24 i/s) */
  const ici = PLANCHES.filter(p => p[0] <= image).pop(); etiquette.textContent = ici[1];
  reperes.querySelectorAll('b').forEach(b => b.classList.toggle('ici', b._f === ici[0]));
}
/* MODE CLIENT (?client=1) : la page en ligne. Barre réduite : un bouton lecture et le curseur de temps, sans repères ni numéros d'image. */
const CLIENT = q.get('client') === '1';
const PETIT = q.get('zoom') === '1';   // version allégée (zoom + dashboards fixes) : COUPÉE par défaut, Romain l'a trouvée pire sur son téléphone (2026-12-15) ; ?zoom=1 pour l'essayer
 if (CLIENT) { document.body.classList.add('client'); bouton.textContent = 'Play'; }
let sonParti = false;
/* LA MUSIQUE (Romain, 2026-12-15) : « ambient chill downtempo », jouée telle quelle depuis le début ; sa note finale tombe à 2 min 04, comme la fin du film. Volume réglable par l'adresse : ?musique=0.2 (0 = sans musique). */
/* Le niveau de la musique (5 %) est maintenant DANS le fichier (assets/son/musique_niveau_005.mp3) : un iPhone ne laisse pas une page régler le volume d'un son. ?musique=0 = sans musique ; ?musique=0.5 = encore deux fois moins fort (ordinateur seulement). */
const musique = el('musique'), VOL_MUSIQUE = q.has('musique') ? Math.min(1, +q.get('musique')) : 1;
/* (2026-12-16) En LOCAL, le petit serveur Python ne sait pas servir un morceau de fichier : le navigateur ne peut alors pas se placer dans un son
   (il repart à zéro à chaque recalage, donc on n'entend rien). On charge donc les deux sons en entier en mémoire. En ligne, rien ne change. */
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) [voix, musique].forEach(a => { const src = a.getAttribute('src');
  fetch(src).then(r => r.blob()).then(b => { const p = !a.paused, t = a.currentTime; a.src = URL.createObjectURL(b); a.load(); if (p) { try { a.currentTime = t; } catch (e) { } a.play().catch(() => { }); } }).catch(() => { }); });
const cale = (a, s) => { try { a.currentTime = Math.max(0, s); } catch (e) { } };
const suit = (a, s) => { if (a.paused || a.readyState < 3) return; const m = performance.now(); if (Math.abs(a.currentTime - s) > .3 && m - (a._cal || 0) > 1500) { a._cal = m; cale(a, s); } };
function tic() {
  if (!joue) return;
  /* (2026-12-15, lecture sur téléphone) l'HORLOGE DE LA PAGE donne le temps ; la voix et la musique la suivent et sont recalées si elles s'écartent.
     Avant, la voix donnait le temps : sur téléphone, si elle ne démarrait pas ou chargeait lentement, l'image restait figée. */
  const t = (performance.now() - t0) / 1000;
  if (!sansSon) { const tv = t - (VOIX0 - DEBUT) / FPS;
    if (tv >= 0) { if (!sonParti) { sonParti = true; cale(voix, tv); voix.play().catch(() => { }); } else suit(voix, tv); }
    if (VOL_MUSIQUE > 0) suit(musique, t); }
  const f = Math.floor(t * FPS + 1e-3);
  if (f >= FIN_BARRE) { arrete(); va(FIN_BARRE); return; }
  if (f !== image) va(f);
  requestAnimationFrame(tic);
}
function lance() {
  if (image >= FIN_BARRE - 1) va(0);
  joue = true; sonParti = false; bouton.textContent = 'Pause'; document.body.classList.add('joue');
  t0 = performance.now() - image / FPS * 1000; requestAnimationFrame(tic);
  /* les deux sons sont lancés ICI, dans le geste de l'utilisateur : un téléphone refuse tout son lancé plus tard par le programme */
  if (!sansSon) { const tv = (image + DEBUT - VOIX0) / FPS;
    if (tv >= 0) { sonParti = true; cale(voix, tv); voix.play().catch(() => { }); }
    else { voix.muted = true; voix.play().then(() => { if (!sonParti) voix.pause(); voix.muted = coupe; }).catch(() => { voix.muted = coupe; }); }   // avant le début de la voix : on la « déverrouille » en silence
    if (VOL_MUSIQUE > 0) { try { musique.volume = VOL_MUSIQUE * vol; } catch (e) { } cale(musique, image / FPS); musique.play().catch(() => { }); } }   // la musique part avec l'image 0 du film et finit avec lui
}
function arrete() { joue = false; bouton.textContent = CLIENT ? 'Play' : 'Lecture'; document.body.classList.remove('joue'); voix.pause(); musique.pause(); }
bouton.onclick = () => joue ? arrete() : lance();
barre.oninput = () => { arrete(); va(+barre.value); };
addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); joue ? arrete() : lance(); }
  if (e.code === 'ArrowRight') { arrete(); va(image + (e.shiftKey ? 24 : 1)); }
  if (e.code === 'ArrowLeft') { arrete(); va(image - (e.shiftKey ? 24 : 1)); }
});
function cadre() {
  if (q.get('propre') === '1') { document.body.classList.add('propre'); scene.style.transform = ''; return; }
  const h = innerHeight - (CLIENT ? 52 : 112), s = Math.min(innerWidth / 1920, h / 1080);
  /* SUR TÉLÉPHONE (2026-12-15) : le film est calculé directement à sa petite taille (propriété zoom) au lieu d'être calculé en 1920 x 1080 puis rétréci.
     Rétréci, un iPhone garde chaque tuile et chaque halo en mémoire à la grande taille x 3 : à l'arrivée du téléphone et des halos la mémoire graphique sature et la page plante. */
  if (PETIT) { scene.style.zoom = s; scene.style.transform = `translate(${(innerWidth - 1920 * s) / 2 / s}px,0px)`; return; }
  scene.style.zoom = '';
  scene.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px,${CLIENT && !(document.fullscreenElement || document.webkitFullscreenElement) ? 0 : (h - 1080 * s) / 2}px) scale(${s})`;   // en mode client l'image est calée en haut : aucun bord sombre autour
}
addEventListener('resize', cadre); cadre();
/* bouton son (2026-12-15) : coupe ou remet la voix et la musique ; le film continue */
let coupe = false, vol = 1;
const son = () => { voix.muted = coupe; musique.muted = coupe; try { voix.volume = vol; musique.volume = VOL_MUSIQUE * vol; } catch (e) { } el('son').classList.toggle('coupe', coupe || vol === 0); };
el('son').onclick = () => { coupe = !coupe; if (!coupe && vol === 0) { vol = 1; el('volume').value = 100; } son(); };
/* barre de volume (2026-12-15) : règle la voix et la musique ensemble ; à zéro le haut-parleur est barré. Un iPhone ne laisse pas une page régler le volume : la barre y est cachée (écran étroit), on y règle le son avec les boutons du téléphone. */
el('volume').oninput = () => { vol = el('volume').value / 100; coupe = false; son(); };
if (sansSon) { el('son').style.display = 'none'; el('volume').style.display = 'none'; }
/* bouton plein écran (2026-12-15) : toute la page du film passe en plein écran ; un 2e clic en sort */
const pleinEcran = () => document.fullscreenElement || document.webkitFullscreenElement;
el('plein').onclick = () => { const d = document.documentElement;
  if (pleinEcran()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  else { const f = d.requestFullscreen || d.webkitRequestFullscreen; if (f) { const r = f.call(d); if (r && r.catch) r.catch(() => { }); } } };
['fullscreenchange', 'webkitfullscreenchange'].forEach(e => document.addEventListener(e, cadre));
va(q.has('t') ? +q.get('t') : 0);
window.FILM = { petit: PETIT, C, cles, fond2, lumhaut, mots, va, dessine, K, tuiles, lance, arrete, get image() { return image; } };
document.title = 'PRET ' + document.title;
