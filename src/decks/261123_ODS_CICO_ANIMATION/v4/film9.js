/* Film Visit Qatar — SUITE : planches 9 à 17 du storyboard V7 (images 600 à 1686).
   Le téléphone glisse d'un côté à l'autre ; en passant il EFFACE le texte ; les éléments sortent du téléphone
   seulement quand il est en place ; puis le tunnel de conversations (planches 16 et 17).
   Calé sur la voix d'origine : image = 48 + secondes x 24. Tout est fonction du numéro d'image : SUITE(f). */
(function () {
  const C = FILM.C, cles = FILM.cles, borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const scene = document.getElementById('scene'), $ = id => document.getElementById(id);
  /* RESPIRATION (Romain, 2026-12-14) : planche 10 allongée de 1,5 s. L'image reste posée (carte + texte) pendant AIR_N images à partir de AIR_A ; la voix a le même silence ajouté (assets/son/voix_air_P10_plus_1s5.mp3). Tous les temps ci-dessous sont écrits SANS cette pause. */
  /* RESPIRATIONS : [image où l'image se pose (temps sans pause), nombre d'images]. P10 +1,5 s ; P12 +1 s ; P13 +3 s (même durée que la P12). La voix a les mêmes silences : assets/son/voix_air_v3_P10_P12_P13.mp3 (34,70 s, 48,22 s, 52,41 s). */
  /* LE TEMPS : [A, B, N] = le passage de A à B (temps sans pause) dure N images de plus. A = B : l'image se pose N images. A < B : ce passage est ralenti.
     P10 +1,5 s ; P12 +2 s ; P13 +3 s ; P14 +2 s (le défilement dans le sujet est ralenti) ; P15 +4 s. La voix a les mêmes silences (assets/son/voix_air_v6.mp3). */
  /* (Romain, 2026-12-16) l'AI HOST PARLE : après « Then the AI Host speaks first. » l'image se pose 213 images (8,875 s) pendant que la voix de l'AI Host (Janet) dit la phrase d'accueil, qui s'écrit en même temps dans le téléphone ; puis mini pause de 14 images entre les planches 11 et 12 */
  const AIR = [[820, 861, -20], [940, 940, 175], [1049, 1049, 14],  [1220, 1220, 6], [1241, 1354, -100], [1384, 1440, 404], [1440, 1440, 12], [1475, 1495, -15], [1513, 1513, 30], [1619, 1619, 6], [1804, 1945, -139], [1945, 1945, 204], [2043, 2043, 18], [2096, 2096, 48]];
  const interne = F => { let d = 0; for (const [A, B, N] of AIR) { const fa = A + d, dur = B - A + N; if (F <= fa) return F - d; if (F < fa + dur) return B > A ? A + (F - fa) * (B - A) / dur : A; d += N; } return F - d; };
  const externe = t => { let d = 0; for (const [A, B, N] of AIR) { if (t <= A) break; if (t >= B) d += N; else return A + d + (t - A) * (B - A + N) / (B - A); } return t + d; };
  const S0 = 600;                       // à cette image, le téléphone de la suite remplace celui de la planche 8 (même place, même taille)
  const DEMI = 215;                     // demi-largeur du téléphone à l'écran : son bord qui efface le texte

  /* ---------- Le téléphone en volume (le même que outils/tel3d.html du storyboard) ---------- */
  const boite = $('boite'), tel = $('t2'), ombre = tel.querySelector('.s'), face = tel.querySelector('.f');
  { let h = ''; for (let z = 3; z <= 30; z += 3) h += `<div class="c" style="transform:translateZ(${-z}px);background:rgb(${58 - z},${58 - z},${66 - z})"></div>`; ombre.insertAdjacentHTML('afterend', h); }
  /* le halo blanc de la planche 8 continue autour de ce téléphone et s'en va doucement, jusqu'à l'arrivée de « No app » (pas d'extinction d'un coup) */
  const halo2 = document.createElement('div'); halo2.style.cssText = 'position:absolute;inset:-8px;border-radius:44px;background:#fff;transform:translateZ(-34px);opacity:0;box-shadow:0 0 26px 14px #fff,0 0 70px 40px #fff,0 0 170px 90px #ffffffe6,0 0 340px 170px #ffffffb3,0 0 620px 260px #ffffff66'; tel.insertBefore(halo2, tel.firstChild);
  const ECRANS = [['entree', 'assets/ecran_entree.png', 0], ['accueil', 'assets/ecrans/accueil_nu.jpg', 882], ['menu', 'assets/ecrans/menu_nu.jpg', 1068],
    ['room', 'assets/ecrans/room_nu.jpg', 1237], ['topic', 'assets/ecrans/topic_nu.jpg', 1372], ['fiche', 'assets/ecrans/fiche_nu.jpg', 1453]];
  ECRANS.forEach(e => { const i = document.createElement('img'); i.src = e[1]; i.alt = ''; face.appendChild(i); e.push(i); });

  /* DANS l'écran (Romain, 2026-12-14) : la phrase d'accueil qui S'ÉCRIT mot après mot (planche 11 : « the AI Host speaks first »), et la LIGNE DE VOIX
     qui ondule à partir de là, avec de petites pauses (3,2 s de voix, 1 s de pause), comme dans le vrai téléphone. Les écrans sont capturés sans phrase ni ligne. */
  const PHRASES = ['Welcome to the experience.', 'As you explore, you can tap through the visuals and talk with me about anything you see.'];   /* V3 (2026-12-17) : texte d'accueil GÉNÉRIQUE, le même pour tous les clients */
  /* planche 14 : on DÉFILE dans le sujet (Romain, 2026-12-14) : quatre cartes du vrai téléphone l'une sous l'autre, les boutons de l'interface restent fixes par-dessus */
  const FEEDS = [0, 11, 2, 3, 4, 5, 6, 7, 8, 9, 12],   /* V3 (2026-12-17) : la carte « Your way, out of six. » (tableau à points orange) est remplacée par la seule photo du sujet pas encore montrée (carte 11, le couple sous les jets d'eau) */ NFEED = FEEDS.length - 1;   /* (client, 2026-12-16) trois défilements pendant la phrase, puis un VRAI ÉCHANGE (question, réponse, changement de langue), puis la carte finale */   /* (Romain, 2026-12-15, 13e série) six défilements jusqu'à « Your one proper adventure. », on y reste jusqu'à ce que la voix ait dit « ready », puis la carte finale */   /* de « The day after the dunes. » on passe DIRECTEMENT à la carte finale (Romain, 2026-12-15) */ //   /* on défile jusqu'à la DERNIÈRE carte du sujet, celle de l'action (Romain, 2026-12-15) */
  const feed = document.createElement('div'); feed.className = 'feed'; feed.innerHTML = '<div>' + FEEDS.map(i => `<img src="assets/ecrans/feed_${i}.jpg" alt="">`).join('') + '</div><img class="chrome" src="assets/ecrans/feed_chrome.png" alt=""><i class="pt0"></i><i class="ptA"></i>'; face.appendChild(feed); face.appendChild(ECRANS[5][3]);   /* la fiche grise passe AU-DESSUS des cartes : elle arrive en fondu sur la dernière carte, sans laisser voir l'écran du dessous */
  const ptA = feed.querySelector('.ptA'), pt0 = feed.querySelector('.pt0');   // le point vert de la progression DESCEND d'un cran à chaque défilement
  const feedPiste = feed.firstChild, KFEED = [].concat([20, 66, 113, 159, 206, 252, 299, 345, 392, 438].map((r, i) => [[r, i], [r + 17, i + 1, C.cam]]).flat()).map(([r, v, c]) => [1384 + r * 56 / 460, v, c]);   /* (Romain, 2026-12-16) temps en images réelles depuis le début du passage (460 en tout) : trois défilements pendant la phrase de Mike, puis ON CONTINUE DE DÉFILER les cartes pas encore vues pendant l'échange (168 -> 434, six cartes), puis la carte finale quand la discussion est terminée */
  /* L'ÉCHANGE (client, 2026-12-16) : quatre temps dans le téléphone, dits à voix haute et écrits en même temps. [qui, texte, [[début, fin dans l'enregistrement (s), nombre de mots]…]]. Par client : changer la question et la langue. */
  const ECH_R = 168, ECH_DUR = 11.08, ECHANGE = [
    ['Visitor', 'What would you recommend for me?', [[0.12, 1.52, 6]]],
    ['AI Host', 'Tell me what matters to you. I’ll take it from there.', [[2.06, 3.32, 6], [3.71, 4.65, 5]]],
    ['Visitor', 'OK, great. But can we continue in Italian?', [[4.93, 7.93, 8]]],
    ['AI Host', 'Certo. Dimmi cosa conta di più per te.', [[8.32, 8.90, 1], [9.26, 10.89, 7]]]];
  const ech = document.createElement('div'); ech.className = 'ech';   /* (Romain, 2026-12-16) PAS de texte à l'écran pour l'échange : on l'entend seulement ; le voile et les répliques ne sont plus posés dans le téléphone */
  const echBlocs = ECHANGE.map(([qui, txt, segs]) => { const d = document.createElement('div'); d.className = 'bl' + (qui === 'Visitor' ? ' v' : ''); d.innerHTML = `<small>${qui}</small><p></p>`; ech.appendChild(d);
    const mots = txt.split(' '), p = d.lastChild, sp = []; let k = 0;
    segs.forEach(([a, b, n]) => { const ms = mots.slice(k, k + n), tot = ms.join('').length; let c = 0; ms.forEach(m => { const e = document.createElement('span'); e.textContent = m + ' '; p.appendChild(e); sp.push([e, a + (b - a) * c / tot]); c += m.length; }); k += n; });
    return { d, t0: segs[0][0], sp }; });
  const ECH_SEGS = [].concat(...ECHANGE.map(e => e[2]));
  const echF = () => externe(1384) + ECH_R;   // image du film où l'échange commence
  const dit = document.createElement('p'); dit.className = 'dit'; face.appendChild(dit);
  /* les CLICS dans l'écran : le pointeur arrive, appuie, la zone s'éclaire. [image du clic, x, y du point cliqué, zone éclairée : x, y, largeur, hauteur] (repère de l'écran 378 x 820) */
  const CLICS = [[1221, 26, 190, 326, 82, 20],       // fin de la planche 12 : la première room, « Your Way », est touchée (1 s après le retour des rooms)
                 [1356, 151, 185, 219, 40, 999],     // planche 13 : le premier sujet, « What would we love here? »
                 [1441, 26, 359, 315, 80, 25, 1],   /* V3 (2026-12-17) : « Plan my Qatar trip » est touché sur la dernière carte, la fiche grise s'affiche dans le téléphone (elle reste derrière pendant la planche 15) ; PLUS de 2e clic sur « Plan my trip » : la carte sort toute seule */       // fin de la planche 14 : « Plan my Qatar trip », sur la dernière carte ; la fiche grise s'affiche, puis le téléphone va à gauche
                 [1e6, 34, 636, 152, 40, 999, 1]].map(c => {   // planche 15 : le bouton « Plan my trip »
    const z = document.createElement('div'); z.className = 'eclat'; z.style.cssText = `left:${9 + c[1]}px;top:${9 + c[2]}px;width:${c[3]}px;height:${c[4]}px;border-radius:${c[5]}px`;
    return { t: c[0], z, fixe: c[6] }; });   /* fixe : un bouton DANS l'écran, la surbrillance garde exactement sa taille */
  const poseEclats = () => CLICS.forEach(c => tel.appendChild(c.z));   // ajoutés APRÈS les cartes : la surbrillance passe devant elles

  /* la phrase d'accueil s'écrit EN MÊME TEMPS que la voix de l'AI Host : [début, fin de chaque phrase dans le fichier de Janet (s), nombre de mots] ; les mots d'une phrase sont répartis selon leur longueur */
  const HOST_DEBUT = 0.4, HOST = [[0.02, 1.55, 4], [2.06, 3.03, 3], [3.20, 4.65, 6], [4.93, 6.89, 8]], ditMots = [];
  { const mots = PHRASES.join(' ').split(' '); let k = 0;
    HOST.forEach(([a, b, n]) => { const ms = mots.slice(k, k + n), tot = ms.join('').length; let c = 0;
      ms.forEach(m => { const sp = document.createElement('span'); sp.textContent = m + ' '; dit.appendChild(sp); ditMots.push([sp, a + (b - a) * c / tot]); c += m.length; }); k += n; }); }
  const hostF = () => externe(940) + HOST_DEBUT * 24;   // image du film où l'AI Host commence à parler
  face.insertAdjacentHTML('beforeend', '<svg class="ligne" viewBox="0 0 100 32" width="90" height="32" fill="none"><path stroke="#308195" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  const ligne = face.querySelector('.ligne'), ligneP = ligne.querySelector('path');

  /* ce qui sort du téléphone (mêmes réglages que les planches du storyboard) */
  const sortis = [];
  const ajoute = (html, css, z, k, t0, t1) => { const d = document.createElement('div'); d.innerHTML = html; const e = d.firstElementChild; e.style.cssText += css; tel.appendChild(e); const o = { e, z, k, t0, t1 }; sortis.push(o); return o; };
  /* planche 10 : la carte de consentement */
  ajoute(`<div class="carte"><h2>Before you step in</h2><p>We use necessary cookies and local storage to operate this experience and remember your privacy choices. With your permission, we also use optional analytics technologies to understand how people interact with the experience and help us improve it. Learn more in our <u>Privacy Policy and Cookie Policy</u>.</p><div class="b"><span class="o" style="width:118px">Manage cookies</span><span class="o" style="width:65px">Reject</span><span class="o a" style="width:109px">Accept</span></div><div class="l"><i></i><span>I accept the <u>Terms of Use</u>.</span></div></div>`,
    `left:${9 + 244}px;top:${9 + 430}px`, 150, 1.5, 804, 862).cons = { dx: 16 - 244, dy: 552 - 430, a: 788, s: 878, bas: 16, A: 828, B: 840 };   /* (client, 2026-12-18) « I accept the Terms of Use » est coché à 828, « Accept » touché à 840 (images du film, pauses comprises), la carte part à 848 ; rebond de clic PRESSE_DOUX comme en V2 */   /* (Romain, 2026-12-17) elle MONTE jusqu'en haut du téléphone et y disparaît (878 -> 894), PUIS l'écran change (894 -> 902), PUIS « AI Host » (902) */   /* (Romain, 2026-12-17) elle part 4 images avant « AI Host » (902), le même écart qu'entre « No download » et son arrivée */ //   /* (Romain, 2026-12-17) elle suit les textes qui partent : « No app » part à 780, « No download » 4 images après (784), la carte encore 4 images après (788) */   /* V3 (2026-12-17) : elle arrive PAR LE BAS en glissant dans l'écran (raccord avec « No app / No download » qui part vers le haut), sort du téléphone, puis repart VERS LE HAUT comme les textes, en même temps que l'écran change */   /* V3 (client, 2026-12-17) : plus de clics ni de texte : la carte sort du téléphone, reste un instant, puis s'en va en opacité */ //   /* d'abord DANS l'écran, à sa place de l'appli (x 16, y 552) ; elle en sort ; « I accept the Terms » est touché, puis « Accept » ; elle s'en va en opacité */
  /* planche 12 : les quatre cartes des rooms, étagées */
  const ROOMS = [['What you love', 'Your Way', 'yourway'], ['How it fits together', 'Your Days', 'yourdays'], ['Before you book', 'Your Questions', 'questions'], ['Ready when you are', 'Plan My Qatar Trip', 'plan']];
  const RZ = [300, 190, 190, 300], RK = 1.3;
  ROOMS.forEach(([a, b, im], i) => ajoute(`<div class="rc"><img src="assets/rooms/${im}-thumb.jpg" alt=""><div><small>${a}</small><b>${b}</b></div><svg width="7" height="11" viewBox="0 0 7 11" fill="none"><path d="M1 1l4.5 4.5L1 10" stroke="rgba(250,250,250,.55)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`,
    `left:${9 + 150 + 26}px;top:${9 + 190 + 102 * i + (i - 1.5) * 102 * (RK - 1)}px`, RZ[i], RK, 1092 + 5 * i, 1173 + 2 * i).dans = { ease: 1, flip: 1066 + 1.44 + (3 - i) * 1.32, dx: -150, dy: -(i - 1.5) * 102 * (RK - 1), a: 1068, b: 1237, clic: i === 0 ? 1221 : 0 });   // d'abord DANS l'écran (pendant le glissement), puis elles en sortent
  /* planche 13 : les quatre sujets (pastilles), agrandis autour du centre de leur groupe (185, 344) */
  [["What would we love here?", 151, 185, 219], ["What haven’t we thought of?", 8, 275, 237], ["Where should we eat?", 22, 447, 191], ["Plan my Qatar trip", 173, 521, 168]].forEach(([t, x, y, w], i) => {
    /* (Romain, 2026-12-15) les thèmes sortent COMME les rooms : même décalage sur le côté (150), même agrandissement (RK = 1,3), mêmes avancées étagées (RZ : 300, 190, 190, 300) */
    const X = 185 + (x + w / 2 - 185) * RK - w / 2, Y = 344 + (y + 20 - 344) * RK - 20;
    ajoute(`<div class="pa" style="width:${w}px"><i><b></b></i><span>${t}</span></div>`, `left:${9 + X + 150}px;top:${9 + Y}px`, RZ[i], RK, 1e6, 1e6 + 1).dans = { dx: x - X - 150,   /* V3 (client, 2026-12-17) : les sujets ne SORTENT plus du téléphone : ils restent dans l'écran, le premier est touché, on passe au sujet */ dy: y - Y,   /* comme les rooms : chaque thème part de sa place dans l'écran et se décale de 150 vers l'extérieur (à gauche, le téléphone est à droite), sans passer en miroir */ a: 1237, b: 1372, doux: 1, clic: i === 0 ? 1356 : 0 };   // rebond plus doux pour les sujets (Romain : « un peu violent »)   // téléphone à DROITE : les sujets sortent en miroir, vers la gauche
  });
  /* planche 15 : la carte « Plan my Qatar trip » */
  ajoute(`<div class="plan"><div class="fd"><img src="assets/ecrans/carte_plan.png" alt=""><img src="assets/ecrans/carte_plan2.png" alt=""><img src="assets/ecrans/carte_plan3.png" alt=""></div><b class="ch" style="top:314px"><span></span></b><b class="ch" style="top:401px"><span></span></b><i class="ec" style="left:23px;top:483.6px;width:288px"></i><i class="ec" style="left:23px;top:513px;width:288px"></i><i class="ec" style="left:27px;top:434.6px;width:280px"></i></div>`, `left:${9 + 22 + 228}px;top:${9 + 57.4}px`, 85, 1.06, 1469, 99999).plan = { dec: 0,   /* (Romain, 2026-12-17) comme la carte de consentement : « Their own words » part, « Your brand’s voice » 6 images après, la carte glisse encore 6 images après, puis sort 16 images plus tard */ fin: 1566, retard: 6, dx: -228, clic: 1453, c: [1e6, 1e6, 1e6],   /* V3 (client, 2026-12-17) : on ne garde que la PREMIÈRE carte ; plus aucun clic dedans (ni « Who's coming », ni « Thank you ») : elle sort, le texte arrive, puis tout glisse vers la planche 16 */ nom: [78, 'John Doe'], mel: [100, 'john.doe@email.com'] };   /* une fois sorti : « Plan my trip » est touché -> « Who's coming. » ; le nom et le courriel s'écrivent ; « Send my plan » -> « Thank you, John. » ; « Book your package » ; une seconde ; la suite (temps en images après la sortie) */   /* après le clic il apparaît DANS l'écran, à sa place de l'appli, puis il sort */

  sortis.forEach(o => { if (o.plan) { o.plan.im = [...o.e.querySelectorAll('img')]; o.plan.fd = o.e.querySelector('.fd'); o.plan.ch = [...o.e.querySelectorAll('.ch')]; o.plan.ec = [...o.e.querySelectorAll('.ec')]; } if (o.cons) { o.cons.coche = o.e.querySelector('.l i'); o.cons.acc = o.e.querySelector('.o.a'); } });
  poseEclats();

  /* ---------- Les textes : ligne par ligne, 100 % d'amorti ; effacés par le passage du téléphone ---------- */
  const V1 = '#308195', V2 = '#00627b', V3 = '#054554', ECART_MOTS = 6, MONTEE = 15;   // même arrivée que « One tap, they’re in. » : 15 images, 100 % d'amorti
  /* [côté, haut, [[texte, couleur, image d'arrivée]…], sortie : n° du déplacement du téléphone qui l'efface, ou image où il tombe] */
  const TEXTES = [
    ['d', 418, [['No app', V1, 630], ['No download', V3, 662]], { tombe: 780, haut: 1 }, 860],
    ['d', 418, [['AI Host', V1, 887], ['speaks first', V2, 894]]   /* (Romain, 2026-12-17) « AI Host » entre à 35,46 s (image affichée 851), pendant que la carte s'efface */, { tombe: 1050, haut: 1 }, 860],
    ['d', 361, [['Themed Rooms', V1, 1112], ['Choose where', V2, 1160], ['to start', V3, 1166]], { tombe: 1237, haut: 1 }],
   // planche 13 : téléphone à DROITE (Romain, 2026-12-14), texte à gauche
    ['d', 418, [['Their own words', V1, 1378], ['Your brand’s voice', V3, 1378, 0, 51]], { tombe: 1441, haut: 1 }, 860],
    ['d', 285, [['Discover', V1, 1493, 0, 3], ['Consider', V2, 1493, 0, 9], ['Take the', V3, 1493, 0, 15, 56], ['next step', V3, 1493, 0, 27]]   /* V3 (2026-12-17) : les lignes s'enchaînent sans pause */   /* en phase avec la voix : « Take the next step » arrive quand elle dit « take » */, { droite: 1518 }]   /* le texte arrive APRÈS le clic et la carte */
  ].map(([cote, haut, lignes, sortie, gauche]) => {   /* gauche (Romain, 2026-12-16) : quand rien ne sort du téléphone, le texte est poussé vers la gauche (x 860 au lieu de 1049) pour ne pas coller au bord droit du cadre */
    const p = document.createElement('p'); p.className = 'm2';
    p.style.cssText = `top:${haut}px;${cote === 'g' ? 'right:' + (1920 - 871) + 'px;text-align:right' : 'left:' + (gauche || 1049) + 'px;text-align:left'}`;
    /* MOT PAR MOT, comme « One tap, they’re in. » : chaque mot monte à son tour (ECART_MOTS images entre deux mots d'une ligne) */
    const mots = [];
    let libre = -1e9;   // une ligne ne commence jamais avant que la précédente ait lancé tous ses mots
    lignes.forEach(([t, c, tv, bloc, plus, espace]) => { const d = document.createElement('div'); d.style.color = c; if (espace) d.style.marginTop = espace + 'px'; const t0 = plus ? tv : Math.max(tv, libre); libre = t0 + ECART_MOTS * t.split(' ').length;
      t.split(' ').forEach((m, j) => { if (j) d.appendChild(document.createTextNode(' ')); const s = document.createElement('span'); s.textContent = m; d.appendChild(s); mots.push({ el: s, t: t0, plus: (plus || 0) + (bloc ? 0 : ECART_MOTS * j) });   /* l'écart entre deux mots est en temps réel : une ligne s'écrit toujours d'une traite, même dans un passage ralenti */ });   // bloc : toute la ligne arrive d'un coup
      p.appendChild(d); });
    $('mots2').appendChild(p);
    return { p, cote, lignes, mots, sortie };
  });

  /* ---------- Le trajet du téléphone ---------- */
  /* déplacements : [départ, arrivée, de x, à x] ; D = à droite (1280), G = à gauche (400) */
  const G = 400, D = 1280;
  /* (client, 2026-12-16) le téléphone RESTE À GAUCHE : plus aucun aller-retour gauche / droite ; il vient à gauche après la planche 8 et n'en bouge plus jusqu'à sa sortie */
  const GLISSE = [[600, 636, 960, G], [1518, 1554, G, -700]];
  const KX = [[S0, 960]], KRY = [[S0, 0]], KRZ = [[S0, 0]], KRX = [[S0, 0]];
  GLISSE.forEach(([a, b, x0, x1], i) => {
    const droite = x1 > 960, c = i === GLISSE.length - 1 ? C.elan : C.cam;
    KX.push([a, x0], [b, x1, a === 1518 ? C.in100 : c]);   /* le téléphone qui laisse la place à la planche 16 : départ à 100 % d'amorti */ KRY.push([a, KRY[KRY.length - 1][1]], [b, droite ? -20 : 20, c]); KRZ.push([a, KRZ[KRZ.length - 1][1]], [b, droite ? 3 : -3, c]); KRX.push([a, KRX[KRX.length - 1][1]], [b, 3, c]);
  });
  const KS = [[S0, 1.1315], [636, 1.12, C.cam]];   /* (Romain, 2026-12-17) 1,1315 mesuré au pixel : à 1,1363 le contour noir « popait » plus large au raccord */          // de la taille du téléphone de la planche 8 à celle du storyboard
  const KY = [[S0, 540], [636, 540, C.cam]];
  const xTel = f => cles(f, KX);

  /* ---------- Planche 11 : la grande ligne de voix ; planches 16 et 17 : le tunnel, le compteur, le titre ---------- */
  const onde = $('onde'), ondeP = onde.querySelector('path'), tunnel = $('tunnel'), odo = $('odo'), conv = $('conv'), titre = [...document.querySelectorAll('#titre17 span')];
  const KONDE = [[896, 0], [926, 1, C.fondu], [1040, 1], [1056, 0, C.fondu]];
  const KTUN = [[1518, 0], [1522, 1, C.fondu]];
  odo.innerHTML = '<span></span><span></span><span class="v"></span><span></span><span></span><span></span>'; const CASES = [...odo.children];
  const MONTE = [[0, 100], [15, 0, C.texte]];   // un texte monte, dépasse à peine (3,5 px) et se pose : tout petit rebond très discret (Romain, 2026-12-14)
  const monte = (el, f, t0, duree) => { el.style.opacity = C.fondu(borne((f - t0) / 5, 0, 1)); el.style.transform = `translateY(${cles(f - t0, MONTE).toFixed(2)}px)`; };
  const tombe = (el, f, t0, sens) => { const p = C.elan(borne((f - t0) / 9, 0, 1)); if (p > 0) { el.style.opacity = 1 - p; el.style.transform = `translateY(${(70 * p * (sens || 1)).toFixed(2)}px)`; } };   // sens -1 : le texte repart vers le HAUT

  /* RÈGLE (Romain, 2026-12-14) : ce qui sort du téléphone pop avec UN amorti-rebond : ça dépasse à peine une fois et ça se pose. Jamais 2 ou 3 rebonds (« trop cartoon »). */
  const REBOND_ROOMS = [[0, 0], [22, 1.03, C.cam], [42, 1, C.onde]];   /* (Romain, 2026-12-17) les rooms sortent avec plus d'amorti : départ doux, arrivée amortie, petit dépassement */
  const REBOND = [[0, 0], [13, 1.045, C.jet], [30, 1, C.onde]], REBOND_DOUX = REBOND, REBOND_PLAN = [[0, 0], [22, 1.012, C.cam], [40, 1, C.onde]];   /* la carte Plan sort tranquillement, sans claquer */
  const PRESSE = [[0, 1], [3, .965, C.clic], [10, 1.012, C.jet], [20, 1, C.onde]];   /* léger rebond de la carte à chaque clic */
  const PRESSE_DOUX = [[0, 1], [6, .95, C.cam], [24, 1.004, C.cam], [38, 1, C.onde]];   /* (2e réglage) la carte s'ENFONCE davantage au clic (5 %), puis revient très doucement, avec beaucoup d'amorti */ //   /* carte de consentement (Romain, 2026-12-15) : rebond plus amorti et moins fort */
  const eclair = d => C.fondu(borne(d / 3, 0, 1)) * (1 - C.fondu(borne((d - 7) / 9, 0, 1)));
  const RETOUR = [[0, 1], [28, 0, C.cam]];   // PAS de rebond (sinon ça passe à travers l'écran) : un grand ralenti, 100 % d'amorti à l'arrivée   // retour DANS le téléphone : ça rentre, ça s'enfonce à peine, ça se pose (tout petit amorti)
  function SUITE(F) {
    const f = interne(F);
    const la = f >= S0;
    $('suite').style.visibility = la ? 'visible' : 'hidden';
    $('mots2').style.visibility = la ? 'visible' : 'hidden';
    $('cadre').style.display = la ? 'none' : '';
    if (!la) { document.querySelectorAll('#mots2 *, #suite *').forEach(e => { if (e.style.visibility === 'visible') e.style.visibility = 'hidden'; });   /* (2026-12-17) en revenant AVANT la planche 9 avec le curseur de temps, rien de la suite ne doit rester affiché (un texte gardait sa visibilité propre et restait par-dessus le début du film) */ onde.style.opacity = 0; tunnel.style.opacity = 0; odo.style.visibility = conv.style.visibility = 'hidden'; titre.forEach(t => t.style.opacity = 0); return; }

    /* le téléphone */
    halo2.style.opacity = 0;   /* le halo est déjà parti à la fin de la planche 8 */ //   /* il s'en va LENTEMENT, en débordant sur la planche 9 */
    /* le téléphone FLOTTE en permanence (Romain, 2026-12-14) : il monte et descend un peu et tourne à peine, en temps réel (même pendant une pause) */
    const fl = 0 /* (client, 2026-12-16) le téléphone ne flotte PLUS */, T = F / 24;
    const x = xTel(f), ry = cles(f, KRY) + Math.sin(T * 1.03 + 2) * 1.3 * fl, rz = cles(f, KRZ) + Math.sin(T * .86 + 1) * .45 * fl, rx = cles(f, KRX) + Math.sin(T * .71) * .8 * fl, s = cles(f, KS), y = cles(f, KY) + Math.sin(T * 1.21) * 8 * fl;
    boite.style.transform = `translate(${(x - 450).toFixed(2)}px,${(y - 520).toFixed(2)}px) scale(${s.toFixed(4)})`;
    tel.style.transform = `rotateZ(${rz.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
    ombre.style.transform = `translateZ(-90px) translate(${(-46 * ry / 20).toFixed(1)}px,44px)`; ombre.style.opacity = C.fondu(borne((F - externe(S0)) / 30, 0, 1));   /* l'ombre du téléphone arrive en douceur : rien ne saute au passage de la planche 8 à la 9 */
    $('suite').style.visibility = (x > 2300 || x < -690) ? 'hidden' : 'visible';
    ECRANS.forEach(e => { e[3].style.opacity = e[2] ? (e[0] === 'fiche' ? borne((F - externe(e[2]) + 4) / 8, 0, 1) : borne((f - e[2] + 4) / 8, 0, 1)) : 1; });   /* la fiche grise s'affiche en temps réel, après le clic sur « Plan my Qatar trip » */      // l'écran change en fondu court, pendant le glissement
    feed.style.opacity = borne((f - 1372 + 4) / 8, 0, 1) * (1 - borne((F - externe(1453) - 4) / 2, 0, 1)); feedPiste.style.transform = `translateY(${(-820 * cles(f, KFEED)).toFixed(2)}px)`; { const kf = cles(f, KFEED), cran = kf > NFEED - .5 ? 12 : Math.round(kf); ptA.style.transform = `translateY(${23 * cran}px)`; pt0.style.opacity = cran ? 1 : 0; }   /* le point vert SAUTE d'un cran à l'autre, il ne glisse pas (comme dans l'appli) */
    CLICS.forEach(c => { const d = F - externe(c.t), presse = 1 - .07 * C.clic(borne(d / 3, 0, 1)) * (1 - C.clic(borne((d - 3) / 5, 0, 1))); c.z.style.opacity = .5 * C.fondu(borne(d / 3, 0, 1)) * (1 - C.fondu(borne((d - 7) / 9, 0, 1))); c.z.style.transform = `translateZ(2px) scale(${(c.fixe ? 1 : presse).toFixed(4)})`; });   // clic AU DOIGT : la zone touchée se met en surbrillance blanche (temps réel)
    /* la phrase d'accueil s'écrit ; elle s'en va avec l'écran d'accueil */
    dit.style.opacity = borne((f - 884 + 4) / 8, 0, 1) * (1 - borne((f - 1068 + 4) / 8, 0, 1));
    ditMots.forEach(([el, t]) => { el.style.opacity = borne((F - hostF() - t * 24) / 3, 0, 1); });
    /* la ligne de voix : au milieu sur l'accueil et le menu, en bas ensuite ; elle ondule 3,2 s puis se pose 1 s, en boucle */
    const bas = f >= 1068,   /* dès le menu des rooms (planche 12) la ligne est en bas, entre les boutons */ tv = (F / 24) % 4.2, env = tv < 3.2 ? Math.min(1, tv / .35, (3.2 - tv) / .35) : 0, th = (F - hostF()) / 24, parle = th > -0.3 && th < 7.4, envH = HOST.reduce((m, [a, b]) => Math.max(m, Math.min(1, (th - a + .08) / .12, (b + .12 - th) / .2)), 0), te = (F - echF()) / 24, dit2 = te > -0.3 && te < ECH_DUR + .3, envE = ECH_SEGS.reduce((m, [a, b]) => Math.max(m, Math.min(1, (te - a + .08) / .12, (b + .12 - te) / .2)), 0), niv = (parle ? Math.max(0, envH) : dit2 ? Math.max(0, envE) : (bas ? env : 0)) * (0.72 + 0.28 * Math.sin(tv * Math.PI * 2 * 1.3));   /* sur l'accueil la ligne ne bouge QUE quand l'AI Host parle, phrase par phrase */
    ligne.style.opacity = borne((f - 884 + 4) / 8, 0, 1) * (bas ? borne((f - 1068) / 5, 0, 1) : 1 - borne((f - 1063) / 5, 0, 1));
    ligne.style.left = (8 + 144) + 'px'; ligne.style.top = (8 + (bas ? 766 : 503.6)) + 'px';
    { let d = ''; for (let i = 0; i <= 28; i++) { const u = i / 28, fen = Math.sin(Math.PI * u), yy = 16 + niv * 11 * fen * (Math.sin(u * 13 + F * .42) * .62 + Math.sin(u * 23 - F * .31 + 1) * .38); d += (i ? ' L' : 'M') + (u * 100).toFixed(2) + ' ' + yy.toFixed(2); } ligneP.setAttribute('d', d); }
    sortis.forEach(o => {                                                                              // ce qui sort du téléphone : seulement quand il est en place
      /* sortie AVEC REBOND, comme le téléphone qui surgit : ça dépasse, revient, redépasse un peu, se pose (Romain, 2026-12-14) */
      const p = cles(Math.min(F, externe(o.t1)) - externe(o.t0), o.dans && o.dans.ease ? REBOND_ROOMS : o.dans && o.dans.doux ? REBOND_DOUX : REBOND) * (o.dans ? cles(F - externe(o.t1), RETOUR) : 1 - C.elan(borne((f - o.t1) / 9, 0, 1)));   // le rebond joue en temps réel (jamais figé par une pause)
      if (o.dans) {   /* l'élément est d'abord DANS l'écran, à sa place et à sa taille ; il en sort ; il y rentre ; il part avec son écran */
        /* les rooms arrivent comme dans l'appli (animation « hinge » du menu) : chaque carte part couchée (rotation X de -94°, écrasée à 90 %), se redresse en 1,2 s (courbe .16,.9,.22,1), la dernière d'abord, 0,055 s d'écart */
        const u = o.dans.flip ? C.menu(borne((f - o.dans.flip) / 28.8, 0, 1)) : 1;
        const v = (o.dans.flip ? u : borne((f - o.dans.a + 4) / 8, 0, 1)) * (1 - borne((f - o.dans.b + 4) / 8, 0, 1));
        o.e.style.visibility = v > 0.001 ? 'visible' : 'hidden'; o.e.style.opacity = v;
        const dc = F - externe(o.dans.clic || 0), presse = o.dans.clic ? 1 - .07 * C.clic(borne(dc / 3, 0, 1)) * (1 - C.clic(borne((dc - 3) / 5, 0, 1))) : 1;
        o.e.style.transform = `translate(${(o.dans.dx * (1 - p)).toFixed(2)}px,${(o.dans.dy * (1 - p)).toFixed(2)}px) translateZ(${(o.z * p).toFixed(1)}px) scale(${((1 + (o.k - 1) * p) * presse).toFixed(4)})` + (u < 1 ? ` scaleY(${(Math.abs(Math.cos(94 * (1 - u) * Math.PI / 180)) * (.9 + .1 * u)).toFixed(4)})` : '')   /* dans l'appli il n'y a pas de perspective : la rotation se voit comme une carte qui se redresse à plat (sa hauteur suit le cosinus de l'angle) ; une vraie rotation 3D ici passerait à travers l'écran */;
        return;
      }
      if (o.cons) { const c = o.cons, da = F - externe(c.a), gl = 300 * (1 - C.texte(borne(da / 16, 0, 1))), part = C.cam(borne((F - externe(c.s)) / 16, 0, 1)), v = C.fondu(borne(da / 8, 0, 1)) * (1 - C.fondu(borne((F - externe(c.s)) / 6, 0, 1)));   /* (client, 2026-12-18) sortie : plus de montée, un FONDU COURT sur place (6 images) */   /* une seconde après « Accept », elle s'en va */
        const q = cles(F - externe(o.t0), REBOND_PLAN), A = c.A, B = c.B, pr = cles(F - A, PRESSE_DOUX) * cles(F - B, PRESSE_DOUX);   /* (Romain, 2026-12-17) même timing et même rebond que la carte « Plan my Qatar trip » : elle sort dès la fin de son glissement (16 images), sortie douce */
        o.e.style.visibility = v > 0.001 ? 'visible' : 'hidden'; o.e.style.opacity = v; o.e.style.boxShadow = `0 30px 70px rgba(5,69,84,${(.3 * Math.min(1, q)).toFixed(3)})`;
        c.coche.classList.toggle('ok', F >= A + 2); { const u = C.fondu(borne((F - B) / 7, 0, 1)), m = (a, b) => Math.round(a + (b - a) * u); c.acc.style.background = c.acc.style.borderColor = `rgb(${m(48, 3)},${m(129, 50)},${m(149, 61)})`; }   /* les couleurs de l'appli : case cochée #308195, « Accept » touché #03323D (0,3 s) */
        o.e.style.clipPath = gl > c.bas ? `inset(0 0 ${(gl - c.bas).toFixed(1)}px 0)` : '';   /* coupée au bas de l'écran pendant qu'elle glisse */
        o.e.style.transform = `translate(${(c.dx * (1 - q)).toFixed(2)}px,${(c.dy * (1 - q) + gl).toFixed(2)}px) translateZ(${(o.z * q + 3).toFixed(1)}px) scale(${((1 + (o.k - 1) * q) * pr).toFixed(4)})`; return; }
      if (o.plan) { const c = o.plan, d = F - externe(o.t0), q = cles(d, REBOND_PLAN), lag = (xTel(f - c.retard) - x) / s, v = C.fondu(borne((F - externe(c.clic) - c.dec) / 8, 0, 1)), gl = 300 * (1 - C.texte(borne((F - externe(c.clic) - c.dec) / 16, 0, 1)));   /* V3 (2026-12-17) : elle arrive PAR LE BAS en glissant dans l'écran (opacité gardée) */
        o.e.style.visibility = v > 0.001 && f < c.fin ? 'visible' : 'hidden'; o.e.style.opacity = v; o.e.style.clipPath = gl > 57.4 ? `inset(0 0 ${(gl - 57.4).toFixed(1)}px 0)` : '';
        /* changement d'état PROPRE : l'ancien contenu s'efface, la carte blanche prend sa nouvelle hauteur, le nouveau contenu apparaît (jamais deux contenus superposés) */
        const A2 = d - c.c[0] - 12, A3 = d - c.c[1] - 12, o2 = borne(A2 / 5, 0, 1), o3 = borne(A3 / 5, 0, 1), i2 = borne((A2 - 10) / 5, 0, 1), i3 = borne((A3 - 10) / 5, 0, 1), haut = 78.2 * C.cam(borne((A2 - 4) / 7, 0, 1)) + 9.4 * C.cam(borne((A3 - 4) / 7, 0, 1)), e2 = i2, e3 = o3;   /* les trois états du formulaire : la carte blanche change de hauteur (elle reste centrée), le contenu passe en fondu */
        c.fd.style.top = haut.toFixed(2) + 'px'; c.fd.style.height = (705.2 - 2 * haut).toFixed(2) + 'px'; c.fd.style.boxShadow = `0 30px 70px rgba(5,69,84,${(.3 * Math.min(1, q)).toFixed(3)})`;
        [1 - o2, i2 * (1 - o3), i3].forEach((op, k) => { c.im[k].style.opacity = op; c.im[k].style.top = ([0, 78.2, 87.6][k] - haut).toFixed(2) + 'px'; });
        c.ch.forEach((ch, k) => { const [t0, txt] = k ? c.mel : c.nom; ch.style.opacity = e2 * (1 - e3);   /* les champs sont VIDES (pas de « Jane Doe » grisé), puis on écrit dedans */ ch.firstChild.textContent = txt.slice(0, borne(Math.floor((d - t0) / 2) + 1, 0, txt.length)); });   /* le nom et le courriel s'écrivent lettre par lettre */
        c.ec.forEach((z, k) => { z.style.opacity = .35 * eclair(d - c.c[k]); });
        const pr = c.c.reduce((a, t) => a * cles(d - t, PRESSE_DOUX), 1);   /* même rebond que la carte de consentement */
        o.e.style.transform = `translate(${(lag + c.dx * (1 - q)).toFixed(1)}px,${gl.toFixed(1)}px) translateZ(${(o.z * q + 3).toFixed(1)}px) scale(${((1 + (o.k - 1) * q) * pr).toFixed(4)})`; return; }
      o.e.style.visibility = p > 0.001 ? 'visible' : 'hidden';
      o.e.style.opacity = borne(p * 4, 0, 1);
      o.e.style.transform = `translateZ(${(o.z * p).toFixed(1)}px) scale(${(o.k * (.45 + .55 * p)).toFixed(4)})`;
    });

    /* la planche 8 s'en va : fond normal, « One tap, » tombe, « they’re in. » est effacé par le téléphone */
    const p8 = borne((f - S0) / 36, 0, 1);
    const bord0 = x + DEMI;
    FILM.mots.forEach((m, i) => {
      if (i < 2) { if (f > S0) tombe(m, f, S0 + 2 * i, -1); }   // « One tap, » repart en opacité
      else { const r = m.getBoundingClientRect(), k = scene.getBoundingClientRect().width / 1920, l = (r.left - scene.getBoundingClientRect().left) / k, w = r.width / k;
        /* le téléphone ne recouvre pas tout « they’re in. » : le texte s'en va en fondu dès qu'il bouge, sans coupe visible */
        m.style.clipPath = ''; if (f > S0) tombe(m, f, S0 + 2 * i, -1); }   /* « One tap, they’re in. » repart vers le haut lui aussi */
    });

    /* les textes */
    TEXTES.forEach(T => {
      T.mots.forEach(m => monte(m.el, F, externe(m.t) + m.plus));   // les mots montent en temps réel : jamais figés par la pause
      const l = T.p.offsetLeft, w = T.p.offsetWidth, r = l + w;
      let q = 0;
      if (T.sortie.glisse !== undefined) {
        const [a, b, x0, x1] = GLISSE[T.sortie.glisse];
        const couvert = x1 < x0 ? x1 - DEMI <= l + 6 : x1 + DEMI >= r - 6;   // le téléphone passe-t-il sur TOUT le texte ?
        T.p.style.opacity = '';
        if (f >= b) q = 1;
        else if (!couvert) { T.p.style.clipPath = ''; if (f >= a) T.p.style.opacity = 1 - C.fondu(borne((f - a) / 14, 0, 1)); }   // sinon : pas de coupe, le texte s'en va en fondu dès que le téléphone bouge
        else if (f >= a) {
          if (x1 < x0) { const bord = x - DEMI; q = borne((r - bord) / Math.max(1, r - Math.max(x1 - DEMI, l)), 0, 1); T.p.style.clipPath = `inset(-40px ${(w * q).toFixed(1)}px -40px 0)`; }
          else { const bord = x + DEMI; q = borne((bord - l) / Math.max(1, Math.min(x1 + DEMI, r) - l), 0, 1); T.p.style.clipPath = `inset(-40px 0 -40px ${(w * q).toFixed(1)}px)`; }
        } else T.p.style.clipPath = '';
        T.p.style.visibility = q >= 1 ? 'hidden' : 'visible';
      } else if (T.sortie.droite !== undefined) {   /* les lignes partent vers la DROITE l'une après l'autre (la première d'abord), pendant que le téléphone part à gauche */
        [...T.p.children].forEach((d, i) => { const u = C.in100(borne((f - T.sortie.droite - 4 * i) / 26, 0, 1)); d.style.transform = `translateX(${(1300 * u).toFixed(1)}px)`; });
        T.p.style.opacity = 1; T.p.style.visibility = f > T.sortie.droite + 38 ? 'hidden' : 'visible';
      } else if (T.sortie.fondu !== undefined) { T.p.style.opacity = 1 - C.fondu(borne((f - T.sortie.fondu) / 14, 0, 1)); T.p.style.visibility = f > T.sortie.fondu + 14 ? 'hidden' : 'visible'; }   // le texte s'en va en opacité
      else { const tt = externe(T.sortie.tombe); T.mots.forEach((m, i) => tombe(m.el, F, tt + 2 * i, T.sortie.haut ? -1 : 1)); T.p.style.opacity = 1; T.p.style.clipPath = ''; T.p.style.visibility = F > tt + 32 ? 'hidden' : 'visible'; }   /* (Romain, 2026-12-17) départ des textes en TEMPS RÉEL : mot par mot, 2 images d'écart, même là où le film est resserré (sinon « Themed Rooms… » partait d'un bloc) */   /* (Romain, 2026-12-16) les textes repartent vers le HAUT, mot après mot */
    });

    /* planche 11 : la grande ligne de voix, qui ondule doucement derrière */
    const o = f < 1040 ? cles(f, KONDE) : 1 - C.fondu(borne((F - externe(1040)) / (externe(1056) - externe(1040)), 0, 1)); onde.style.opacity = o;   /* (Romain, 2026-12-17) la ligne s'en va en UN SEUL fondu : compté en temps réel (avant, la pause de 1049 coupait son fondu en deux) */
    if (o > 0) { const t = F / 24, a = k => (Math.sin(t * 1.7 + k) * 34).toFixed(1), Y = k => 250 + +a(k);
      ondeP.setAttribute('d', `M-60 ${Y(0)} C 120 ${Y(.6)}, 210 ${Y(1.2)}, 330 ${Y(1.8)} S 520 ${Y(2.9) + 60}, 660 ${Y(3.5)} S 850 ${Y(4.6) - 80}, 1000 ${Y(5.2)} S 1210 ${Y(6.3) + 70}, 1360 ${Y(6.9)} S 1560 ${Y(8) - 40}, 1700 ${Y(8.6)} S 1880 ${Y(9.4)}, 1980 ${Y(10)}`); }

    /* planches 16 et 17 : le tunnel de conversations */
    const tu = cles(f, KTUN); tunnel.style.opacity = tu; tunnel.style.visibility = tu > 0 ? 'visible' : 'hidden';
    if (tu > 0 && tunnel.contentWindow && tunnel.contentWindow.dessine) { try {
      tunnel.contentWindow.dessine(4 + (F - externe(1520)) / 24 * .5);   /* le tunnel avance dès le début : les discussions pop déjà en mouvement */ tunnel.contentWindow.ondule && tunnel.contentWindow.ondule(F / 24);
      const cartes = tunnel.contentDocument.getElementById('monde').children, n = cartes.length;   // elles pop une par une (1520 -> 1560), dans un ordre mélangé, puis le tunnel avance
      for (let i = 0; i < n; i++) { const el = cartes[i], p = C.pop(borne((f - (1520 + ((i * 37) % n) / n * 40)) / 9, 0, 1)), o = parseFloat(el.style.opacity);
        if (p < 1) { el.style.opacity = (isNaN(o) ? 1 : o) * Math.min(1, p * 2.5); el.style.transform += ` scale(${(.55 + .45 * p).toFixed(3)})`; } }
    } catch (e) { } }
    /* le compteur : 16,638 qui continue de compter, puis « Conversations » */
    const T16 = 1542, F16 = 1612;
    odo.style.visibility = conv.style.visibility = (f >= T16 && F < externe(F16) + 24) ? 'visible' : 'hidden';
    if (f >= T16) {
      /* le nombre part de 9 000 et monte jusqu'à 16 638 ; il arrive CHIFFRE PAR CHIFFRE ; puis le nombre et « Conversations » repartent vers le HAUT */
      const u = borne((f - T16 - 4) / 58, 0, 1), v = Math.round(5264 + (16638 - 5264 - 248) * (1 - Math.pow(1 - u, 3)) + 4 * Math.max(0, F - externe(T16) - 4));   // il ne s'arrête JAMAIS : montée rapide jusque vers 16 638, puis il continue de dérouler (4 par image) jusqu'à son départ
      const txt = v.toLocaleString('en-US').padStart(6, ' ');
      CASES.forEach((c, i) => { c.textContent = txt[i]; monte(c, f, T16 + 3 * i); tombe(c, F, externe(F16) + 2 * i, -1); });   /* le nombre repart comme il est arrivé : CHIFFRE PAR CHIFFRE (Romain, 2026-12-15) */
      odo.style.opacity = 1; odo.style.transform = '';
      monte(conv, f, T16 + 14); tombe(conv, F, externe(F16) + 6, -1);   /* le nombre et « Conversations » partent EN ENTIER (courte pause de 6 images à 1619 : dès qu'ils sont partis, l'autre arrive, sans chevauchement), ensuite seulement « Conversational intelligence » arrive */
    }
    /* planche 17 : « Conversational intelligence » */
    titre.forEach((t, i) => monte(t, f, 1628 + 8 * i));
  }
  window.SUITE = SUITE; window.SUITE_INFO = { GLISSE, TEXTES, S0, externe, interne, boite, tel, ombre, ECRANS, feed, ligne };
  FILM.va(FILM.image);
})();
