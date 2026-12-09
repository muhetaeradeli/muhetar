// THE PLAYER: turns the plan into one continuous list of shots (with the chapter title cards, the two figures and
// the end card added), and draws the shot of any moment, dissolving from the one before.
(function () {
  const U = globalThis.U, G = globalThis.G, K = globalThis.K, SC = globalThis.SCORE, GR = globalThis.GR, BG = globalThis.BG, OV = globalThis.OV, H = globalThis.GH;
  const { clamp, lerp, ease } = U;
  const { line: L, scenes: SCN, names, ev, figs } = SC;
  const { IMG } = K;
  const W = G.W, HH = G.H;
  const { CX, CY, TOP, BOT, CREAM, GOLD, PALE, NAVY, INK } = GR;
  const { at, end, win, glowLine, caps, big, small, wrap, hornsGeo, circlePts, star } = H;
  const uu = (t, a, b) => K.u(t, a, b), io = (t, a, b) => K.io(t, a, b);
  const { E, CARD, mv } = globalThis.FILM_PLAN;

  // a chapter's title card: the heading of the text over a blurred photograph
  const cardPainter = (scene) => (c, t, sh) => {
    const sc = SCN[scene], img = CARD[scene] || 'c_pattern', b = H.blurred(img, 10);
    if (b) G.kenBurns(c, b, 0, TOP, W, BOT - TOP, t, sh.start - 1, sh.end + 2, { from: { zoom: 1.15, x: 0.5, y: 0.5 }, to: { zoom: 1.3, x: 0.5, y: 0.5 } });
    c.fillStyle = sc.kind === 'part' ? 'rgba(6,12,30,0.68)' : 'rgba(6,12,30,0.58)'; c.fillRect(0, 0, W, HH);
    const t0 = sh.start + 0.2, part = sc.kind === 'part', size = part ? 62 : 56;
    const lines = wrap(c, sc.title.toUpperCase(), 1500, size, 800);
    const y0 = CY - (lines.length - 1) * size * 0.62 + (part ? 20 : 0);
    if (part) { if (sc.part) K.text(c, sc.part, CX, y0 - 110, { size: 44, weight: 800, color: GOLD, spacing: 6, alpha: uu(t, t0, t0 + 0.6), shadow: 14 }); K.shanyrak(c, CX, y0 - (sc.part ? 190 : 120), 34, GOLD, 2.5, t * 0.08); }
    lines.forEach((ln, i) => K.track(c, ln, CX, y0 + i * size * 1.24, t, t0 + i * 0.15, { size, weight: 800, spacing: 3, wide: 22, shadow: 26 }));
    const u = K.out(t, t0 + 0.3, t0 + 1.6), ry = y0 + (lines.length - 1) * size * 1.24 + 62;
    K.rect(c, CX - 180 * u, ry, 360 * u, 3, GOLD);
  };
  // the two figures of the text, rebuilt as moving diagrams
  const FIG = {
    4: { title: 'ДӘСТҮРЛІ ҚАЗАҚ ДҮНИЕТАНЫМЫНДАҒЫ УАҚЫТ ПЕН КЕҢІСТІК', center: ['УАҚЫТ ПЕН КЕҢІСТІК ЖҮЙЕСІ', 'табиғат • қоғам • қоныс • қолөнер'], caption: 'Сызба 4. Дәстүрлі дүниетанымдағы уақыт пен кеңістіктің ұйымдастырылуы',
      boxes: [['ТАБИҒИ ЖӘНЕ АСТРОНОМИЯЛЫҚ УАҚЫТ', ['таң, сәске, тал түс, бесін, ақшам, түн', 'Күн мен жарық өзгерісі арқылы уақыт', 'Ай, Темірқазық, Жетіқарақшы, Үркер', 'аспан денелері арқылы уақыт пен бағыт', 'сапар мен шаруашылықты жоспарлау']],
        ['МАУСЫМДЫҚ ЖӘНЕ ШАРУАШЫЛЫҚ УАҚЫТ', ['көктеу, жайлау, күзеу, қыстау', 'төлдеу, көшу, мал жинау, қысқа дайындық', 'жүн қырқу, шөп шабу, тері илеу, киіз басу', 'шикізатты маусымға сай жинау, өңдеу', 'табиғи өзгеріс пен еңбектің бірлігі']],
        ['ҚОНЫС, ЖОЛ ЖӘНЕ БАҒЫТ ЖҮЙЕСІ', ['су, жайылым, жер бедері, ауа райы', 'көшу жолы, сауда, хабар алмасу', 'Күн, жұлдыз, өзен арқылы бағыт табу', 'күншығыс, күнбатыс, жоғары, төмен', 'жер-су атаулары — кеңістік жады']],
        ['КИІЗ ҮЙ ЖӘНЕ ӘЛЕУМЕТТІК КЕҢІСТІК', ['төр, босаға, табалдырық', 'ішкі және сыртқы кеңістік', 'орын тәртібі: жас пен мәртебе', 'қонақ, демалыс, қолөнер аймағы', 'кеңістік арқылы қатынасты реттеу']],
        ['ҒҰРЫПТЫҚ, ӘЛЕУМЕТТІК, ТАРИХИ УАҚЫТ', ['бесікке салу, тұсаукесер, үйлену, ас беру', 'балалықтан ақсақалдыққа дейін', 'әр кезеңге тән киім, әшекей, міндет', 'шежіре — ұрпақтар реті', 'жеті ата мен әулеттік жад']],
        ['ҚОЛӨНЕР ЖӘНЕ ҚАЗІРГІ ЭТНОДИЗАЙН', ['материалды қолайлы маусымда дайындау', 'пішін — табиғи орта мен қызметке сай', 'уақыт — ырғақ пен қайталану', 'кеңістік — орталық, жиек, бағыт', 'табиғи материал, мобильді құрылым']]] },
    5: { title: 'ШЕКСІЗДІК СИМВОЛДАРЫН ЗАМАНАУИ ЭТНОДИЗАЙНҒА БЕЙІМДЕУ', center: ['ШЕКСІЗДІК СИМВОЛЫН БЕЙІМДЕУ', 'мағына • модуль • қызмет • технология'], caption: 'Сызба 5. Шексіздік символдарын этнодизайнға бейімдеу жүйесі',
      boxes: [['БЕЙІМДЕУ ЖӘНЕ ДЕРЕККӨЗДІ ЗЕРТТЕУ', ['мағынасы мен құрылымын сақтау', 'жаңа өнім қызметіне бейімдеу', 'көшіруді авторлық шешіммен алмастыру', 'музей, еңбек, каталог, фото', 'кезең, аймақ, материал, қызмет']],
        ['КОМПОЗИЦИЯЛЫҚ ӨЗЕК ЖӘНЕ ӨРНЕК ТҮРЛЕРІ', ['модуль, ырғақ, симметрия, бағыт', 'өлшем, аралық, бұрылу, түйісу', 'шеңберлік және үзіліссіз құрылым', '«бітпес», «шет ою», «төртқұлақ»', 'шиыршық, мүйіз тәрізді иілімдер']],
        ['СТИЛИЗАЦИЯ, ТҮС ЖӘНЕ МАТЕРИАЛ', ['ықшамдау, геометриялау, масштабтау', 'фрагменттеу, абстракциялау', 'танымдық белгі мен мәдени сипат', 'түс үйлесімі мен контраст', 'киіз, мата, ағаш, металл қасиеті']],
        ['ҚОЛДАНЫЛУ САЛАЛАРЫ', ['киім: кесте, тігіс, пішім сызығы', 'интерьер: қабырға, жиһаз, жарық', 'графика: логотип, қаптама, стиль', 'цифрлық орта: анимация, интерфейс', 'масштаб пен қызметтің сәйкестігі']],
        ['ЗАМАНАУИ ТЕХНОЛОГИЯЛАР', ['параметрлік, генеративтік жобалау', 'модуль өлшемі мен қайталану', 'бұрылу бұрышы мен аралық', 'ЖИ көмегімен нұсқалар іздеу', 'дерекпен, түпнұсқамен тексеру']],
        ['ЭТИКА, АЛГОРИТМ ЖӘНЕ БАҒАЛАУ', ['шығу тегі, мағынасы, авторлық құқық', 'қасиетті белгіні орынсыз қолданбау', 'мақсат → зерттеу → талдау → стилизация', 'материал → прототип → тексеру', 'қызмет, тұтастық, сәйкестік']]] },
  };
  // a whole photograph, uncropped (shots marked full: true, at the teacher's request: the full picture, not a piece of
  // it): fitted inside the frame over a dimmed, blurred copy of itself, with a slow push that never cuts it
  const fullPhoto = (c, img, t, k0, k1) => {
    const h = BOT - TOP, fit = Math.min(W / img.width, h / img.height), cov = Math.max(W / img.width, h / img.height) * 1.08;
    c.save(); c.beginPath(); c.rect(0, TOP, W, h); c.clip();
    c.filter = `blur(${Math.round(36 * (G.scale || 1))}px) brightness(0.45)`;
    c.drawImage(img, CX - img.width * cov / 2, TOP + h / 2 - img.height * cov / 2, img.width * cov, img.height * cov);
    c.filter = 'none';
    const z = lerp(0.95, 1.0, ease.inOutQuad(clamp((t - k0) / (k1 - k0)))), w2 = img.width * fit * z, h2 = img.height * fit * z;
    c.drawImage(img, CX - w2 / 2, TOP + h / 2 - h2 / 2, w2, h2);
    c.restore();
  };
  // the end: the title and the makers, on a plain dark ground (its photograph was removed at the teacher's request)
  const endPainter = (c, t, sh) => {
    c.fillStyle = K.grad(c, 0, TOP, 0, BOT, [[0, '#141A30'], [1, '#0B0D16']]); c.fillRect(0, 0, W, HH);
    c.fillStyle = `rgba(0,0,0,${0.66 * io(t, ev.fin - 0.4, ev.fin + 1.2)})`; c.fillRect(0, 0, W, HH);
    K.alpha(c, uu(t, ev.fin, ev.fin + 1.0), () => { K.shanyrak(c, CX, 230, 44, GOLD, 3, t * 0.08); K.text(c, 'ШЕКСІЗДІК ПЕН МӘҢГІЛІК', CX, 330, { size: 66, weight: 800, spacing: 5, shadow: 24 }); K.rect(c, CX - 200, 374, 400, 2, GOLD); });
    // the makers of the film (no photo credits on the end card, by request)
    K.text(c, 'ОРЫНДАҒАНДАР', CX, 432, { size: 20, weight: 600, spacing: 4, color: GOLD, alpha: uu(t, ev.fin + 0.8, ev.fin + 1.6) });
    ['Әділ Мұхтар', 'Сәлімгерей Қарақат'].forEach((s, i) => K.text(c, s, CX, 486 + i * 52, { size: 38, weight: 700, shadow: 18, alpha: uu(t, ev.fin + 1.0 + i * 0.2, ev.fin + 1.8 + i * 0.2) }));
  };

  // ---------- the shot list ----------
  const shots = [];
  const planned = new Set(E.map((e) => e.at));
  E.forEach((e, order) => {
    const l = L[e.at]; if (!l || (e.ifCut && L[e.ifCut])) return; // ifCut: a stand-in used only when that line is cut
    const base = e.word ? at(e.at, e.word) : l.t;
    shots.push({ ...e, id: e.at, start: base - (e.lead ?? 0.45), fade: e.fade ?? 1.0, order });
  });
  // a title card for every chapter whose heading has no entry of its own
  names.forEach((n, i) => {
    const sc = SCN[n], head = sc.lines.find((l) => l.kind === 'heading');
    if (!head || planned.has(head.id)) return;
    shots.push({ id: head.id, start: sc.t0 - 0.2, fade: 0.9, paint: cardPainter(n), order: -1000 + i });
  });
  figs.forEach((f) => shots.push({ id: null, start: f.t - 0.6, fade: 1.0, paint: GR.mindmap(FIG[f.n]), order: 1e5 }));
  shots.push({ id: null, start: ev.fin - 1.4, fade: 1.4, paint: endPainter, order: 2e5 });
  shots.sort((a, b) => a.start - b.start || a.order - b.order);
  shots.forEach((s, i) => { const nx = shots[i + 1]; s.end = nx ? nx.start : SC.DURATION; s.k0 = s.start - 0.3; s.k1 = s.end + (nx ? nx.fade : 1) + 0.3; });

  // ---------- drawing ----------
  function drawShot(c, t, sh) {
    if (sh.paint) sh.paint(c, t, sh);
    else {
      const img = IMG[sh.img];
      if (img && sh.full) { fullPhoto(c, img, t, sh.k0, sh.k1); H.grade(c, sh.warm ?? 0.08, 0.3); }
      else if (img) {
        const [a, b] = sh.mv;
        if (sh.rot) K.cam(c, { rot: (t - sh.k0) * sh.rot }, () => G.kenBurns(c, img, -340, TOP - 340, W + 680, BOT - TOP + 680, t, sh.k0, sh.k1, { from: a, to: b, ease: ease.inOutQuad }));
        else G.kenBurns(c, img, 0, TOP, W, BOT - TOP, t, sh.k0, sh.k1, { from: a, to: b, ease: sh.linear ? (x) => x : ease.inOutQuad });
        H.grade(c, sh.warm ?? 0.08, 0.3);
      } else { c.fillStyle = K.grad(c, 0, TOP, 0, BOT, [[0, '#1B2446'], [1, '#2A1C16']]); c.fillRect(0, 0, W, HH); }
    }
    if (sh.dim) { c.fillStyle = `rgba(6,12,30,${sh.dim})`; c.fillRect(0, 0, W, HH); }
    if (sh.draw) sh.draw(c, t, sh);
  }
  let _sb = null;
  const sbuf = () => {
    const k = G.scale || 1, w = Math.round(W * k), h = Math.round(HH * k);
    if (!_sb || _sb.width !== w || _sb.height !== h) _sb = G.makeCanvas(w, h);
    const x = _sb.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none'; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); x.setTransform(k, 0, 0, k, 0, 0);
    return _sb;
  };
  const find = (t) => { let lo = 0, hi = shots.length - 1, r = 0; while (lo <= hi) { const m = (lo + hi) >> 1; if (shots[m].start <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; };
  globalThis.RUN = (ctx, t) => {
    const i = find(t), s = shots[i], a = i > 0 ? uu(t, s.start, s.start + s.fade) : 1;
    if (a >= 1) { drawShot(ctx, t, s); return; }
    drawShot(ctx, t, shots[i - 1]);
    const b = sbuf(); drawShot(b.getContext('2d'), t, s);
    ctx.save(); ctx.globalAlpha = ease.inOutQuad(a); ctx.drawImage(b, 0, 0, W, HH); ctx.restore();
    // a warm light leak washes across the frame while one photograph dissolves into the next
    if (s.img && shots[i - 1].img) {
      const k = Math.sin(Math.PI * a), h = (i * 0.618) % 1, x = W * (0.1 + 0.8 * h) + (a - 0.5) * 500, y = TOP + (BOT - TOP) * (h > 0.5 ? 0.25 : 0.7);
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = K.radial(ctx, x, y, 0, 900, [[0, `rgba(255,190,110,${0.2 * k})`], [0.45, `rgba(255,130,70,${0.08 * k})`], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, W, HH);
      ctx.restore();
    }
  };
  globalThis.FILM_SHOTS = shots;
})();
