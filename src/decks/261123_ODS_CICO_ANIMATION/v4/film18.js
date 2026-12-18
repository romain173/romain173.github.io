/* Film Visit Qatar — FIN : planches 18 à 24 du storyboard V7 (le dashboard, le logo, Cinco).
   Le téléphone REVIENT en glissant par la droite ; les pages du dashboard arrivent par la gauche, chacune recouvre la précédente ;
   à la fin elles font un éventail puis partent dans le téléphone, vers la droite ; le logo Visit Qatar arrive de bas en haut ; puis le logo Cinco.
   Ici tous les temps sont en IMAGES DU FILM (pauses comprises) ; V(s) = image du film pour la seconde s de la voix d'origine. */
(function () {
  const C = FILM.C, cles = FILM.cles, borne = (x, a, b) => Math.max(a, Math.min(b, x));
  const I = SUITE_INFO, V = s => I.externe(48 + s * 24), $ = id => document.getElementById(id), scene = $('scene');
  const T18 = Math.round(V(68.24)), T19 = Math.round(V(73.14)), T20 = Math.round(V(76.70)), T21 = Math.round(V(79.10)),
        T22 = Math.round(V(82.89)) - 26,   /* à « next » l'éventail est fait ; 12 images ; les pages rentrent dans le téléphone */ T23 = Math.round(V(83.34)), T24 = 1e6,   /* V3 (client, 2026-12-17) : la planche 24 (Cinco) est RETIRÉE : le film finit sur le logo du client et le téléphone, rien ne repart */ TFIN = Math.round(V(90.12));
  /* V3 (client, 2026-12-17) : la page au 51 arrive, puis TOUT DE SUITE l'éventail, avec cette page DEVANT ; les trois autres pages n'arrivent plus une par une : elles sortent de derrière elle quand l'éventail s'ouvre */
  const TE = Math.round(V(79.31)), TD = T22 + 20;   /* (2026-12-17) les pages partent 18 images plus tôt : elles ne doivent plus être là quand le logo du client arrive (chevauchement vu par Romain) */   /* V3 (2026-12-17) : l'éventail commence sur « That helps you decide » */   // TE : l'éventail s'ouvre ; TD : les pages partent dans le téléphone

  /* les quatre pages du dashboard : même place et même taille que sur les planches (carte de 1322 px, marge gauche 60) */
  /* (client, 2026-12-16) le téléphone RESTE À GAUCHE jusqu'à la fin : toute la fin est en MIROIR (téléphone à gauche, dashboards à droite, logo à droite) ; le dashboard ne passe plus sous le téléphone */
  const L = 1340, H = 754, X0 = 540, Y0 = 163, XT = 302;   /* (Romain, 2026-12-15) dashboards agrandis de 10 % : la marge de droite passe sous le téléphone */ //                 // XT : centre du téléphone, à droite au bord du cadre
  const pages = document.createElement('div'); pages.id = 'pages'; pages.style.cssText = 'position:absolute;inset:0;visibility:hidden;transform-style:preserve-3d';
  pages.style.perspective = '2400px'; pages.style.perspectiveOrigin = '1206px 540px';
  /* chaque page = le VRAI dashboard de Cinco, vivant (il s'anime tout seul : jauge qui monte, barres qui avancent, chiffres qui comptent) ; dessous, la capture fixe en secours */
  /* EXPORT MP4 (?ralenti=N) : pendant l'export le film est capturé N fois plus lentement que la vraie vitesse ; les animations des dashboards, qui vivent en temps réel, sont ralenties d'autant pour être à la bonne vitesse dans la vidéo */
  const RAL = +(new URLSearchParams(location.search).get('ralenti')) || 1;
  const P18_S = Math.max(4.2, (TE - (T18 + 50)) / 24);   /* (Romain, 2026-12-18 : « load les trucs sur TOUTE la P18 ») durée en s entre le départ des animations de la page au 51 et l'ouverture de l'éventail (11,7 s) : les chargements s'étalent dessus */
  const VUES = [['exec', null], ['barriers', /top barriers/i], ['audience', /behavioural audience clusters/i], ['actions', null]];
  const P = [1, 2, 3, 4].map((n, i) => { const d = document.createElement('div');
    d.style.cssText = `position:absolute;left:${X0}px;top:${Y0}px;width:${L}px;height:${H}px;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 26px 50px -22px #0545543d,0 4px 12px -4px #0545541f;opacity:0`;
    /* sur téléphone (FILM.petit) : pas de dashboard vivant, seulement son image fixe (quatre pages vivantes pèsent trop lourd en mémoire) */
    d.innerHTML = `<img src="assets/dashboard/page_${n}.jpg" alt="" style="position:absolute;inset:0;width:100%;height:100%"><iframe ${FILM.petit ? '' : 'src="assets/dashboard/dashboard.html"'} title="" style="position:absolute;left:0;top:0;width:1600px;height:900px;border:0;zoom:${L / 1600};pointer-events:none"></iframe>`;
    pages.appendChild(d); const o = { im: d, ifr: d.querySelector('iframe'), t: [T18 + 20, TE, TE, TE][i], vue: VUES[i], joue: false, pret: false };
    o.ifr.addEventListener('load', () => { try { const doc = o.ifr.contentDocument, st = doc.createElement('style'); st.textContent = '#apphead::before{display:none!important}::-webkit-scrollbar{display:none}.reveal{animation:none!important;opacity:1!important;transform:none!important}'; doc.head.appendChild(st); o.pret = true; lance(o, 'prep'); } catch (e) { } });
    return o; });
  /* (re)lance la page : on change de vue pour que le dashboard rejoue ses animations, puis on va à la partie voulue */
  function lance(o, phase) { if (!o.pret) return; try { const w = o.ifr.contentWindow, doc = o.ifr.contentDocument, clic = v => { const b = doc.querySelector(`[data-view="${v}"]`); b && b.click(); };
      const exec = o.vue[0] === 'exec';
      w.__LENT = exec ? .9 * P18_S * RAL : 0; w.__LENT_MS = exec ? 900 * P18_S * RAL : 0;   // planche 18 : le 51 et sa jauge montent pendant toute la planche
      const carte = () => { const e = o.vue[1] && [...doc.querySelectorAll('h3')].find(x => o.vue[1].test(x.textContent)); return e && (e.closest('.card') || e.parentElement.parentElement); };
      const recale = () => { scene.scrollLeft = scene.scrollTop = 0; const r = document.scrollingElement; if (r) r.scrollLeft = r.scrollTop = 0; };   /* scrollIntoView fait aussi défiler la page du film quand le dashboard attend hors cadre à droite : on la remet en place */
      const va = () => { const c = carte(); if (c) { c.scrollIntoView({ block: 'center', behavior: 'instant' }); recale(); } else if (!o.vue[1]) { const m = doc.querySelector('main') || doc.scrollingElement; m && (m.scrollTop = 0); } };
      const ouvre = () => { clic(o.vue[0] === 'web' ? 'exec' : 'web'); clic(o.vue[0]); setTimeout(va, 60); setTimeout(va, 400); };
      /* un nombre qui se charge : il est mis à 0, et la fonction rendue le fait monter jusqu'à sa valeur */
      const nombres = r => [...r.querySelectorAll('*')].filter(x => x.children.length === 0 && /^[\d,.]+%?$/.test((x.dataset.but || x.textContent).trim()) && !/^0\d$/.test((x.dataset.but || x.textContent).trim()) && ((x.dataset.but || x.textContent).includes('%') || parseFloat((x.dataset.but || x.textContent).replace(/,/g, '')) >= 10));
      const compte = (el, dur) => { if (!el.dataset.but) el.dataset.but = el.textContent.trim(); const m = el.dataset.but.match(/^([\d,.]+)(%?|\s+[a-z]+)$/i); if (!m) return () => { }; const but = parseFloat(m[1].replace(/,/g, '')), dec = (m[1].split('.')[1] || '').length, virg = m[1].includes(',');
        const ecrit = v => { el.textContent = (virg ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec)) + m[2]; }; ecrit(0); const n = (el._tour = (el._tour || 0) + 1);
        return () => { const t0 = w.performance.now(), pas = t => { if (el._tour !== n) return; const p = Math.min((t - t0) / dur, 1); ecrit(but * (1 - Math.pow(1 - p, 3))); if (p < 1) w.requestAnimationFrame(pas); }; w.requestAnimationFrame(pas); }; };
      /* planche 18 (V3, Romain 2026-12-17 : « anime cette partie pour plus de dynamisme ») : la barre des résultats se remplit de gauche à droite pendant que ses pourcentages comptent, puis l'accolade « Moved forward » arrive et compte ; la phrase « 37% of visitors moved forward » compte aussi */
      if (exec) {   /* (Romain, 2026-12-17) TOUT s'anime APRÈS l'arrivée de la page : avant, la page est préparée hors du cadre, à zéro (barre vide, chiffres à 0, jauge vide) */
        const D = 550 * P18_S * RAL;   /* la barre des résultats : 55 % de la planche (avant 1,7 s) */
        const zeroE = () => { const S = [], bar = doc.querySelector('.oc-bar'), fwd = doc.querySelector('.oc-fwd');
          if (bar) { const segs = [...bar.querySelectorAll('.oc-seg')];   /* (Romain, 2026-12-17) tous les segments se remplissent EN MÊME TEMPS, chacun depuis sa gauche */
            segs.forEach(g => { g.style.transition = 'none'; g.style.clipPath = 'inset(0 100% 0 0)'; });
            S.push(() => { void bar.offsetWidth; segs.forEach(g => { g.style.transition = `clip-path ${D / 1000}s cubic-bezier(.3,0,.15,1)`; g.style.clipPath = 'inset(0 0 0 0)'; }); });
            bar.querySelectorAll('.oc-seg span').forEach(sp => S.push(compte(sp, D))); }
          const tete = [...doc.querySelectorAll('b')].find(b => /^\s*of visitors moved forward/.test((b.nextSibling && b.nextSibling.textContent) || '')); if (tete) S.push(compte(tete, D));
          if (fwd) { fwd.style.transition = 'none'; fwd.style.opacity = 0; fwd.style.transform = 'translateY(10px)'; const nb = [...fwd.querySelectorAll('b')].map(b => compte(b, 2000 * RAL));
            S.push(() => setTimeout(() => { fwd.style.transition = `opacity ${.45 * RAL}s, transform ${.7 * RAL}s cubic-bezier(0,0,0,1)`; fwd.style.opacity = 1; fwd.style.transform = 'none'; nb.forEach(g => g()); }, .7 * D)); }
          doc.querySelectorAll('[data-countup]').forEach(n => { n.textContent = '0'; });
          doc.querySelectorAll('#dial .dial-fill').forEach(p => { p.style.transition = 'none'; p.style.strokeDashoffset = 1; }); const mark = doc.getElementById('dialMark'); if (mark) { mark.style.transition = 'none'; mark.style.opacity = 0; }
          S.push(() => { w.__LENT = .9 * P18_S * RAL; w.__LENT_MS = 900 * P18_S * RAL;   /* le 51 et sa jauge : 90 % de la planche (avant 4,2 s) */ doc.querySelectorAll('[data-countup]').forEach(n => w.countUp && w.countUp(n)); w.animateGauge && w.animateGauge(); });   // le 51 et sa jauge : les fonctions du dashboard lui-même
          return S; };
        const tk = (o.tourE = (o.tourE || 0) + 1);
        if (phase === 'prep') { w.__LENT = .001; w.__LENT_MS = 1; ouvre(); o.exS = null; setTimeout(() => { if (o.tourE === tk) { try { o.exS = zeroE(); } catch (e) { } } }, 450); return; }   // hors cadre : rendu immédiat, puis tout à zéro
        if (o.exS) { const S = o.exS; o.exS = null; S.forEach(g => g()); }
        else { w.__LENT = .001; w.__LENT_MS = 1; ouvre(); setTimeout(() => { if (o.tourE === tk) { try { zeroE().forEach(g => g()); } catch (e) { } } }, 150); }   // arrivé directement sur la planche : on prépare et on lance
        return; }
      /* tout est remis à ZÉRO (la page est encore hors du cadre) ; rend la liste de ce qu'il faudra lancer à l'arrivée */
      const zero = () => { const c = carte(), S = []; if (!c) return S; const vus = new Set();
        if (o.vue[0] === 'barriers') [...c.querySelectorAll('[data-w]')].forEach(b => { const rang = b.closest('tr,li') || b.parentElement.parentElement.parentElement;   /* planche 19 : barres, pourcentages et sessions, tous en même temps */
          b.style.transition = 'none'; b.style.width = '0'; S.push(() => { b.style.transition = `width ${3 * RAL}s cubic-bezier(.3,0,.2,1)`; b.style.width = b.dataset.w + '%'; });
          nombres(rang).concat([...rang.querySelectorAll('.br-sig-n')]).forEach(n => { if (!vus.has(n)) { vus.add(n); S.push(compte(n, 3000 * RAL)); } }); });
        if (o.vue[0] === 'audience') [...c.querySelectorAll('.cluster')].forEach(g => { const n = g.querySelector('.cl-share'), a = g.querySelector('.cl-ring circle:nth-of-type(2)'); if (n) S.push(compte(n, 2800 * RAL));   /* planche 20 : les pourcentages et le trait de leur rond */
          if (a) { const but = a.getAttribute('stroke-dashoffset'), tour = a.getAttribute('stroke-dasharray'); a.style.transition = 'none'; a.style.strokeDashoffset = tour; S.push(() => { a.style.transition = `stroke-dashoffset ${2.8 * RAL}s cubic-bezier(.22,.6,.36,1)`; a.style.strokeDashoffset = but; }); } });
        return S; };
      const tour = (o.tour = (o.tour || 0) + 1), si = fn => () => { if (o.tour === tour) fn(); };
      /* (Romain, 2026-12-17) PAS d'animation sur les autres pages du dashboard, seulement sur la première : elles sont prêtes hors du cadre, dans leur état final, et ne bougent plus */
      if (phase === 'prep') { ouvre(); setTimeout(si(() => { va(); o.ouverte = true; }), 700); return; }
      if (!o.ouverte) { ouvre(); setTimeout(si(va), 700); o.ouverte = true; } return;   /* AVANT l'arrivée : la bonne vue, la bonne partie, tout à zéro. Rien ne change plus pendant que la page entre */
      const part = () => { va(); const S = zero(); setTimeout(si(() => S.forEach(g => g())), 60);
        /* page des actions : le dégradé vert (classe rx-top du dashboard) passe de l'action 01 à la 02 puis à la 03 */
        if (o.vue[0] === 'actions') [1, 2, 3].forEach((n, k) => setTimeout(si(() => { doc.querySelectorAll('.rx-item').forEach(x => x.classList.remove('rx-top')); const c = doc.getElementById('rec-' + n); c && c.classList.add('rx-top'); }), (400 + 900 * k) * RAL)); };
      if (o.ouverte) part(); else { ouvre(); setTimeout(si(part), 700); o.ouverte = true; }
    } catch (e) { } }
  scene.insertBefore(pages, $('suite'));
  /* planche 23 : le logo Visit Qatar et « Experience » ; planche 24 : le logo Cinco */
  const fin = document.createElement('div'); fin.id = 'fin18'; fin.style.cssText = 'position:absolute;inset:0;visibility:hidden';
  fin.innerHTML = `<img id="logo23" src="assets/logo_visit_qatar_couleur.png" alt="" style="position:absolute;left:994px;top:359px;width:620px;opacity:0">
    <p id="exp23" style="position:absolute;left:804px;top:697px;width:1000px;margin:0;font:400 80px/1.05 VQ,Arial,sans-serif;letter-spacing:-1px;text-align:center;color:#054554">${[...'Experience'].map(l => `<span style="display:inline-block;opacity:0">${l}</span>`).join('')}</p>
    <img id="cinco24" src="assets/logo_cinco_noir.png" alt="" style="position:absolute;left:760px;top:495px;width:400px;height:90px;opacity:0">`;
  scene.insertBefore(fin, $('suite'));
  const logo = fin.querySelector('#logo23'), exp = fin.querySelector('#exp23'), expL = [...exp.children], cinco = fin.querySelector('#cinco24');
  const titre = [...document.querySelectorAll('#titre17 span')], tunnel = $('tunnel');
  /* l'ÉVENTAIL DU STORYBOARD (planche « dashboard-pages ») : les pages en volume au même angle que le téléphone de gauche, chacune sortie devant la précédente et décalée vers la droite */
  const EV = { rz: 3, rx: 3, ry: -20, k: .617, dx: -217, dy: 71, dz: 84 };   /* en miroir : même angle que le téléphone de gauche, chaque page décalée vers la gauche */
  const arrive = (el, f, t0, d) => { el.style.opacity = C.fondu(borne((f - t0) / 6, 0, 1)); el.style.transform = `translateY(${(d / 100 * cles(f - t0, [[0, 100], [15, 0, C.texte]])).toFixed(2)}px)`; };

  function FIN18(f) {
    const la = f >= T18 - 10;
    if (scene.scrollLeft || scene.scrollTop) scene.scrollLeft = scene.scrollTop = 0;   // garde-fou : la scène ne défile jamais
    pages.style.visibility = fin.style.visibility = la ? 'visible' : 'hidden';
    if (!la) return;
    /* la planche 17 s'en va : le titre repart vers le haut, le tunnel s'efface */
    titre.forEach((t, i) => { const p = C.elan(borne((f - (T18 - 10) - 3 * i) / 9, 0, 1)); if (p > 0) { t.style.opacity = 1 - p; t.style.transform = `translateY(${(-70 * p).toFixed(2)}px)`; } });
    tunnel.style.opacity = +tunnel.style.opacity * (1 - C.fondu(borne((f - (T18 + 16)) / 40, 0, 1)));   // les discussions restent un peu sur la planche 18 et s'en vont tranquillement, en opacité, quand la page arrive

    /* le téléphone : il revient par la droite (écran d'entrée), reste au bord du cadre, vient à sa place de la planche 23, s'en va à la fin */
    const x = cles(f, [[T18 - 4, -700], [T18 + 30, XT, C.cam], [TD, XT], [TD + 32, 504, C.cam],   /* il prend sa place pendant que les pages rentrent dedans */ [T24 - 8, 504], [T24 + 18, -700, C.in100]]);   /* (Romain, 2026-12-16) départ à 100 % d'amorti pour le logo, « Experience » et le téléphone */
    const T = f / 24, y = 540;   /* (client, 2026-12-16) le téléphone ne flotte PLUS */
    $('suite').style.visibility = x > -690 ? 'visible' : 'hidden';
    I.boite.style.transform = `translate(${(x - 450).toFixed(2)}px,${(y - 520).toFixed(2)}px) scale(1.12)`;
    I.tel.style.transform = `rotateZ(-3deg) rotateX(3deg) rotateY(20deg)`;
    I.ombre.style.transform = 'translateZ(-90px) translate(-46px,44px)';
    I.ECRANS.forEach((e, i) => { e[3].style.opacity = i ? 0 : 1; }); I.feed.style.opacity = 0; I.ligne.style.opacity = 0;

    /* les pages : chacune arrive par la gauche et recouvre la précédente (et son dashboard se met à vivre) ; puis l'éventail du storyboard ; puis elles partent dans le téléphone */
    const ev = C.cam(borne((f - TE) / 48, 0, 1));   /* mouvement plus long */
    P.forEach((p, i) => {
      const av = i ? 130 : 52;   /* les pages de derrière se préparent plus tôt (5 s) : les animations propres du dashboard sont finies avant qu'on les voie */ if (f < p.t - av) { p.prep = false; p.ouverte = false; } else if (!p.prep && f < p.t - 2) { p.prep = true; lance(p, 'prep'); }   // la page se prépare 2 s avant d'entrer
      const tj = p.t + (i ? 48 : 30);   /* (Romain, 2026-12-17) l'animation de la page part APRÈS son arrivée (et après l'ouverture de l'éventail pour les pages de derrière) */ if (f < tj) p.joue = false; else if (!p.joue && f < tj + 20) { p.joue = true; lance(p, 'joue'); }
      const r = 3 - i, a = i ? 1 : C.pop(borne((f - p.t) / 44, 0, 1)),   /* arrivée très amortie : 100 % à l'arrivée */ t0 = TD + 3 * i, s = C.elan(borne((f - t0) / 20, 0, 1)), e = ev * (1 - s);   // la page du dessus part la première
      const dx = 1500 * (1 - a) + ((r - 1.5) * EV.dx + 54) * e + (x - (X0 + L / 2)) * s, dy = (r - 1.5) * EV.dy * e + 20 * s, k = (1 - (1 - EV.k) * ev) * (1 - .8 * s);
      p.im.style.opacity = f < p.t ? 0 : (i ? C.fondu(borne((f - TE) / 40, 0, 1)) : 1) * (1 - C.fondu(borne((f - t0 - 12) / 8, 0, 1)));   /* les pages de derrière (et leurs ombres) apparaissent doucement pendant l'éventail */
      p.im.style.transform = `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,${(r * EV.dz * e + r * .5).toFixed(1)}px) rotateZ(${(EV.rz * e).toFixed(3)}deg) rotateX(${(EV.rx * e).toFixed(3)}deg) rotateY(${(EV.ry * e).toFixed(3)}deg) scale(${k.toFixed(4)})`;
    });

    /* planche 23 : le logo arrive de bas en haut, puis « Experience » ; planche 24 : ils s'en vont, le logo Cinco arrive */
    /* ils restent une seconde de plus, puis ON OUVRE : Visit Qatar part à gauche en même temps que le téléphone part à droite, « Experience » juste après ; Cinco passe au milieu */
    arrive(logo, f, T23 + 2, 140); exp.style.opacity = 0;   /* V3 (client, 2026-12-17) : plus de mot « Experience » sous le logo ; le logo est recentré en hauteur (top 359) */   /* (client, 2026-12-16) « Experience » arrive en UN SEUL MOT, plus lettre par lettre */   /* « Experience » arrive LETTRE PAR LETTRE (Romain, 2026-12-15) */
    [[logo, T24 - 8], [exp, T24 - 1]].forEach(([el, t]) => { const q = C.in100(borne((f - t) / 24, 0, 1)); if (q > 0) { el.style.transform = `translateX(${(1300 * q).toFixed(1)}px)`; el.style.opacity = 1 - C.fondu(borne((f - t - 14) / 8, 0, 1)); } });
    arrive(cinco, f, T24 + 14, 100);
  }
  const suite = window.SUITE;
  window.SUITE = F => { suite(F); FIN18(F); };
  window.FIN_INFO = { T18, T19, T20, T21, T22, T23, T24, TFIN };
  FILM.va(FILM.image);
})();
