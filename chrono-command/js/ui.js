/* Chrono Command — UI: canvas rendering, command deck, panels, War Council, audio, saving. */
(function () {
  'use strict';
  const CW = window.CW;
  const { LEADER, LEADERS, UNIT, UNITS, ERAS, ROLES, TRAITS, CLASSES, DOC, DOCTRINES, RARITY } = CW;
  const NERA = ERAS.length;
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = CW.fmt;
  const S = () => CW.state();
  const FW = CW.FIELD.W;
  const FH = CW.FIELD.H;

  let started = false;
  let tab = 'army';
  let modalKind = null;
  let picker = null;
  let cArm = null; // a War Council team spot tapped once, waiting for the second tap
  let lastSig = '';
  let deckSig = '';

  // ------------------------------------------------------------ names
  const NICK = {
    fdr: 'FDR', jfk: 'JFK', mlk: 'MLK', troosevelt: 'Teddy Roosevelt', mansa_musa: 'Mansa Musa', ho_chi_minh: 'Ho Chi Minh',
    kim_il_sung: 'Kim Il Sung', elizabeth2: 'Elizabeth II', elizabeth1: 'Elizabeth I', wilhelm: 'Kaiser Wilhelm', sun_tzu: 'Sun Tzu',
    vlad: 'Vlad Dracula', qin: 'Qin Shi Huang', genghis: 'Genghis Khan', che: 'Che Guevara', degaulle: 'De Gaulle', kirk: 'Charlie Kirk',
    mobutu: 'Mobutu', alien: 'Alien Overlord', wraith: 'Time Wraith', void: 'Void Emperor', exterminator: 'Exterminator', caveman: 'The Caveman',
  };
  function short(id) {
    if (NICK[id]) return NICK[id];
    const n = LEADER[id].name.replace(/^The /, '');
    if (n.includes(' the ')) return n.split(' the ')[0];
    return n.length <= 15 ? n : n.split(' ').slice(-1)[0];
  }
  CW.short = short;
  // what Nib Nub calls each leader: a nickname of his own, or the one history gave them. Leaders behind mass killings
  // and dictatorships get no jokes and no nicknames, just their name.
  const NIBNAME = {
    neanderthal: ['Chiefy', 'Chief Bonk-a-Lot', 'Mister Bear Hat', 'the Big Hairy Boss'],
    firekeeper: ['Ka-Boom', 'Hot Hands Ka', 'Sir Toasty Fingers', 'Ka the Campfire'],
    mammothmother: ['Mama Tusks', 'the Tusk Queen', 'Mammoth Mama', 'the Queen of the Fluffies'],
    caveman: ['Rocky', 'Clubby', 'Captain Cave'],
    otzi: ['Icy Otzi', 'Mister Freeze-Dried', 'Otzi Popsicle'],
    sun_tzu: ['Sunny', 'Professor Tzu', 'Sun-Sun', 'the Art of Snore'],
    leonidas: ['Leo', 'Leo the Loud', 'Shouty Leo', 'the Three-Hundred Guy'],
    gilgamesh: ['Gilgy', 'Gil the Thrill', 'Big Gil'],
    sargon: ['Sargy', 'Sargon-a-roo'],
    hammurabi: ['Hammy', 'Hammurabbit', 'the Rule-Writer'],
    hatshepsut: ['Hatty', 'Queen Hat-Shep', 'Hatshepsuit'],
    ramesses: ['Rammy', 'Ram-Ram', 'Ramses the Statue-Builder'],
    nebuchadnezzar: ['Nebby', 'King Nebs', 'Neb-u-cool'],
    cyrus: ['Cy', 'Cy-Guy', 'Cyrus the Very Nice'],
    spartacus: ['Sparty', 'Spartacool'],
    alexander: ['Alex', 'Al the Great', 'Alexander the Great-ish'],
    ashoka: ['Ashy', 'Ashoka the Kind'],
    hannibal: ['Hanni', 'Elephant Guy', 'Hannibal of the Elephants'],
    scipio: ['Skippy', 'Scip'],
    vercingetorix: ['Vercy', 'Mister Too-Many-Letters', 'Vercinge-what-ix'],
    caesar: ['Big Julie', 'Jules', 'Salad Caesar'],
    cleopatra: ['Cleo', 'Cleo-Cleo', 'the Queen of the Nile'],
    boudica: ['Boo', 'Boudica the Bold'],
    attila: ['Atti', 'Attila the Hon', 'Attila the Fun'],
    arthur: ['Art', 'King Artie', 'Sir Round-Table'],
    charlemagne: ['Chuck the Great', 'Charlie-magne'],
    ragnar: ['Raggy', 'Ragnar Loud-brok'],
    ivar: ['Ivar the Wobbly', 'Squishy Ivar'],
    alfred: ['Alfie', 'Alfred the Baker'],
    erik: ['Red Erik', 'Erik the Very Red'],
    brianboru: ['Bri', 'Brian Boru-ru-ru'],
    cnut: ['King Splashy', 'Cnutty'],
    william: ['Willy the Conqueror', 'Billy Conquers'],
    harald: ['Hard Harald', 'Harry Hardrada'],
    elcid: ['the Cid', 'Cid the Kid'],
    saladin: ['Salad-in', 'Sal'],
    richard: ['Ricky Lionheart', 'Rich the Lionheart'],
    genghis: ['Genghy', 'the Big Khan', 'Genghis Can-Do'],
    kublai: ['Kubby', 'Khan Junior', 'Kublai Can'],
    wallace: ['Wally', 'Braveheart Wally'],
    mansa_musa: ['Moneybags Musa', 'Mansa Mega-Rich'],
    joan: ['Joanie', 'Saint Joanie'],
    mehmed: ['Memo', 'Mehmed the Wall-Breaker'],
    suleiman: ['Sully', 'Suleiman the Marvellous'],
    nobunaga: ['Nobu', 'Nobu-nana'],
    akbar: ['Akky', 'Akbar the Grand'],
    elizabeth1: ['Good Queen Bess', 'Bess', 'Lizzy One'],
    tokugawa: ['Toku', 'Patient Tokugawa'],
    gustavus: ['Gus', 'Gus-Gus'],
    peter: ['Pete the Great', 'Tall Pete'],
    frederick: ['Old Fritz', 'Fritz'],
    catherine: ['Cathy', 'Cathy the Great'],
    washington: ['G-Wash', 'Georgie Cherry-Tree'],
    toussaint: ['Tous', 'the Opener'],
    napoleon: ['Boney', 'Napo', 'Little Boney'],
    nelson: ['Horry', 'Nelson of the Sea'],
    shaka: ['Shaka-laka', 'Big Shaka'],
    bolivar: ['Simon Says', 'Bolly'],
    garibaldi: ['Garibaldi Biscuit', 'the Hero of Two Worlds'],
    lincoln: ['Honest Abe', 'Abe', 'Tall Abe'],
    tubman: ['General Tubman', 'Harriet the Brave'],
    grant: ['Unconditional Surrender Grant', 'Granty'],
    bismarck: ['the Iron Chancellor', 'Bizzy'],
    victoria: ['Vicky', 'the Grandmother of Europe'],
    troosevelt: ['Teddy', 'Teddy Bear-sevelt'],
    wilhelm: ['Kaiser Bill', 'Willy Two'],
    gandhi: ['Bapu', 'the Peaceful One'],
    churchill: ['Winnie', 'Winnie the Bulldog'],
    fdr: ['FDR', 'Frankie R'],
    rommel: ['the Desert Fox'],
    patton: ['Old Blood and Guts', 'Georgie Patton'],
    eisenhower: ['Ike', 'I-Like-Ike'],
    zhukov: ['Marshal Victory', 'Zhuky'],
    macarthur: ['Mac', 'General Corncob Pipe'],
    ho_chi_minh: ['Uncle Ho'],
    degaulle: ['Le Grand Charles', 'Charlie de G'],
    jfk: ['JFK', 'Jack'],
    mlk: ['Dr. King'],
    thatcher: ['the Iron Lady', 'Maggie'],
    reagan: ['the Gipper', 'Ronnie'],
    gorbachev: ['Gorby'],
    mandela: ['Madiba'],
    obama: ['No-Drama Obama', 'Barry'],
    elizabeth2: ['Lilibet', 'Queenie'],
    trump: ['The Donald'],
    zelensky: ['Ze', 'President Ze'],
    exterminator: ['Exter-Mate', 'Mister Laser Eyes'],
    synth: ['Synthy', 'the Beep-Boop Queen'],
    neonshogun: ['Neon Nobu', 'Shiny Shogun'],
    alien: ['Uncle Antenna', 'Not-Nib-Nub', 'the Other Alien'],
    overmind: ['Big Brain', 'Over-Mindy'],
    admiral: ['Vexy', 'Admiral Vexed'],
    warlord: ['Marsy', 'the Red Planet Grump'],
    moonking: ['Moony', 'the King of Cheese'],
    empress: ['Starry', 'the Twinkle Empress'],
    hive: ['Queen Buzz', 'the Buzz Queen'],
    archon: ['Archy', 'the Arch-Grump'],
    cosmickhan: ['Space Genghis', 'the Comet Khan'],
    devil: ['Mister Horns', 'Devvy', 'Old Pointy-Tail'],
    santa: ['Santy', 'Mister Ho-Ho', 'the Jolly Fellow'],
    wraith: ['Spooky Time', 'the Clock Ghost'],
    void: ['Voidy', 'Emperor Nothing-at-All'],
    god: ['the Big Boss Upstairs', 'the Boss of Everything'],
  };
  const GRIM_ALSO = ['robohitler', 'tojo', 'lenin', 'castro', 'che', 'chavez', 'tito', 'kirk'];
  const grim = (id) => GRIM_ALSO.includes(id) || (LEADER[id].cls === 'tyrant' && LEADER[id].era <= 10);
  // the no-jokes leaders go by their surname (Korean names stay whole, as they are always written)
  const GRIM_NAME = { mobutu: 'Mobutu', qin: 'Qin', polpot: 'Pol Pot', ivan: 'Ivan', vlad: 'Vlad', che: 'Che', robohitler: 'Robo Hitler', saddam: 'Saddam', mao: 'Mao', tito: 'Tito', kim_il_sung: 'Kim Il Sung', kim_jong_il: 'Kim Jong Il', kim_jong_un: 'Kim Jong Un' };
  function nibName(id, not) {
    if (grim(id)) return GRIM_NAME[id] || LEADER[id].name.split(' ').slice(-1)[0];
    const list = (NIBNAME[id] || [short(id)]).filter((n) => n !== not);
    return list.length ? list[Math.floor(Math.random() * list.length)] : short(id);
  }
  CW.nibName = nibName;
  const fmtYear = CW.fmtYear;
  const stars = (n) => (n ? '<span class="stars">' + '*'.repeat(n) + '</span>' : '');

  // ------------------------------------------------------------ attributes
  // a leader's always-on attributes as list rows: name, then what it does in plain words
  function attrRows(lid, idxs, k) {
    return idxs.map((i) => `<li><b>${esc(CW.attr(lid, i).name)}</b><span>${esc(CW.attrText(lid, i, k))}</span></li>`).join('');
  }
  const KIND = { barrage: 'Barrage', charge: 'Charge', snipe: 'Snipe', rally: 'Rally', fortify: 'Fortify', heal: 'Heal', revive: 'Revive', stun: 'Stun', terror: 'Terror', inferno: 'Inferno', tribute: 'Tribute', reinforce: 'Reinforce', execute: 'Execute', drain: 'Drain', shield: 'Shield' };
  const nfmt = (n) => Math.floor(n).toLocaleString('en-US');
  // each kind of special move has its own little pixel icon
  const kicon = (t, cls) => `<img class="ki${cls ? ' ' + cls : ''}" src="img/kinds/${t}.png" alt="">`;
  const pips = (lid) => '<span class="pips" title="Prestige ' + CW.prestige(lid) + ' of 2">' + [1, 2].map((i) => `<i class="${CW.prestige(lid) >= i ? 'on' : ''}"></i>`).join('') + '</span>';
  // a leader's three specials: the equipped one, the others they've unlocked, and what it takes to unlock the rest
  function specialRows(lid, mine) {
    const rank = CW.prestige(lid);
    const goals = CW.PRESTIGE[lid];
    return CW.specials(lid)
      .map((sp, i) => {
        const head = `<b>${kicon(sp.t)}${esc(sp.name)}</b><em>${KIND[sp.t]} · ${sp.cost}% meter</em><span>${esc(CW.specialText(sp))}</span>`;
        if (sp.unlocked) {
          const act = !mine ? '' : sp.equipped ? '<span class="eqd">Equipped</span>' : `<button class="btn ghost sm" data-act="eqsp" data-id="${lid}" data-i="${i}">Equip</button>`;
          return `<li class="${sp.equipped && mine ? 'on' : ''}"><div>${head}</div>${act}</li>`;
        }
        const g = goals[i - 1];
        const open = CW.prestigeUnlocked();
        const next = i - 1 === rank && open;
        const have = next ? Math.min(g[1], CW.statVal(lid, g[0])) : 0;
        const ready = next && mine && have >= g[1];
        const when = !open ? ' (opens after the main story)' : i - 1 === rank ? '' : ' (after prestige ' + (i - 1) + ')';
        const goal = `<small class="goal">Prestige ${i}: ${esc(CW.goalTextFor(g[0], g[1]))}${when}</small>` +
          (next ? `<span class="gbar"><i data-gbar="${lid}" style="width:${((100 * have) / g[1]).toFixed(1)}%"></i></span><small class="gnum" data-gnum="${lid}">${nfmt(have)} / ${nfmt(g[1])}</small>` : '');
        return `<li class="lock"><div>${head}${goal}</div>${ready ? `<button class="btn sm" data-act="prestige" data-id="${lid}">Prestige</button>` : '<span class="lk">Locked</span>'}</li>`;
      })
      .join('');
  }
  // live progress numbers for prestige goals already on screen
  function updateGoals(root) {
    root.querySelectorAll('[data-gnum]').forEach((n) => {
      const gl = CW.prestigeGoal(n.dataset.gnum);
      if (gl) setText(n, nfmt(gl.have) + ' / ' + nfmt(gl.n));
    });
    root.querySelectorAll('[data-gbar]').forEach((n) => {
      const gl = CW.prestigeGoal(n.dataset.gbar);
      if (gl) setW(n, gl.have / gl.n);
    });
  }

  // ------------------------------------------------------------ audio
  const SFX = (() => {
    let ctx = null;
    const last = {};
    function ensure() {
      if (!ctx) {
        try {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
          ctx = null;
        }
      }
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    }
    function tone(f, d, type, v, slide, delay) {
      const st = S();
      if (!ctx || !st || !st.sound) return;
      try {
        const t = ctx.currentTime + (delay || 0);
        const o = ctx.createOscillator();
        const gn = ctx.createGain();
        o.type = type || 'square';
        o.frequency.setValueAtTime(f, t);
        if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
        gn.gain.setValueAtTime(v || 0.04, t);
        gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(gn);
        gn.connect(ctx.destination);
        o.start(t);
        o.stop(t + d + 0.03);
      } catch (e) {}
    }
    function noise(d, v) {
      const st = S();
      if (!ctx || !st || !st.sound) return;
      try {
        const n = Math.floor(ctx.sampleRate * d);
        const buf = ctx.createBuffer(1, n, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const src = ctx.createBufferSource();
        const gn = ctx.createGain();
        src.buffer = buf;
        gn.gain.value = v;
        src.connect(gn);
        gn.connect(ctx.destination);
        src.start();
      } catch (e) {}
    }
    function play(name) {
      if (!ctx) return;
      const now = performance.now();
      const gap = { hit: 90, coin: 110, crit: 140, tap: 45, boom: 120 }[name] || 0;
      if (gap && now - (last[name] || 0) < gap) return;
      last[name] = now;
      switch (name) {
        case 'hit': tone(160 + Math.random() * 60, 0.05, 'square', 0.012, 0.6); break;
        case 'crit': tone(520, 0.08, 'square', 0.025, 0.5); break;
        case 'boom': noise(0.25, 0.05); tone(90, 0.25, 'triangle', 0.05, 0.5); break;
        case 'coin': tone(988, 0.05, 'square', 0.015); tone(1319, 0.08, 'square', 0.015, 1, 0.05); break;
        case 'tap': tone(320, 0.05, 'square', 0.025, 0.5); break;
        case 'blip': tone(700 + Math.random() * 260, 0.035, 'triangle', 0.012, 1.15); break;
        case 'cast': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.09, 'square', 0.03, 1, i * 0.05)); break;
        case 'bosscast': [220, 185, 147].forEach((f, i) => tone(f, 0.14, 'sawtooth', 0.035, 1, i * 0.08)); break;
        case 'win': [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.13, 'square', 0.04, 1, i * 0.1)); break;
        case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.18, 'triangle', 0.05, 1, i * 0.13)); break;
        case 'buy': tone(660, 0.05, 'square', 0.025); tone(880, 0.07, 'square', 0.025, 1, 0.04); break;
        case 'era': [392, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.12, 'square', 0.035, 1, i * 0.09)); break;
        case 'divine':
          // a held, bright chord, a rising golden arpeggio over it, then a shower of high sparkles
          [523, 659, 784, 988].forEach((f) => tone(f, 1.6, 'triangle', 0.022));
          [784, 988, 1175, 1568, 1976, 2349].forEach((f, i) => tone(f, 0.22, 'square', 0.022, 1, 0.08 + i * 0.085));
          [3136, 2637, 3520, 2960, 3951, 3136].forEach((f, i) => tone(f, 0.12, 'sine', 0.018, 1, 0.66 + i * 0.07));
          tone(1047, 1.1, 'sine', 0.02, 1, 0.66);
          break;
      }
    }
    return { ensure, play };
  })();

  // ------------------------------------------------------------ canvas
  // The field is drawn on a 768x432 grid (2 device pixels per field unit), which matches the 2x-detail art.
  // The canvas takes the shape of the screen: the field sits at (OX, OY) inside it and the era scene carries on around it
  // (CW.scene in art.js), so the battle fills the screen upright or sideways. Upright, it zooms in a little.
  // The battle is seen from a raised, angled camera: far rows are smaller and higher up (CW.proj in art.js).
  const cv = $('#cv');
  const screenEl = $('#screen');
  const K0 = 2; // canvas pixels per field unit with the camera all the way out (the whole field in view)
  let K = K0; // ...and right now: the camera zooms in on smaller battles (K = K0 x zoom)
  let Z = 1;
  let VW = FW * K0;
  let VH = FH * K0;
  let OX = 0; // where the field sits on the canvas with the camera all the way out
  let OY = 0;
  let CX = 0; // ...and where it sits now
  let CY = 0;
  let safeT = 0; // canvas rows under the top bar, and the first row hidden by the dock
  let safeB = VH;
  const ZMAX = 1.6; // the camera's closest zoom
  const cam = { z: 1, x: 192, y: 156, init: false };
  cv.width = VW;
  cv.height = VH;
  const g = cv.getContext('2d', { alpha: false });
  function resize() {
    const r = screenEl.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) return;
    // fit the 768x432 field into the screen above the dock (upright screens zoom in a little and crop the far sides),
    // then let the canvas cover the rest of the screen at the same scale
    const dock = document.getElementById('dock');
    const d = dock ? dock.getBoundingClientRect().height : 0;
    const z = r.width < r.height ? 1.18 : 1;
    const sc = Math.min((r.width * z) / (FW * K0), Math.max(0.2, r.height - d * 0.8) / (FH * K0));
    let vw = Math.min(Math.round(r.width / sc), FW * K0 * 2.4);
    let vh = Math.min(Math.round(r.height / sc), vw * 3);
    const ox = Math.round((vw - FW * K0) / 2);
    const oy = Math.round((vh - (d / sc) * 0.8 - FH * K0) / 2);
    vw -= vw % 2;
    vh -= vh % 2;
    if (vw !== VW || vh !== VH || ox !== OX || oy !== OY) {
      VW = cv.width = vw;
      VH = cv.height = vh;
      OX = ox;
      OY = oy;
      ground.width = VW;
      ground.height = VH;
      groundOf = null; // repaint the ground at the new size
      ambient.length = 0;
    }
    cv.style.imageRendering = r.width * (window.devicePixelRatio || 1) >= cv.width ? 'pixelated' : 'auto';
    const top = document.querySelector('.top');
    safeT = top ? Math.max(0, (top.getBoundingClientRect().bottom - r.top) / sc) : 0;
    safeB = Math.max(safeT + 40, (vh * sc - d) / sc);
    cam.init = false;
    // banners sit over the battle wherever it is on screen
    screenEl.style.setProperty('--bannerY', (((OY + 150) / VH) * 100).toFixed(1) + '%');
    document.documentElement.style.setProperty('--dockH', Math.round(d) + 'px');
    placeHud();
  }
  // the battle panels sit just under the top bar, however many lines the era name takes
  function placeHud() {
    const tl = document.querySelector('.top .tl');
    const rs = document.querySelector('.top .res');
    if (!tl || !rs) return;
    const h = Math.max(tl.getBoundingClientRect().bottom, rs.getBoundingClientRect().bottom);
    const v = Math.round(h + 8) + 'px';
    if (placeHud._v !== v) document.documentElement.style.setProperty('--topH', (placeHud._v = v));
  }
  addEventListener('resize', () => resize());
  const ro = new ResizeObserver(() => resize());
  ro.observe(screenEl);
  ro.observe(document.getElementById('dock'));
  ro.observe(document.querySelector('.top .tl'));
  let fieldVisible = true;
  try {
    const io = new IntersectionObserver((es) => (fieldVisible = es[es.length - 1].isIntersecting));
    io.observe(screenEl);
  } catch (e) {}
  const q2 = (v) => Math.round(v * K) / K; // snap to the device pixel grid: smooth motion, crisp pixels
  const easeOut = (k) => 1 - (1 - k) * (1 - k);
  const proj = CW.proj;

  // sprites at a few fixed sizes, so a soldier walking towards the camera grows in clean steps instead of shimmering
  const BK = 0.04;
  function sized(img, ds) {
    const b = Math.max(2, Math.round(ds / BK));
    const arr = img._sz || (img._sz = []);
    let c = arr[b];
    if (!c) {
      const k = b * BK;
      c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      x.drawImage(img, 0, 0, c.width, c.height);
      arr[b] = c;
    }
    return c;
  }
  const whiteOf = (c) => c._wh || (c._wh = CW.tinted(c, '#ffffff'));
  function unitImg(q) {
    const flip = (q.side === 'a') !== (q.face > 0);
    const k = flip ? '_s1' : '_s0';
    return q[k] || (q[k] = CW.unitSprite(q.uid, q.side, flip));
  }
  const unitScale = (q, s) => s * 0.9 * (UNIT[q.uid].size || 1);
  const BODY_K = 0.72; // soldiers built from the base body are drawn at this share of its size, times the depth scale
  // base-body frames shrink by keeping the most common colour in each block (outlines win ties), so faces stay readable
  const BBK = 0.06;
  function sizedBody(img, ds) {
    const b = Math.max(4, Math.round(ds / BBK));
    const arr = img._sb || (img._sb = []);
    let c = arr[b];
    if (c) return c;
    const k = b * BBK;
    if (k >= 0.97) return (arr[b] = k > 1.03 ? sized(img, k) : img);
    const sw = img.width;
    const sh = img.height;
    const src = img.getContext('2d').getImageData(0, 0, sw, sh).data;
    const ow = Math.max(1, Math.round(sw * k));
    const oh = Math.max(1, Math.round(sh * k));
    c = document.createElement('canvas');
    c.width = ow;
    c.height = oh;
    const cx = c.getContext('2d');
    const od = cx.createImageData(ow, oh);
    const cnt = new Map();
    for (let oy = 0; oy < oh; oy++)
      for (let ox = 0; ox < ow; ox++) {
        const x0 = Math.floor(ox / k);
        const x1 = Math.max(x0 + 1, Math.floor((ox + 1) / k));
        const y0 = Math.floor(oy / k);
        const y1 = Math.max(y0 + 1, Math.floor((oy + 1) / k));
        cnt.clear();
        let empty = 0;
        let tot = 0;
        for (let y = y0; y < Math.min(sh, y1); y++)
          for (let x = x0; x < Math.min(sw, x1); x++) {
            const i = (y * sw + x) * 4;
            tot++;
            if (src[i + 3] < 128) {
              empty++;
              continue;
            }
            const key = (src[i] << 16) | (src[i + 1] << 8) | src[i + 2];
            const wgt = src[i] + src[i + 1] + src[i + 2] < 150 ? 1.6 : 1;
            cnt.set(key, (cnt.get(key) || 0) + wgt);
          }
        if (empty > tot * 0.55 || !cnt.size) continue;
        let best = 0;
        let bw = -1;
        for (const [key, wgt] of cnt)
          if (wgt > bw) {
            bw = wgt;
            best = key;
          }
        const o = (oy * ow + ox) * 4;
        od.data[o] = best >> 16;
        od.data[o + 1] = (best >> 8) & 255;
        od.data[o + 2] = best & 255;
        od.data[o + 3] = 255;
      }
    cx.putImageData(od, 0, 0);
    return (arr[b] = c);
  }
  // which frame of the base-body animation a fighter shows right now
  const ATK_T = 0.42;
  // the attack animation plays faster for soldiers trained to strike quickly, so every blow gets its full swing
  const atkT = (q) => (q.int ? Math.min(ATK_T, q.int * 0.7) : ATK_T);
  // a hand-made character plays its own moves at their own speeds: the special, its attack, a hit, walking, idling
  function customPose(q, B, t, C) {
    const R = C.rows;
    const fr = (name, time, loop) => {
      const r = R[name];
      const k = Math.floor(time * r[2]);
      return [name, loop ? k % r[1] : Math.min(r[1] - 1, k)];
    };
    if (q._sp !== undefined && q._sp < R.special[1] / R.special[2]) return fr('special', q._sp, false);
    if (B.phase === 'victory' && q.side === 'a') return fr('jump', t + q.id * 0.3, true);
    if (q._atk !== undefined && q._atk < R.attack[1] / R.attack[2]) return fr('attack', q._atk, false);
    if (q.flash > 0.45) return ['hit', 1];
    if (stepping(B, q)) return fr(q.speed > 26 ? 'run' : 'walk', t + q.id * 0.37, true);
    return fr('idle', t + q.id * 0.21, true);
  }
  function pose(q, B, t, kind, who) {
    if (kind === 'L' && CW.hasCustom(who)) return customPose(q, B, t, CW.CUSTOM[who]);
    if (B.phase === 'victory' && q.side === 'a') return ['cheer', Math.floor(t * 7 + q.id) % 4];
    const at = atkT(q);
    if (q._atk !== undefined && q._atk < at) {
      const a = q._aa || (q._aa = CW.attackAnim(kind, who));
      const n = CW.ANIM[a].f.length;
      return [a, Math.min(n - 1, Math.floor((q._atk / at) * n))];
    }
    if (stepping(B, q)) return ['walk', Math.floor(t * 11 + q.id * 0.37) % 9];
    return ['idle', 0];
  }
  const bodyOf = (q) => q._bd === undefined ? (q._bd = q.kind === 'unit' && CW.usesBody(q.uid)) : q._bd;
  const vehOf = (q) => q._vh === undefined ? (q._vh = q.kind === 'unit' && !bodyOf(q) && CW.hasVehicle(q.uid)) : q._vh;
  const vehK = (q) => 1 + ((UNIT[q.uid].size || 1) - 1) * 0.6;
  // a vehicle, animal or rider's current frame: moving, firing or standing
  function vehFrame(q, B, t) {
    let an = 'idle';
    let i = 0;
    if (q._atk !== undefined && q._atk < atkT(q) * 0.6) an = 'fire';
    else if (stepping(B, q) || q.air) {
      an = 'move';
      i = Math.floor(t * 9 + q.id) % 4;
    }
    return CW.vehicleFrame(q.uid, q.side, an, i, q.face < 0);
  }

  // ---- per-battle ground: the field plus everything that has fallen on it (bodies, wrecks, scorch marks)
  const ground = document.createElement('canvas');
  ground.width = VW;
  ground.height = VH;
  const gg = ground.getContext('2d');
  let groundOf = null;
  let sceneEra = -1;
  let sceneNight = false;
  const ents = new Map();
  function newBattle(B) {
    groundOf = B;
    gg.setTransform(1, 0, 0, 1, 0, 0);
    gg.imageSmoothingEnabled = false;
    gg.globalAlpha = 1;
    gg.drawImage(CW.scene(B.info.era, VW, VH, OX, OY), 0, 0);
    gg.setTransform(1, 0, 0, 1, OX, OY); // bodies and scorch marks are baked in field pixels
    sceneEra = B.info.era;
    sceneNight = CW.sceneInfo(B.info.era).night;
    ents.clear();
    for (const q of B.ents) ents.set(q.id, q);
    booms.length = 0;
    tusks.length = 0;
    parts.length = 0;
    nums.length = 0;
  }
  function bakeBody(q) {
    const P = proj(q.x, q.z);
    let img;
    let plain = false;
    if (q.kind === 'unit' && bodyOf(q)) {
      const f = CW.unitFrame(q.uid, q.side, 'idle', 0, q.face < 0);
      img = f ? sizedBody(f, P.s * BODY_K) : null;
    } else if (q.kind === 'unit' && vehOf(q)) {
      const f = CW.vehicleFrame(q.uid, q.side, 'idle', 0, q.face < 0);
      if (!f) return;
      const v = sizedBody(f, P.s * BODY_K * vehK(q));
      // vehicles leave a dark wreck where they stood (fliers crash where they fell)
      const wreck = v._wreck || (v._wreck = CW.tinted(v, '#2a221e'));
      gg.globalAlpha = 0.55;
      gg.drawImage(wreck, Math.round(P.x * K0 - v.width / 2), Math.round(P.y * K0 - v.height + 2));
      gg.globalAlpha = 1;
      return;
    } else if (q.kind === 'unit') {
      img = sized(unitImg(q).c, unitScale(q, P.s));
      plain = true;
    }
    else if (CW.hasCustom(q.lid)) {
      const C = CW.CUSTOM[q.lid];
      const ds = q.isBoss ? 2 : 1;
      const f = CW.leaderFrame(q.lid, q.side, '', 'ko', C.rows.ko[1] - 1, q.side === 'e');
      if (!f) return;
      const v = sized(f, ds);
      gg.globalAlpha = 0.8;
      gg.drawImage(v, Math.round(P.x * K0 - (q.side === 'e' ? C.cx : C.cell[0] - C.cx) * ds), Math.round(P.y * K0 - C.ground * ds));
      gg.globalAlpha = 1;
      return;
    } else {
      const f = CW.leaderFrame(q.lid, q.side, q.isBoss ? groundOf.info.variant : '', 'idle', 0);
      img = f ? sized(f, q.isBoss ? 2 : 1) : null;
    }
    if (!img) return;
    const body = CW.corpse(img);
    gg.globalAlpha = 0.7;
    // the corpse lies across where the figure stood (frames have side margins, so place it by the figure's centre)
    gg.drawImage(body, Math.round(P.x * K0 - body.width / 2), Math.round(P.y * K0 - body.height * (plain ? 0.75 : 0.5 + 12 / (CW.bodyFW || 48))));
    gg.globalAlpha = 1;
  }
  function clawMarks(x, z, dir) {
    const P = proj(x + (Math.random() - 0.5) * 4, z + (Math.random() - 0.5) * 4);
    const bx = Math.round(P.x * K0);
    const by = Math.round(P.y * K0);
    const n = Math.max(4, Math.round(8 * P.s));
    gg.globalAlpha = 0.5;
    gg.fillStyle = '#2a1e18';
    for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) gg.fillRect(bx + i * 4 + j * dir, by - 3 + i + Math.round(j * 0.5), 2, 1);
    gg.globalAlpha = 1;
  }
  function scorch(x, z, r) {
    const P = proj(x, z);
    const w = r * 2.4 * P.s * K0;
    gg.globalAlpha = 0.4;
    gg.drawImage(CW.shadowImg, Math.round(P.x * K0 - w / 2), Math.round(P.y * K0 - w * 0.18), Math.round(w), Math.round(w * 0.36));
    gg.globalAlpha = 1;
  }

  // ---- effects in screen space
  const booms = [];
  const parts = [];
  const nums = [];
  let shake = 0;
  let flashT = 0;
  let flashCol = '#fff';
  let numT = 0;
  function num(x, y, txt, col, scale) {
    if (nums.length > 14) nums.shift();
    nums.push({ x, y, txt, col, scale: scale || 1, t: 0 });
  }
  function boom(x, y, r, col) {
    if (booms.length > 60) booms.shift();
    booms.push({ x, y, r: r || 6, t: 0, col: col || '#ffd23f' });
  }
  function burst(x, y, n, col, kind) {
    for (let i = 0; i < n; i++) {
      if (parts.length > 260) parts.shift();
      const a = Math.random() * Math.PI * 2;
      const sp = 14 + Math.random() * 30;
      parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 - (kind === 'coin' ? 46 : 22), t: 0, life: 0.45 + Math.random() * 0.4, col, kind });
    }
  }
  // the point a projectile or spark should aim at: roughly the chest of the sprite
  function chest(q) {
    const P = proj(q.x, q.z);
    if (q.isBoss || q.isHero) return { x: P.x, y: P.y - (q.isBoss ? 26 : 13), s: P.s };
    if (bodyOf(q)) return { x: P.x, y: P.y - 11 * P.s, s: P.s };
    if (vehOf(q)) return { x: P.x, y: P.y - (q.air ? 30 : 12) * P.s, s: P.s };
    const h = q.air ? 30 : 7;
    return { x: P.x, y: P.y - h * P.s, s: P.s };
  }

  function consumeFx() {
    const B = CW.battle();
    if (!B || !B.fx.length) return;
    for (const e of B.fx) {
      if (e.k === 'hit') {
        const q = ents.get(e.to);
        if (!q) continue;
        if (e.crit && e.side === 'a' && numT <= 0) {
          const c = chest(q);
          num(c.x + (Math.random() * 6 - 3), c.y - 8, fmt(e.dmg), '#ffd23f', 1);
          numT = 0.14;
        }
        if (Math.random() < 0.25) {
          const c = chest(q);
          burst(c.x, c.y, 2, e.side === 'a' ? '#fff0b0' : '#ffb0a0');
        }
        SFX.play(e.crit ? 'crit' : 'hit');
      } else if (e.k === 'death') {
        const q = ents.get(e.id);
        if (!q) continue;
        const c = chest(q);
        if (q.isBoss) {
          boom(c.x, c.y, 18, '#ff5a3a');
          shake = 0.4;
          SFX.play('boom');
        } else if (q.air || q.role === 'hvy') {
          boom(c.x, c.y, 8 * c.s, '#ffb030');
          scorch(q.x, q.z, 8);
          SFX.play('boom');
        }
        burst(c.x, c.y, q.isBoss ? 18 : 4, q.side === 'e' ? '#c8c0b0' : '#9ad8ff');
        if (!q.isHero) bakeBody(q);
      } else if (e.k === 'tusk') {
        // Tusk Eruption: a crack in the ground and three ivory tusks bursting up under the enemy
        tusks.push({ kind: 'tusk', x: e.x, z: e.z, air: false, t: 0 });
        scorch(e.x, e.z, 3);
      } else if (e.k === 'maul') {
        // the spirit bear's swipe: a spray of frost and claw marks torn into the ground
        const P = proj(e.x, e.z);
        burst(P.x, P.y - 7 * P.s, 5, Math.random() < 0.5 ? '#bfefff' : '#ffffff');
        clawMarks(e.x, e.z, e.dir);
      } else if (e.k === 'blast') {
        const P = proj(e.x, e.z);
        boom(P.x, P.y - 3 * P.s, e.r * P.s, e.side === 'a' ? '#ffd23f' : '#ff7a3a');
        if (Math.random() < 0.2) scorch(e.x, e.z, e.r);
        SFX.play('boom');
      } else if (e.k === 'tap') {
        const P = proj(e.x, e.z);
        boom(P.x, P.y - 4, 12 * P.s, '#ffffff');
        boom(P.x, P.y - 4, 7 * P.s, '#bff4ff');
        scorch(e.x, e.z, 10);
        if (e.dmg > 0) num(P.x, P.y - 18, fmt(e.dmg), '#bff4ff', 2);
        shake = Math.max(shake, 0.12);
      } else if (e.k === 'gold') {
        const P = proj(e.x, e.z);
        burst(P.x, P.y - 6, 3, '#ffd23f', 'coin');
        SFX.play('coin');
      } else if (e.k === 'revive') {
        const q = ents.get(e.id);
        if (q) {
          const c = chest(q);
          burst(c.x, c.y, 6, '#7dffb0', 'up');
        }
      } else if (e.k === 'special') {
        showSpecial(e, B);
        const C = CW.CUSTOM[e.lid];
        if (C && CW.SPECIALS[e.lid][C.special || 0][0] === e.name) {
          const who = (e.side === 'a' ? B.a : B.e).find((q) => (q.isHero || q.isBoss) && q.lid === e.lid);
          if (who) who._sp = 0;
        }
      }
    }
    B.fx.length = 0;
  }

  // a special move: its name across the field, a flash in its colour, and effects on whoever it touches
  const SP_COL = { barrage: '#ffd23f', charge: '#ffb060', snipe: '#ff5a4a', rally: '#ffd23f', fortify: '#9ad8ff', heal: '#7dffb0', revive: '#7dffb0', stun: '#fff6a0', terror: '#b070ff', inferno: '#ff7a3a', tribute: '#ffd23f', reinforce: '#ffffff', execute: '#ff5a4a', drain: '#c070ff', shield: '#9ad8ff' };
  const ON_FOES = new Set(['barrage', 'charge', 'snipe', 'stun', 'inferno', 'terror', 'execute', 'drain']);
  let sbT = 0;
  function showSpecial(e, B) {
    const ally = e.side === 'a';
    if (hud.banner.classList.contains('on')) hud.banner.classList.remove('on');
    setText(hud.sbT, e.name);
    setText(hud.sbS, ally ? LEADER[e.lid].name : 'Enemy ' + short(e.lid));
    setClass(hud.sb, 'sbanner on' + (ally ? '' : ' foe'));
    sbT = 1.8;
    flashT = 0.9;
    flashCol = SP_COL[e.t] || '#ffffff';
    SFX.play(ally ? 'cast' : 'bosscast');
    const targets = (ON_FOES.has(e.t) ? (ally ? B.e : B.a) : ally ? B.a : B.e).filter((q) => q.alive);
    for (let i = 0; i < Math.min(28, targets.length); i++) {
      const q = targets[Math.floor(Math.random() * targets.length)];
      const c = chest(q);
      if (ON_FOES.has(e.t)) boom(c.x, c.y, (e.t === 'snipe' ? 14 : 7) * c.s, SP_COL[e.t]);
      else burst(c.x, c.y, 3, SP_COL[e.t], 'up');
    }
    if (e.t === 'barrage' || e.t === 'charge' || e.t === 'snipe') shake = Math.max(shake, 0.35);
  }
  function R(x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(q2(x), q2(y), q2(w), q2(h));
  }
  // pixel-font text from the cache: one drawImage per label or number
  function text(str, x, y, col, sc, align) {
    const img = CW.textImg(str, col, sc || 1, '#0b0d08');
    const w = img.width;
    const ax = align === 'c' ? x - w / 2 : align === 'r' ? x - w : x;
    g.drawImage(img, q2(ax - 1), q2(y - 1));
    return w;
  }
  // draw a canvas made at 2x so each of its pixels lands on one device pixel
  function blit(img, x, y) {
    g.drawImage(img, q2(x), q2(y), img.width / K, img.height / K);
  }

  function animate(q, dt) {
    const f = q.maxHp > 0 ? Math.max(0, q.hp / q.maxHp) : 0;
    if (q.hpS === undefined) {
      q.hpS = f;
      q.hpT = f;
    }
    q.hpS += (f - q.hpS) * Math.min(1, dt * 14);
    if (q.hpS >= q.hpT) q.hpT = q.hpS;
    else q.hpT += (q.hpS - q.hpT) * Math.min(1, dt * 2.5);
    q.flash = Math.max(0, q.flash - dt * 6);
    if (q.lunge > (q._pl || 0) + 0.01) q._atk = 0;
    if (q._atk !== undefined) q._atk += dt;
    if (q._sp !== undefined) q._sp += dt;
    if (!q.alive) q._ko = (q._ko || 0) + dt;
    else if (q._ko) q._ko = 0;
    q.lunge = Math.max(0, q.lunge - dt * 5);
    q._pl = q.lunge;
  }
  function hpBar(q, x, y, w, col) {
    R(x - 0.5, y - 0.5, w + 1, 2.5, '#0b0d08');
    if (q.hpT > q.hpS + 0.005) R(x + w * q.hpS, y, w * (q.hpT - q.hpS), 1.5, '#f4e8c8');
    if (q.hpS > 0.002) R(x, y, Math.max(0.5, w * q.hpS), 1.5, col);
  }
  function stunStars(c, y, t, r) {
    const a = t * 8;
    R(c + Math.cos(a) * r, y + Math.sin(a) * 1.5, 1.5, 1.5, '#ffe86a');
    R(c + Math.cos(a + 3) * r, y + Math.sin(a + 3) * 1.5, 1.5, 1.5, '#ffe86a');
  }

  // armies march onto the field from both sides while the battle is being set up
  function marchOff(B, q) {
    if (B.phase !== 'deploy') return 0;
    return (q.side === 'a' ? -1 : 1) * 60 * Math.pow(Math.max(0, B.pt) / 1.2, 2);
  }
  function stepping(B, q) {
    return B.phase === 'deploy' ? B.pt > 0.05 : B.phase === 'fight' && q.moving;
  }

  // where each fighter stands on screen this frame: computed once, reused by its shadow and sprite
  function place(q, B) {
    const P = q._P || (q._P = { x: 0, y: 0, s: 1 });
    const x = q.x + marchOff(B, q);
    const t = Math.max(0, Math.min(1, q.z / 120));
    P.s = 0.6 + 0.45 * t;
    P.x = 192 + (x - 180) * P.s;
    P.y = 104 + 104 * t * (0.5 + 0.5 * t);
  }
  // soft ground shadows, pre-made at each width so they're copied, never scaled
  const shadows = new Map();
  function shadowOf(wpx) {
    let c = shadows.get(wpx);
    if (!c) {
      c = document.createElement('canvas');
      c.width = wpx;
      c.height = Math.max(4, Math.round(wpx * 0.3));
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = true;
      x.drawImage(CW.shadowImg, 0, 0, c.width, c.height);
      shadows.set(wpx, c);
    }
    return c;
  }
  const rings = new Map();
  function ringOf(wpx, col) {
    const key = wpx + col;
    let c = rings.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = wpx + 4;
      c.height = Math.round(wpx * 0.36) + 4;
      const x = c.getContext('2d');
      const rx = wpx / 2;
      const ry = c.height / 2 - 2;
      x.fillStyle = col;
      for (let y = 0; y < c.height; y++)
        for (let i = 0; i < c.width; i++) {
          const dx = (i + 0.5 - c.width / 2) / rx;
          const dy = (y + 0.5 - c.height / 2) / ry;
          const d = dx * dx + dy * dy;
          if (d <= 1 && d >= 0.62) x.fillRect(i, y, 1, 1);
        }
      rings.set(key, c);
    }
    return c;
  }
  function drawShadow(q, B) {
    const P = q._P;
    let w;
    if (q.isBoss || q.isHero) {
      // leaders stand on a ring: gold for your commander, blue for partners, red for the enemy leader
      w = q.isBoss ? 40 : 20;
      const ring = ringOf(Math.round(w * K), q.isBoss ? '#e0675a' : q.main ? '#e0be6a' : q.champ ? '#b9a0d6' : '#86b4d3');
      g.globalAlpha = 0.75;
      blit(ring, P.x - ring.width / (2 * K), P.y - ring.height / (2 * K));
      g.globalAlpha = 1;
    } else if (bodyOf(q)) w = 13 * P.s;
    else if (vehOf(q)) w = (CW.VSIZE[UNIT[q.uid].sp.k] || [40])[0] * 0.36 * vehK(q) * P.s;
    else w = (unitImg(q).w || 10) * 0.85 * (UNIT[q.uid].size || 1) * P.s;
    const c = shadowOf(Math.max(4, Math.round(w * K)));
    if (q.air) g.globalAlpha = 0.6;
    blit(c, P.x - c.width / (2 * K), P.y - c.height / (2 * K));
    if (q.air) g.globalAlpha = 1;
  }

  function drawUnit(q, t, B) {
    const P = q._P;
    if (bodyOf(q)) {
      const [an, fi] = pose(q, B, t, 'U', q.uid);
      const f = CW.unitFrame(q.uid, q.side, an, fi, q.face < 0);
      if (f) {
        const img = sizedBody(f, P.s * BODY_K * Z);
        const k = img.width / f.width;
        const lx = q.lunge > 0 ? Math.sin(Math.min(1, q.lunge) * Math.PI) * (q.proj ? -0.6 : 2) * P.s * q.face : 0;
        const x = P.x - (f.width / 2 / K) * k + lx;
        const y = P.y - ((f.height - 2) / K) * k + 0.5;
        blit(img, x, y);
        if (q.flash > 0.05) {
          g.globalAlpha = q.flash * 0.85;
          blit(whiteOf(img), x, y);
          g.globalAlpha = 1;
        }
        const top = y + ((CW.bodyPadT || 0) / K) * k; // where the original cell starts
        if (q.stun > 0) stunStars(P.x, top + 2, t, 4 * P.s);
        if (q.burn && (q.id + Math.floor(t * 10)) % 3 === 0) R(P.x - 1 + Math.random() * 2, top + (img.height / K) * 0.35 - Math.random() * 3, 1, 1, '#ff9a3a');
        return;
      }
    }
    if (vehOf(q)) {
      const f = vehFrame(q, B, t);
      if (f) {
        const img = sizedBody(f, P.s * BODY_K * vehK(q) * Z);
        const k = img.width / f.width;
        const bob = q.air ? -24 * P.s + Math.sin(t * 3 + q.id) * 1.2 : 0;
        const lx = q.lunge > 0 ? Math.sin(Math.min(1, q.lunge) * Math.PI) * (q.proj ? -0.8 : 2.5) * P.s * q.face : 0;
        const x = P.x - (f.width / 2 / K) * k + lx;
        const y = P.y - ((f.height - 2) / K) * k + bob + 0.5;
        blit(img, x, y);
        if (q.flash > 0.05) {
          g.globalAlpha = q.flash * 0.8;
          blit(whiteOf(img), x, y);
          g.globalAlpha = 1;
        }
        if (q.stun > 0) stunStars(P.x, y + 2, t, 6 * P.s);
        if (q.burn && (q.id + Math.floor(t * 10)) % 3 === 0) R(P.x - 2 + Math.random() * 4, y + (img.height / K) * 0.4 - Math.random() * 3, 1, 1, '#ff9a3a');
        return;
      }
    }
    const sp = unitImg(q);
    const img = sized(sp.c, unitScale(q, P.s) * Z);
    const w = img.width / K;
    const h = img.height / K;
    let bob = 0;
    if (q.air) bob = -24 * P.s + Math.sin(t * 3 + q.id) * 1.2;
    else if (stepping(B, q)) bob = -Math.abs(Math.sin(t * 11 + q.id * 1.7)) * 1.3 * P.s;
    else if (B.phase === 'victory' && q.side === 'a') bob = -Math.abs(Math.sin(t * 7 + q.id)) * 2.5 * P.s;
    const lx = q.lunge > 0 ? Math.sin(Math.min(1, q.lunge) * Math.PI) * (q.proj ? -1 : 3) * P.s * q.face : 0;
    const x = P.x - w / 2 + lx;
    const y = P.y - h + bob + 0.5;
    blit(img, x, y);
    if (q.flash > 0.05) {
      g.globalAlpha = q.flash * 0.85;
      blit(whiteOf(img), x, y);
      g.globalAlpha = 1;
    }
    if (q.stun > 0) stunStars(P.x, y - 2, t, 4 * P.s);
    if (q.burn && (q.id + Math.floor(t * 10)) % 3 === 0) R(P.x - 1 + Math.random() * 2, y + h * 0.3 - Math.random() * 3, 1, 1, '#ff9a3a');
  }

  // commanders and enemy leaders: full-body sprites in the battle (the enemy leader is a giant)
  function drawHero(q, t, B) {
    const isBoss = q.isBoss;
    const info = B.info;
    const P = q._P;
    const variant = isBoss ? info.variant : '';
    // leaders are drawn pixel for pixel (the enemy leader at double size), never squashed by distance
    const ds = (isBoss ? 2 : 1) * Z;
    const flip = q.side === 'e';
    const C = CW.hasCustom(q.lid) ? CW.CUSTOM[q.lid] : null;
    let [an, fi] = q.alive ? pose(q, B, t, 'L', q.lid) : C ? ['ko', Math.min(C.rows.ko[1] - 1, Math.floor((q._ko || 0) * C.rows.ko[2]))] : ['idle', 0];
    const f = CW.leaderFrame(q.lid, q.side, variant, an, fi, flip);
    if (!f) return;
    const img = sized(f, ds);
    const W = img.width / K;
    const H = img.height / K;
    const x0 = C ? P.x - ((flip ? C.cx : C.cell[0] - C.cx) / K) * ds : P.x - W / 2;
    const y0 = C ? P.y - (C.ground / K) * ds : P.y - (H * (f.height - 2)) / f.height;
    if (!q.alive && C) {
      // hand-made characters fall with their own KO animation
      g.globalAlpha = 0.9;
      blit(img, x0, y0 + 0.5);
      g.globalAlpha = 1;
      if (q.side === 'a') text('DOWN', P.x, y0 + ((C.head - 6) / K) * ds, '#ff8a7a', 1, 'c');
      return;
    }
    if (!q.alive) {
      if (q.side === 'a') {
        g.globalAlpha = 0.35;
        blit(CW.tinted(img, '#0a0710'), x0, y0);
        g.globalAlpha = 1;
        text('DOWN', P.x, y0 + ((CW.bodyPadT || 0) / K) * ds - 4, '#ff8a7a', 1, 'c');
      }
      return;
    }
    const lx = q.lunge > 0 ? Math.sin(Math.min(1, q.lunge) * Math.PI) * 2.5 * (q.side === 'a' ? 1 : -1) * (isBoss ? 2 : 1) : 0;
    const x = x0 + lx;
    const y = y0 + 0.5;
    const hidden = isBoss && info.mystery && B.phase === 'deploy';
    if (isBoss || q.main) {
      const aura = !isBoss ? '#ffd23f' : info.mystery ? '#d08aff' : info.chaos ? '#b070ff' : info.variant === 'echo' ? '#2ee6ff' : '#ff5a4a';
      const au = CW.tinted(img, aura);
      g.globalAlpha = (isBoss ? 0.5 : 0.35) + 0.2 * Math.sin(t * 4.5);
      const d = isBoss ? 1 : 0.5;
      blit(au, x - d, y);
      blit(au, x + d, y);
      blit(au, x, y - d);
      g.globalAlpha = 1;
    }
    blit(hidden ? CW.tinted(img, '#0a0710') : img, x, y);
    if (q.flash > 0.05 && !hidden) {
      g.globalAlpha = q.flash * 0.8;
      blit(whiteOf(img), x, y);
      g.globalAlpha = 1;
    }
    if (hidden) text('?', P.x, y + H * 0.3, '#e8d0ff', 4, 'c');
    if (!isBoss) hpBar(q, P.x - 9, P.y + 1.5, 18, q.main ? '#ffd23f' : q.champ ? '#c9a8ff' : '#5ad1ff');
    if (q.stun > 0) stunStars(P.x, C ? y + ((C.head - 2) / K) * ds : y + (((CW.bodyPadT || 0) + 2) / K) * ds, t, 7);
  }

  // ---- projectiles straight from the simulation: arrows and shells arc, bullets and lasers fly flat
  const ARC = { arrow: 0.16, rock: 0.2, javelin: 0.14, boulder: 0.32, shell: 0.22, grenade: 0.38, bomb: 0, bullet: 0, laser: 0, plasma: 0.03, rocket: 0.05 };
  function projPos(p, k) {
    const x = p.x0 + (p.x1 - p.x0) * k;
    const z = p.z0 + (p.z1 - p.z0) * k;
    const dist = Math.abs(p.x1 - p.x0) + Math.abs(p.z1 - p.z0) * 0.5;
    const h = p.h0 + (p.h1 - p.h0) * k + (ARC[p.kind] || 0) * dist * Math.sin(k * Math.PI);
    const P = proj(x, z);
    return { x: P.x, y: P.y - h * P.s, s: P.s };
  }
  const FLASHY = { bullet: '#fff2a0', laser: '#9afcff', plasma: '#e0b0ff', rocket: '#ffb060', shell: '#ffd080' };
  function drawProj(B) {
    for (const p of B.proj) {
      // a muzzle flash for the first moments of a shot
      if (p.t < 0.07 && FLASHY[p.kind]) {
        const m = projPos(p, 0);
        const d = CW.disc(Math.max(1, 2.2 * m.s), FLASHY[p.kind]);
        g.globalAlpha = 1 - p.t / 0.07;
        g.drawImage(d, q2(m.x - d.width / 4), q2(m.y - d.height / 4), d.width / 2, d.height / 2);
        g.globalAlpha = 1;
      }
      const k = Math.min(1, p.t / p.dur);
      const a = projPos(p, k);
      const b = projPos(p, Math.max(0, k - 0.08));
      let dx = a.x - b.x;
      let dy = a.y - b.y;
      const dl = Math.sqrt(dx * dx + dy * dy) || 1;
      dx /= dl;
      dy /= dl;
      const ally = p.side === 'a';
      switch (p.kind) {
        case 'arrow':
        case 'javelin': {
          const n = p.kind === 'javelin' ? 4 : 3;
          for (let i = 1; i < n; i++) R(a.x - dx * i, a.y - dy * i, 0.5, 0.5, '#c8a878');
          R(a.x, a.y, 0.5, 0.5, '#e8e8f0');
          break;
        }
        case 'bullet': {
          const col = ally ? '#fff6a0' : '#ffc0a0';
          g.globalAlpha = 0.5;
          R(a.x - dx * 3, a.y - dy * 3, 1, 0.5, col);
          g.globalAlpha = 1;
          R(a.x - dx, a.y - dy, 1, 0.5, col);
          R(a.x, a.y, 0.5, 0.5, '#ffffff');
          break;
        }
        case 'laser': {
          const col = ally ? '#7dfbff' : '#ff6ad0';
          for (let i = 0; i < 6; i++) R(a.x - dx * i, a.y - dy * i, 1, 0.5, i < 2 ? '#ffffff' : col);
          break;
        }
        case 'plasma': {
          const d = CW.disc(1.5 * a.s, ally ? '#7dffb0' : '#d08aff');
          g.globalAlpha = 0.7;
          g.drawImage(d, q2(a.x - d.width / 4), q2(a.y - d.height / 4), d.width / 2, d.height / 2);
          g.globalAlpha = 1;
          R(a.x - 0.5, a.y - 0.5, 1, 1, '#ffffff');
          break;
        }
        case 'rocket': {
          g.globalAlpha = 0.4;
          R(b.x - 0.5, b.y - 0.5, 1.5, 1.5, '#bdbdbd');
          g.globalAlpha = 1;
          R(a.x - dx - 0.5, a.y - dy - 0.5, 1, 1, '#ff9a3a');
          R(a.x - 0.5, a.y - 0.5, 1.5, 1, '#e8e8e8');
          break;
        }
        case 'bomb':
          R(a.x - 0.5, a.y - 1, 1.5, 2, '#2a2a2a');
          break;
        default: {
          // rock, boulder, shell, grenade
          const r = p.kind === 'boulder' ? 2.2 : p.kind === 'rock' ? 1 : 1.4;
          const sz = r * a.s;
          R(a.x - sz / 2, a.y - sz / 2, sz, sz, p.kind === 'boulder' || p.kind === 'rock' ? '#7a6a5a' : '#2a2a2a');
          R(a.x - sz / 2, a.y - sz / 2, sz / 2, sz / 3, '#bcb0a0');
        }
      }
    }
  }

  // the HUD is a light DOM overlay on top of the canvas: stage, who's winning, the enemy leader and big banners
  const hud = {
    label: $('#hudLabel'), sub: $('#hudSub'), tug: $('#hudTug'), a: $('#hudA'), e: $('#hudE'), boss: $('#hudBoss'), bossName: $('#hudBossName'),
    time: $('#hudTime'), bossHp: $('#hudBossHp'), bossT: $('#hudBossT'), banner: $('#banner'), bt: $('#bannerT'), bs: $('#bannerS'),
    bossSp: $('#hudBossSp'), chg: $('#hudChg'), sb: $('#sbanner'), sbT: $('#sbT'), sbS: $('#sbS'),
  };
  function setW(node, f) {
    const w = (Math.max(0, Math.min(1, f || 0)) * 100).toFixed(1) + '%';
    if (node._w !== w) node.style.width = node._w = w;
  }
  function setClass(node, c) {
    if (node._c !== c) node.className = node._c = c;
  }
  function drawHud(B, st) {
    const info = B.info;
    setText(hud.label, info.isBoss ? (info.mystery ? 'Mystery boss' : info.variant === 'echo' ? 'Echo battle' : 'Leader battle') : 'Stage ' + st.stage);
    setHidden(hud.sub, !st.farming);
    const a = B.aliveA;
    const e = B.aliveE;
    setW(hud.tug, a + e ? a / (a + e) : 0.5);
    setText(hud.a, a + ' yours');
    setText(hud.e, e + ' enemy');
    setHidden(hud.boss, !B.boss);
    if (B.boss) {
      const hidden = info.mystery && B.phase === 'deploy';
      setText(hud.bossName, hidden ? '???' : (info.twist ? CW.TWIST_NAME[info.twist] + ' ' : '') + short(B.boss.lid));
      setW(hud.bossHp, B.boss.hpS === undefined ? 1 : B.boss.hpS);
      setText(hud.time, Math.max(0, Math.ceil(B.bossT)) + 's');
      setClass(hud.time, B.bossT < 10 ? 'low' : '');
      setW(hud.bossT, B.bossT / B.bossTMax);
      setW(hud.bossSp, (B.bossMeter || 0) / 100);
    }
    // the enemy leader stands alone: say so, because every hit on them now fills your special meters
    setHidden(hud.chg, !CW.bossAlone());
    let t = '';
    let sub = '';
    let c = 'banner';
    if (B.phase === 'deploy') {
      if (info.isBoss) {
        t = 'vs ' + (info.mystery ? '???' : LEADER[info.bossId].name);
        sub = fmtYear(info.yr);
        c += ' boss';
      } else {
        t = 'Stage ' + st.stage;
        sub = ERAS[info.era].name + ', ' + fmtYear(info.yr);
      }
    } else if (B.phase === 'victory') {
      t = 'Victory';
      c += ' win';
      if (B.reward) sub = B.reward.res === 'recruit' ? LEADER[B.reward.lid].name + ' joins you' : B.reward.res === 'star' ? short(B.reward.lid) + ' earns a star' : '+1 Chrono Shard';
    } else if (B.phase === 'defeat') {
      t = B.loseWhy === 'time' ? 'Out of time' : 'Retreat';
      sub = 'Regroup and grow stronger';
      c += ' lose';
    }
    // one banner at a time: none under a dialog or while Nib Nub teaches over the battle, and a stage, victory or
    // opponent banner clears the special-move banner so their words never run together
    if ((modalKind && modalKind !== 'start') || (gCur && gCur.tip && !guideEl.hidden && !guideEl._mode)) t = '';
    if (t && sbT > 0) {
      sbT = 0;
      setClass(hud.sb, 'sbanner');
    }
    if (t) {
      setText(hud.bt, t);
      setText(hud.bs, sub);
    }
    setClass(hud.banner, c + (t ? ' on' : ''));
  }

  // ---- the living scene: clouds and birds by day, stars by night, snow, embers, fireflies, dust or neon rain by era.
  // Most of it lives in the sky, the foreground and out to the sides; over the battle itself it is faint and sparse.
  const ambient = [];
  function ambientKind() {
    const d = ERAS[sceneEra] ? ERAS[sceneEra].decor : 'grass';
    if (d === 'snow') return 'snow';
    if (d === 'crater') return 'ember';
    if (d === 'neon') return 'rain';
    if (d === 'crystal') return 'mote';
    if (d === 'rock') return sceneNight ? 'firefly' : 'dust';
    return sceneNight ? 'firefly' : 'pollen';
  }
  function drawAmbient(dt, t, back) {
    if (sceneEra < 0) return;
    const x0 = -CX / K;
    const x1 = (VW - CX) / K;
    const y0 = -CY / K;
    const y1 = (VH - CY) / K;
    const w = x1 - x0;
    const h = y1 - y0;
    const kind = ambientKind();
    if (back) {
      // sky life behind everything: drifting clouds or birds by day, twinkles and the odd shooting star at night
      const skyB = 96;
      if (sceneNight) {
        for (let i = 0; i < 14; i++) {
          const x = x0 + ((i * 97.3) % w);
          const y = y0 + ((i * 53.7) % Math.max(10, skyB - y0 - 10));
          if (Math.sin(t * 2.2 + i * 1.7) > 0.6) R(x, y, 1, 1, '#ffffff');
        }
        const sp = (t * 0.12) % 1;
        if (sp < 0.12) {
          const k = sp / 0.12;
          const sx = x0 + w * (0.15 + 0.6 * ((Math.floor(t * 0.12) * 0.37) % 1)) + k * 60;
          const sy = y0 + 10 + k * 22;
          g.globalAlpha = 1 - k;
          R(sx, sy, 3, 1, '#ffffff');
          R(sx - 4, sy - 1, 4, 1, 'rgba(255,255,255,.5)');
          g.globalAlpha = 1;
        }
      } else if (kind !== 'rain') {
        for (let i = 0; i < 3; i++) {
          // a small flock crossing the sky, wings flapping
          const span = w + 80;
          const x = x0 - 40 + ((t * (7 + i * 2) + i * 157) % span);
          const y = y0 + Math.max(8, (skyB - y0) * (0.25 + i * 0.18)) + Math.sin(t * 0.8 + i) * 3;
          const up = Math.floor(t * 6 + i) % 2;
          for (let b = 0; b < 3; b++) {
            const bx = x - b * 6;
            const by = y + (b % 2) * 3;
            R(bx - 2, by - up, 2, 1, '#2a2a33');
            R(bx, by, 1, 1, '#2a2a33');
            R(bx + 1, by - up, 2, 1, '#2a2a33');
          }
        }
      }
      return;
    }
    // particles over everything: few over the battle band, more around it
    const want = Math.round(Math.min(70, 18 + (w * h) / 900));
    while (ambient.length < want) ambient.push({ x: x0 + Math.random() * w, y: y0 + Math.random() * h, s: Math.random(), p: Math.random() * 6 });
    for (const a of ambient) {
      if (kind === 'snow') {
        a.y += (8 + a.s * 10) * dt;
        a.x += Math.sin(t + a.p) * 4 * dt;
      } else if (kind === 'ember') {
        a.y -= (6 + a.s * 8) * dt;
        a.x += (2 + Math.sin(t * 1.3 + a.p) * 3) * dt;
      } else if (kind === 'rain') {
        a.y += (70 + a.s * 50) * dt;
        a.x -= 10 * dt;
      } else if (kind === 'dust') {
        a.x += (8 + a.s * 8) * dt;
        a.y += Math.sin(t + a.p) * 2 * dt;
      } else {
        a.x += Math.sin(t * 0.7 + a.p) * 5 * dt;
        a.y += Math.cos(t * 0.6 + a.p) * 3 * dt - 1.5 * dt;
      }
      if (a.y > y1 + 4) a.y = y0 - 2;
      if (a.y < y0 - 4) a.y = y1 + 2;
      if (a.x > x1 + 4) a.x = x0 - 2;
      if (a.x < x0 - 4) a.x = x1 + 2;
      const inBand = a.y > 92 && a.y < 212 && a.x > 0 && a.x < FW;
      let al = inBand ? 0.3 : 0.85;
      let col = '#ffffff';
      let sz = 1;
      if (kind === 'snow') col = '#f4f8ff';
      else if (kind === 'ember') col = a.s > 0.5 ? '#ffb060' : '#ff7a3a';
      else if (kind === 'rain') col = a.s > 0.5 ? '#2ee6ff' : '#ff3cac';
      else if (kind === 'dust') col = '#f0dcae';
      else if (kind === 'mote') col = a.s > 0.5 ? '#9ff0ff' : '#d0a8ff';
      else if (kind === 'firefly') {
        col = '#f4ff8a';
        al *= 0.5 + 0.5 * Math.sin(t * 3 + a.p * 5);
      } else col = '#fff6c8';
      if (!inBand && a.s > 0.7 && kind !== 'rain') sz = 2;
      g.globalAlpha = al;
      if (kind === 'rain') R(a.x, a.y, 1, 4, col);
      else R(a.x, a.y, sz, sz, col);
    }
    g.globalAlpha = 1;
  }

  const order = [];
  const byDepth = (a, b) => (a.air ? 1000 : 0) + a.z - ((b.air ? 1000 : 0) + b.z);
  // ---- fire left on the ground (Ka's Wildfire): a glowing strip of scorched earth with flames standing on it, sorted
  // in among the soldiers so the ones in front hide those behind. The wall races out, flickers, and dies down at the end.
  const FLAME = ['#6a1408', '#c8320e', '#f26a14', '#ffb02a', '#fff2a8'];
  // ---- Tusk Eruption: tusks rise fast, hold, then crumble into ivory shards; sorted in among the soldiers
  const tusks = [];
  const IVORY = ['#fffaec', '#e8e0c8', '#c8bc9c', '#8e8268', '#3e3628'];
  function tuskTick(dt) {
    for (let i = tusks.length - 1; i >= 0; i--) {
      const o = tusks[i];
      o.t += dt;
      if (o.t > 0.75) {
        tusks.splice(i, 1);
        continue;
      }
      o._P = proj(o.x, o.z + 0.5);
      if (o.t > 0.5 && !o.shards) {
        o.shards = true;
        burst(o._P.x, o._P.y - 8 * o._P.s, 6, IVORY[1]);
        burst(o._P.x, o._P.y - 5 * o._P.s, 3, IVORY[0]);
      }
      order.push(o);
    }
  }
  function drawTusk(o) {
    const P = o._P;
    const rise = Math.min(1, o.t / 0.12);
    const fall = o.t > 0.5 ? Math.max(0, 1 - (o.t - 0.5) / 0.25) : 1;
    const k = rise * fall;
    if (k <= 0) return;
    // three tusks: a tall one in the middle, two shorter ones curving outwards
    for (const [dx, hh, lean] of [[-4, 11, -1], [4, 10, 1], [0, 16, 0.35]]) {
      const h = hh * P.s * k;
      const steps = Math.max(3, Math.round(h * 2));
      for (let j = 0; j < steps; j++) {
        const u = j / steps;
        const w = (3.2 - 2.6 * u) * P.s;
        const x = P.x + dx * P.s + lean * u * u * 5 * P.s;
        const y = P.y - u * h;
        R(x - w / 2 - 0.5, y - h / steps, w + 1, h / steps + 0.5, IVORY[4]);
        R(x - w / 2, y - h / steps, w, h / steps + 0.5, u > 0.8 ? IVORY[0] : j % 3 === 0 ? IVORY[2] : IVORY[1]);
        R(x + w * 0.15, y - h / steps, w * 0.35, h / steps + 0.5, IVORY[3]);
      }
    }
    R(P.x - 8 * P.s, P.y - 0.5, 16 * P.s, 1, IVORY[4]);
  }
  function fireGround(B, dt, t) {
    for (const f of B.zones) {
      if (f.kind === 'bear') {
        // the spirit bear joins the depth order like a soldier, with a frosty trail behind it
        const o = f._o || (f._o = { kind: 'bear', air: false, zone: f });
        o.x = f.x;
        o.z = f.z;
        o._P = proj(Math.max(-60, Math.min(420, f.x)), f.z);
        order.push(o);
        if (Math.random() < dt * 30 && parts.length < 260)
          parts.push({ x: o._P.x - f.dir * 10 * o._P.s, y: o._P.y - Math.random() * 14 * o._P.s, vx: -f.dir * 20, vy: -4, t: 0, life: 0.5, col: Math.random() < 0.5 ? '#bfefff' : '#ffffff', kind: 'up' });
        continue;
      }
      if (!f._fl) {
        f._fl = [];
        for (let x = f.x0 + 3; x < f.x1; x += 7)
          for (let z = f.z0 + 2; z < f.z1; z += 6) {
            const fx = x + (Math.random() - 0.5) * 7;
            const fz = z + (Math.random() - 0.5) * 5;
            f._fl.push({ kind: 'flame', x: fx, z: fz, air: false, s: Math.random(), ph: Math.random() * 6, d: Math.abs(fx - f.ox) / Math.max(1, f.x1 - f.x0), zone: f });
          }
        for (let i = 0; i < f._fl.length; i += 2) scorch(f._fl[i].x, f._fl[i].z, 5);
      }
      const reach = Math.min(1, (f.T - f.t) / 0.5);
      const life = Math.min(1, f.t / 0.8);
      // the ground glows under every flame (soft, overlapping pools of light rather than one hard-edged patch)
      g.globalAlpha = 0.16 * life * (0.85 + 0.15 * Math.sin(t * 9));
      for (const fl of f._fl) {
        if (fl.d > reach + 0.02) continue;
        const P = proj(fl.x, fl.z);
        const r = 5.5 * P.s;
        const d = CW.disc(r, '#ff7a1a');
        g.drawImage(d, P.x - r, P.y - r * 0.45, r * 2, r * 0.9);
      }
      g.globalAlpha = 1;
      for (const fl of f._fl) {
        if (fl.d > reach + 0.02) continue;
        fl._P = proj(fl.x, fl.z);
        fl.life = life;
        // the racing front burns tallest while the wall spreads
        fl.front = reach < 1 ? Math.max(0, 1 - (reach - fl.d) * 6) : 0;
        order.push(fl);
        if (Math.random() < dt * 0.7 * life && parts.length < 260)
          parts.push({ x: fl._P.x + (Math.random() - 0.5) * 3, y: fl._P.y - 9 * fl._P.s, vx: (Math.random() - 0.5) * 12, vy: 0, t: 0, life: 0.7, col: Math.random() < 0.5 ? FLAME[3] : FLAME[4], kind: 'up' });
      }
    }
  }
  function drawBear(o, t) {
    const f = o.zone;
    const P = o._P;
    const img = CW.spiritBear(Math.floor(t * 14) % 4, f.dir < 0);
    const s = sized(img, P.s * 1.15 * Z);
    const k = s.width / img.width;
    const x = P.x - (img.ax * k) / K;
    const y = P.y - (img.ay * k) / K + 1;
    // fade in as it leaves the Chief, out as it runs off the field
    const edge = Math.min(1, f.t / 0.15, Math.max(0, (f.dir > 0 ? CW.FX + 40 - f.x : f.x + 40) / 30));
    g.globalAlpha = 0.9 * edge;
    // speed lines streaming behind it
    for (let i = 0; i < 5; i++) {
      const len = (10 + ((i * 7) % 11)) * P.s;
      const ly = P.y - (4 + i * 3.6) * P.s;
      R(f.dir > 0 ? P.x - (img.ax * k) / K - len - 2 : P.x + (img.ax * k) / K + 2, ly, len, 0.5, i % 2 ? '#d8f6ff' : '#9adcff');
    }
    blit(s, x, y);
    g.globalAlpha = 1;
  }
  // one tongue of fire: a dark-red base narrowing to an orange tip, with a yellow heart and a white-hot core
  function drawFlame(fl, t) {
    const P = fl._P;
    const fk = 0.75 + 0.25 * Math.sin(t * 13 + fl.ph) + 0.12 * Math.sin(t * 21 + fl.ph * 2);
    const h = (4.5 + 5 * fl.s) * P.s * fk * (0.3 + 0.7 * fl.life) * (1 + 0.6 * fl.front);
    const w = (2.8 + 2 * fl.s) * P.s;
    const sw = Math.sin(t * 6 + fl.ph) * 0.8 * P.s;
    R(P.x - w / 2, P.y - h * 0.36, w, h * 0.36, FLAME[1]);
    R(P.x - w * 0.38 + sw * 0.4, P.y - h * 0.68, w * 0.76, h * 0.34, FLAME[2]);
    R(P.x - w * 0.2 + sw, P.y - h, w * 0.4, h * 0.34, FLAME[2]);
    R(P.x - w * 0.3 + sw * 0.3, P.y - h * 0.58, w * 0.6, h * 0.5, FLAME[3]);
    R(P.x - w * 0.12 + sw * 0.6, P.y - h * 0.8, w * 0.24, h * 0.24, FLAME[3]);
    R(P.x - w * 0.15, P.y - h * 0.34, w * 0.3, h * 0.28, FLAME[4]);
    R(P.x - w / 2, P.y - 0.5, w, 0.5, FLAME[0]);
  }

  // ---- the camera: it frames the soldiers on the field, so a small battle fills the screen and a huge one zooms out
  // to show the whole field (never further out than that). It eases in and out slowly, and can be switched off.
  function updateCamera(B, dt) {
    let x0 = 1e9;
    let x1 = -1e9;
    let y0 = 1e9;
    let y1 = -1e9;
    for (const q of B.ents) {
      if (!q.alive && !(q.isHero && q.side === 'a')) continue;
      const P = q._P || proj(q.x, q.z);
      const h = q.isBoss ? 62 : q.isHero ? 30 : q.air ? 44 * P.s : 24 * P.s;
      if (P.x - 8 < x0) x0 = P.x - 8;
      if (P.x + 8 > x1) x1 = P.x + 8;
      if (P.y - h < y0) y0 = P.y - h;
      if (P.y + 4 > y1) y1 = P.y + 4;
    }
    let zt = 1;
    let fx = 192;
    let fy = 156;
    if (S().auto.zoom !== false && x1 > x0) {
      // room for the health bars, damage numbers and a little air around the armies
      const bw = x1 - x0 + 44;
      const bh = y1 - y0 + 30;
      // the bigger the armies that took the field, the less close the camera comes (a few dozen soldiers: all the
      // way; three hundred: a little), even as the fighting thins them out
      const cap = ZMAX - (ZMAX - 1.2) * Math.min(1, Math.max(0, (B.ents.length - 40) / 260));
      zt = Math.max(1, Math.min(cap, VW / (bw * K0), (safeB - safeT) / (bh * K0)));
      fx = (x0 + x1) / 2;
      fy = (y0 + y1) / 2;
    }
    if (!cam.init) {
      cam.z = zt;
      cam.x = fx;
      cam.y = fy;
      cam.init = true;
    } else {
      cam.z += (zt - cam.z) * Math.min(1, dt * 0.9);
      cam.x += (fx - cam.x) * Math.min(1, dt * 1.4);
      cam.y += (fy - cam.y) * Math.min(1, dt * 1.4);
    }
    Z = Math.round(cam.z * 200) / 200;
    K = K0 * Z;
    // put the armies' centre in the middle of the open screen, without ever showing past the edge of the scene
    let gx = VW / 2 - Z * (OX + K0 * cam.x);
    let gy = (safeT + safeB) / 2 - Z * (OY + K0 * cam.y);
    gx = Math.max(VW * (1 - Z), Math.min(0, gx));
    gy = Math.max(VH * (1 - Z), Math.min(0, gy));
    CX = Math.round(gx + Z * OX);
    CY = Math.round(gy + Z * OY);
  }
  CW.camera = () => ({ z: Z, x: CX, y: CY, K });

  function render(dt, t) {
    const B = CW.battle();
    const st = S();
    if (!B || !st) return;
    if (B !== groundOf) newBattle(B);
    if (ents.size < B.ents.length) for (const q of B.ents) ents.set(q.id, q);
    if (sbT > 0) {
      sbT -= dt;
      if (sbT <= 0) setClass(hud.sb, 'sbanner');
    }
    updateCamera(B, dt);
    g.setTransform(Z, 0, 0, Z, CX - Z * OX, CY - Z * OY);
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 1;
    g.drawImage(ground, 0, 0);
    g.setTransform(K, 0, 0, K, CX, CY);
    drawAmbient(dt, t, true);
    let sx = 0;
    let sy = 0;
    if (shake > 0) {
      const k = Math.min(1, shake / 0.25);
      sx = (Math.random() - 0.5) * 4 * k;
      sy = (Math.random() - 0.5) * 3 * k;
      shake -= dt;
    }
    numT -= dt;
    g.save();
    g.translate(q2(sx), q2(sy));
    order.length = 0;
    for (const q of B.ents) {
      animate(q, dt);
      if (q.alive || (q.isHero && q.side === 'a')) {
        place(q, B);
        order.push(q);
      }
    }
    if (B.zones && B.zones.length) fireGround(B, dt, t);
    if (tusks.length) tuskTick(dt);
    for (const q of order) if (q.alive) drawShadow(q, B);
    if (B.phase === 'deploy' || B.ft < 3) {
      for (const q of order)
        if (q.alive && !q.air && stepping(B, q) && Math.random() < dt * 1.6 && parts.length < 200)
          parts.push({ x: q._P.x + (Math.random() - 0.5) * 6, y: q._P.y - 1, vx: -q.face * 6, vy: -6, t: 0, life: 0.5, col: 'rgba(200,190,170,.7)', kind: 'up' });
    }
    order.sort(byDepth);
    for (const q of order) {
      if (q.kind === 'unit') drawUnit(q, t, B);
      else if (q.kind === 'flame') drawFlame(q, t);
      else if (q.kind === 'bear') drawBear(q, t);
      else if (q.kind === 'tusk') drawTusk(q);
      else drawHero(q, t, B);
    }
    drawProj(B);
    // explosions: cached discs that grow, change colour and fade
    for (let i = booms.length - 1; i >= 0; i--) {
      const b = booms[i];
      b.t += dt;
      const k = b.t / 0.38;
      if (k >= 1) {
        booms.splice(i, 1);
        continue;
      }
      const r = Math.max(1, Math.round(b.r * (0.4 + easeOut(k) * 0.9) * 2) / 2);
      const d = CW.disc(r, k < 0.25 ? '#ffffff' : k < 0.6 ? b.col : '#6a6a6a');
      g.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1;
      g.drawImage(d, q2(b.x - d.width / 4), q2(b.y - d.height / 4), d.width / 2, d.height / 2);
      g.globalAlpha = 1;
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt;
      if (p.t > p.life) {
        parts.splice(i, 1);
        continue;
      }
      if (p.kind === 'up') {
        p.y -= 26 * dt;
        p.x += p.vx * 0.05 * dt;
      } else {
        p.vy += 150 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      const f = p.t / p.life;
      g.globalAlpha = f > 0.6 ? (1 - f) / 0.4 : 1;
      R(p.x, p.y, 1, 1, p.col);
    }
    g.globalAlpha = 1;
    for (let i = nums.length - 1; i >= 0; i--) {
      const n = nums[i];
      n.t += dt;
      if (n.t > 0.95) {
        nums.splice(i, 1);
        continue;
      }
      g.globalAlpha = n.t > 0.6 ? (0.95 - n.t) / 0.35 : 1;
      text(n.txt, n.x, n.y - easeOut(Math.min(1, n.t / 0.6)) * 14, n.col, n.scale, 'c');
    }
    g.globalAlpha = 1;
    g.restore();
    drawAmbient(dt, t, false);
    drawHud(B, st);
    if (flashT > 0) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = Math.min(0.3, flashT * 0.3);
      g.fillStyle = flashCol;
      g.fillRect(0, 0, VW, VH);
      g.globalAlpha = 1;
      g.setTransform(K, 0, 0, K, CX, CY);
      flashT -= dt * 3;
    }
  }

  // tap to strike: an explosion where you tap, hurting every enemy close to it
  let lastTap = 0;
  screenEl.addEventListener('pointerdown', (e) => {
    SFX.ensure();
    if (!el.spop.hidden) return closeSpecials();
    if (holdBattle() || !tapOn()) return;
    const now = performance.now();
    if (now - lastTap < 60) return;
    lastTap = now;
    const r = cv.getBoundingClientRect();
    const x = (((e.clientX - r.left) / r.width) * VW - CX) / K;
    const y = (((e.clientY - r.top) / r.height) * VH - CY) / K;
    let dmg;
    if (y > proj(0, 0).y) {
      const w = CW.unproj(x, y);
      dmg = CW.tap(w.x, w.z);
    } else dmg = CW.tap();
    if (dmg) SFX.play('tap');
  });

  // ------------------------------------------------------------ toasts
  const toastEl = $('#toast');
  function toast(txt, cls) {
    while (toastEl.children.length > 1) toastEl.firstChild.remove();
    const d = document.createElement('div');
    d.className = cls || '';
    d.textContent = txt;
    toastEl.appendChild(d);
    setTimeout(() => d.remove(), 3300);
  }

  // ------------------------------------------------------------ HUD + deck
  const el = {
    gold: $('#gold'), gps: $('#gps'), shards: $('#shards'), era: $('#eraName'), year: $('#year'), stage: $('#stage'),
    nextImg: $('#nextImg'), nextBar: $('#nextBar'), nextTxt: $('#nextTxt'), challenge: $('#btnChallenge'), council: $('#btnCouncil'), controls: document.querySelector('.dock .controls'),
    deck: $('#deck'), panel: $('#panel'), sheet: $('#sheet'), sheetTitle: $('#sheetTitle'), shortcuts: $('#shortcuts'), modal: $('#modal'), dlg: $('#dlg'),
  };
  $('#icoGold').src = CW.icon('coin');
  $('#icoShard').src = CW.icon('shard');
  $('#icoClock').src = CW.icon('clock');

  // only touch the page when something actually changed
  function setText(node, v) {
    if (node._v !== v) {
      node._v = v;
      node.textContent = v;
    }
  }
  function setHidden(node, v) {
    if (node.hidden !== v) node.hidden = v;
  }
  let nextImgId = '';
  let revealed = 0;
  function updateHUD() {
    const st = S();
    const B = CW.battle();
    if (!st || !B) return;
    setText(el.gold, fmt(st.gold));
    setText(el.gps, fmt(st.gps || 0));
    setText(el.shards, fmt(st.shards));
    const info = B.info;
    const era = ERAS[info.era];
    setText(el.era, info.chaos ? 'Broken timeline · ' + info.timeline.map((e) => ERAS[e].name.replace(' Age', '')).join(' × ') : 'Era ' + era.roman + ' · ' + era.name);
    setText(el.year, fmtYear(info.yr));
    setText(el.stage, 'Stage ' + st.stage + (info.chaos ? ' · depth ' + info.depth : '') + (st.farming ? ' · regrouping' : ''));
    if (info.mystery && B.boss && B.phase === 'fight' && revealed !== B.boss.id) {
      revealed = B.boss.id;
      toast("It's " + LEADER[B.boss.lid].name + '!', 'red');
      SFX.play('bosscast');
    }
    const SPB = CW.CFG.stagesPerBoss;
    const left = SPB - 1 - info.sub;
    const bossStage = st.stage + left;
    const bi = CW.stageInfo(bossStage);
    const shown = bi.mystery && !(info.isBoss && B.phase !== 'deploy');
    const nv = shown ? 'mystery' : bi.variant;
    const bid = bi.bossId + nv;
    if (nextImgId !== bid) {
      nextImgId = bid;
      el.nextImg.src = CW.headURL(bi.bossId, nv);
    }
    const bname = shown ? '???' : short(bi.bossId);
    const killed = B.e.length ? 1 - B.aliveE / B.e.length : 0;
    const prog = info.isBoss ? 1 : (info.sub + killed) / (SPB - 1);
    const pw = 'calc((100% - 4px) * ' + prog.toFixed(3) + ')';
    if (el.nextBar._w !== pw) el.nextBar.style.width = el.nextBar._w = pw;
    setText(el.nextTxt, info.isBoss ? 'VS ' + bname : bname + ' in ' + left + (left === 1 ? ' stage' : ' stages'));
    // on a phone the dock is one row: the buttons get short names, the next-leader tracker steps aside while one is up,
    // and a waiting War Council comes before Challenge, so nothing is squeezed or cut off
    const phone = innerWidth <= 600;
    setHidden(el.challenge, !st.farming || (phone && !!st.council));
    if (st.farming) setText(el.challenge, phone ? 'Challenge' : 'Challenge ' + bname);
    setHidden(el.council, !st.council);
    if (st.council) setText(el.council, (phone ? 'Council' : 'War Council') + (st.council.picks ? ' (' + st.council.picks + ')' : ''));
    const busy = !!st.council || !!st.farming;
    if (el.controls._busy !== busy) el.controls.classList.toggle('busy', (el.controls._busy = busy));
    const sig = [st.main, st.partners.join(','), [st.main].concat(st.partners).map((id) => st.roster[id].lv + ':' + st.roster[id].stars + ':' + CW.equippedIndex(id)).join(',')].join('|');
    if (sig !== deckSig) renderDeck();
  }

  function renderDeck() {
    const st = S();
    deckSig = [st.main, st.partners.join(','), [st.main].concat(st.partners).map((id) => st.roster[id].lv + ':' + st.roster[id].stars + ':' + CW.equippedIndex(id)).join(',')].join('|');
    deckEls = null;
    el.deck.innerHTML = [st.main, st.partners[0], st.partners[1]]
      .filter(Boolean)
      .map((lid, i) => `<button class="chip ${i === 0 ? 'main' : ''}" data-card="${lid}" title="${esc(LEADER[lid].name)}: tap to use their special, press and hold to read it"><img class="px" src="${CW.headURL(lid)}" alt="">${kicon(CW.special(lid).t, 'cki').replace('class="ki cki"', 'class="cki"')}<span><span class="cn">${esc(short(lid))}</span><span class="hp${i === 0 ? ' main' : ''}"><i data-hp="${lid}"></i></span><span class="spm"><i data-sp="${lid}"></i></span></span></button>`)
      .join('');
    if (!el.sheet.hidden && tab === 'command') updatePanel(); // redraws only if the team itself changed
  }
  // the Commanders sheet: full cards with each leader's attributes
  // a Team card's specials: the one in use, with the rest (and prestige) folded away until you open them
  const spOpen = new Set(); // Team cards whose specials list you opened stay open when the page refreshes
  function teamSpecials(lid) {
    const sp = CW.special(lid);
    const all = CW.specials(lid);
    const open = all.filter((x) => x.unlocked).length;
    const gl = CW.prestigeGoal(lid);
    const ready = gl && gl.done;
    return `<details class="spfold"${ready || spOpen.has(lid) ? ' open' : ''}><summary><span class="kn">${kicon(sp.t)}<b>${esc(sp.name)}</b></span><em>${ready ? 'Prestige ready!' : open + ' of 3 specials'}</em></summary><ul class="sps2">${specialRows(lid, true)}</ul></details>`;
  }
  // Team: your three spots up top, your other leaders below. Tap a leader, then the spot you want them in (or a spot,
  // then a leader); tapping two spots swaps them. Holding a picture opens that leader's page, as in the Codex.
  let tpick = null; // half a move waiting for its other half: { w } a spot, or { id } a leader
  let benchQ = '';
  function renderCommand() {
    const st = S();
    const team = [st.main, st.partners[0] || null, st.partners[1] || null];
    const ids = LEADERS.filter((l) => st.roster[l.id]).map((l) => l.id);
    const bench = ids.filter((id) => !team.includes(id)).sort((a, b) => st.roster[b].lv - st.roster[a].lv || LEADER[a].era - LEADER[b].era);
    if (tpick && tpick.id && !st.roster[tpick.id]) tpick = null;
    const spot = (w) => (w === 0 ? 'commander' : 'partner');
    const hint = !tpick
      ? bench.length || team[1] || team[2]
        ? 'Tap a leader, then the spot you want them in. Hold a picture to read about them.'
        : 'Beat leader battles to recruit more leaders for your team.'
      : tpick.id
        ? `Now tap a spot for ${esc(short(tpick.id))}.`
        : `Now tap who goes in the ${spot(tpick.w)} spot${team[tpick.w] ? ', or another spot to swap' : ''}.`;
    const slot = (id, w) => {
      const cls = `tslot${w === 0 ? ' main' : ''}${tpick && tpick.w === w ? ' picked' : ''}`;
      if (!id) return `<div class="${cls}"><button class="tsl empty" data-act="tslot" data-w="${w}"><span class="tq">+</span><b>Open spot</b><small>Partner</small></button></div>`;
      return `<div class="${cls}"><button class="tsl" data-lead="${id}" data-tap="slot" data-w="${w}" title="${esc(LEADER[id].name)}"><img class="px" src="${CW.portraitURL(id)}" alt=""><b>${esc(short(id))}</b><small>${w === 0 ? 'Commander' : 'Partner'} · <span data-lv="${id}">Lv ${st.roster[id].lv}</span></small></button><button class="buy" data-act="trainl" data-id="${id}" data-hold><span></span><b></b></button></div>`;
    };
    const tile = (id) => {
      const l = LEADER[id];
      const hay = [l.name, l.title, CLASSES[l.cls].name].join(' ').toLowerCase();
      return `<button class="cxt${tpick && tpick.id === id ? ' picked' : ''}" data-lead="${id}" data-tap="bench" data-hay="${esc(hay)}" title="${esc(l.name)}"${benchQ && !hay.includes(benchQ) ? ' hidden' : ''}><img class="px" src="${CW.portraitURL(id)}" alt=""><b>${esc(short(id))}</b><span class="cx-r">Lv ${st.roster[id].lv} · ${esc(CLASSES[l.cls].name)}</span></button>`;
    };
    const card = (lid, i) => {
      const L = LEADER[lid];
      const r = st.roster[lid];
      const main = i === 0;
      const cl = CLASSES[L.cls];
      const pos = CW.leaderPos(lid);
      const pref = CW.prefPos(lid);
      const pb = (v, label) => `<button data-act="pos" data-id="${lid}" data-pos="${v}" aria-pressed="${pos === v}">${label}${pref === v ? '<span class="fit">★</span>' : ''}</button>`;
      return `<div class="${main ? 'lead' : 'partner'} box" data-card="${lid}"><img class="px" src="${CW.portraitURL(lid)}" alt=""><div class="who"><b>${esc(L.name)} ${pips(lid)}</b><small>${main ? `<span title="${esc(cl.d)}">${esc(cl.name)}</span>` : 'Partner'} · <span class="nw" data-lv="${lid}">Lv ${r.lv}</span> ${stars(r.stars)}</small></div>
        <div class="pos" role="group" aria-label="Where ${esc(short(lid))} fights" title="${esc(CW.posText(lid))}">${pb('front', 'Front lines')}${pb('back', 'Behind the army')}</div>
        <ul class="attrs">${attrRows(lid, main ? [0, 1, 2] : [1], CW.attrStrength(lid, main ? 'main' : 'partner'))}</ul>
        ${teamSpecials(lid)}</div>`;
    };
    return `<div class="phead"><h2>Team</h2></div>
      <p class="note tpnote${tpick ? ' on' : ''}">${hint}</p>
      <div class="tslots${tpick && tpick.id ? ' wait' : ''}">${team.map(slot).join('')}</div>
      ${bench.length ? `<div class="sub">Your other leaders · ${bench.length}</div>${bench.length > 12 ? `<div class="cxtop"><input type="search" data-bq placeholder="Find a leader" aria-label="Find a leader" value="${esc(benchQ)}"></div>` : ''}<div class="cxg bench${tpick && tpick.w !== undefined ? ' wait' : ''}">${bench.map(tile).join('')}</div>` : ''}
      <div class="sub">What your team does</div>
      <div class="cards">${team.map((id, i) => (id ? card(id, i) : '')).join('')}</div>
      <p class="note">★ marks where each leader fights best.</p>`;
  }
  // the second half of a move: put a leader in a spot, or swap two spots
  function teamTap(t) {
    const st = S();
    const team = [st.main, st.partners[0] || null, st.partners[1] || null];
    const put = (id, w) => {
      tpick = null;
      if (placeLeader(id, w)) {
        SFX.play('buy');
        toast(`${short(id)} is your ${w === 0 ? 'commander' : 'partner'} now`, '');
      } else toast('Your commander spot always needs a leader', 'red');
    };
    if (t.dataset.tap === 'bench') {
      const id = t.dataset.lead;
      if (tpick && tpick.w !== undefined) put(id, tpick.w);
      else tpick = tpick && tpick.id === id ? null : { id };
    } else {
      const w = +t.dataset.w;
      if (tpick && tpick.id) {
        if (tpick.id === team[w]) tpick = null;
        else put(tpick.id, w);
      } else if (tpick && tpick.w !== undefined && tpick.w !== w) {
        const a = team[tpick.w];
        if (a) put(a, w);
        else if (team[w]) put(team[w], tpick.w);
        else tpick = { w };
      } else if (tpick && tpick.w === w) tpick = null;
      else tpick = { w };
    }
    renderPanel();
  }
  let deckEls = null;
  function updateDeck() {
    const B = CW.battle();
    if (!B) return;
    if (!deckEls) {
      deckEls = {
        cards: Array.from(el.deck.querySelectorAll('[data-card]')).map((c) => ({ c, lid: c.dataset.card })),
        hps: Array.from(el.deck.querySelectorAll('[data-hp]')).map((i) => ({ i, lid: i.dataset.hp })),
        sps: Array.from(el.deck.querySelectorAll('[data-sp]')).map((i) => ({ i, lid: i.dataset.sp })),
      };
    }
    const alone = CW.bossAlone();
    for (const m of deckEls.sps) {
      const v = CW.meter(m.lid);
      const cost = CW.special(m.lid).cost;
      setW(m.i, Math.min(1, v / cost));
      const c = m.i.closest('.chip');
      const gl = CW.prestigeGoal(m.lid);
      const chg = alone && v < cost && CW.heroAlive(m.lid);
      const st = (v >= cost ? 'ready' : v >= cost * 0.6 ? 'half' : '') + (gl && gl.done ? ' pre' : '') + (chg ? ' chg' : '');
      if (c._st !== st) {
        c.classList.remove('ready', 'half', 'pre', 'chg');
        st.split(' ').filter(Boolean).forEach((k) => c.classList.add(k));
        c._st = st;
      }
    }
    if (spLid && !el.spop.hidden) updateSpecials();
    for (const c of deckEls.cards) {
      const down = !CW.heroAlive(c.lid);
      if (c.down !== down) {
        c.down = down;
        c.c.classList.toggle('down', down);
      }
    }
    for (const h of deckEls.hps) {
      let hero = null;
      for (const q of B.a) if (q.isHero && q.lid === h.lid) hero = q;
      const w = hero ? (Math.round((1000 * Math.max(0, hero.hpS === undefined ? hero.hp / hero.maxHp : hero.hpS)) / 2) / 5).toFixed(1) + '%' : '0';
      if (h.w !== w) {
        h.w = w;
        h.i.style.width = w;
      }
    }
  }
  // ---- leader buttons: tap to fire the equipped special (once it is charged); press and hold to read it and, after a
  // prestige, pick which special to use. Tapping the battlefield puts the card away again.
  const HOLD_MS = 420;
  let hold = null;
  el.deck.addEventListener('pointerdown', (e) => {
    const c = e.target.closest('[data-card]');
    if (!c || (e.pointerType === 'mouse' && e.button !== 0)) return;
    SFX.ensure();
    try {
      c.setPointerCapture(e.pointerId);
    } catch (err) {}
    const lid = c.dataset.card;
    c.classList.add('pressing');
    hold = { lid, c, x: e.clientX, y: e.clientY, opened: false };
    hold.t = setTimeout(() => {
      if (!hold || hold.lid !== lid) return;
      hold.opened = true;
      c.classList.remove('pressing');
      SFX.play('blip');
      openSpecials(lid, c);
    }, HOLD_MS);
  });
  function endHold(tap) {
    if (!hold) return;
    clearTimeout(hold.t);
    hold.c.classList.remove('pressing');
    const h = hold;
    hold = null;
    if (tap && !h.opened) tapLeader(h.lid, h.c);
  }
  el.deck.addEventListener('pointerup', () => endHold(true));
  el.deck.addEventListener('pointercancel', () => endHold(false));
  el.deck.addEventListener('pointermove', (e) => {
    // a finger sliding off the button is neither a tap nor a hold
    if (hold && !hold.opened && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 14) endHold(false);
  });
  el.deck.addEventListener('contextmenu', (e) => e.preventDefault());
  // keyboards have no press and hold: Enter or Space opens the card (it has a Use button for them)
  el.deck.addEventListener('click', (e) => {
    const c = e.target.closest('[data-card]');
    if (!c || e.detail !== 0) return;
    if (spLid === c.dataset.card && !el.spop.hidden) closeSpecials();
    else openSpecials(c.dataset.card, c, true);
  });
  function tapLeader(lid, chip) {
    if (!el.spop.hidden) closeSpecials();
    if (CW.useSpecial(lid)) return;
    // not ready yet: say why, and give the button a little shake
    const B = CW.battle();
    const sp = CW.special(lid);
    const v = Math.floor(CW.meter(lid));
    const between = !B ? 'Specials work once the fighting starts' : B.phase === 'victory' ? 'Stage won! Save it for the next fight' : B.phase === 'defeat' ? 'Save it for the next fight' : 'Get ready: specials work once the fighting starts';
    toast(!CW.heroAlive(lid) ? short(lid) + ' is down' : !B || B.phase !== 'fight' ? between : sp.name + ' is ' + v + '% charged', '');
    chip.classList.remove('nope');
    void chip.offsetWidth;
    chip.classList.add('nope');
  }
  // ---- a leader's special: use the equipped one, swap to another unlocked one, or see what unlocks the rest
  el.spop = $('#spop');
  let spLid = null;
  let spChip = null;
  function openSpecials(lid, chip, kb) {
    // the chips are rebuilt when a leader prestiges, so find this leader's current chip
    if (!chip || !chip.isConnected) chip = el.deck.querySelector(`[data-card="${lid}"]`) || el.deck;
    spLid = lid;
    spChip = chip;
    const sp = CW.special(lid);
    const all = CW.specials(lid);
    const gl = CW.prestigeGoal(lid);
    const others = all.filter((x) => x.unlocked && !x.equipped);
    const locked = all.filter((x) => !x.unlocked);
    el.spop.innerHTML = `<h4><span>${esc(LEADER[lid].name)} ${pips(lid)}</span><span data-spv></span></h4><div class="m"><i data-spm></i></div>
      <div class="spb cur"><b><i class="kn">${kicon(sp.t)}${esc(sp.name)}</i><span>${KIND[sp.t]} · ${sp.cost}%</span></b><small>${esc(CW.specialText(sp))}</small><em class="hint">Tap ${esc(short(lid))} to use it once the meter fills</em></div>
      ${others.length ? `<p class="sph">Or use a different special:</p>` : ''}
      ${others.map((x) => `<button class="spe" data-eq="${x.i}"><span>${kicon(x.t)}<b>${esc(x.name)}</b></span><em>${KIND[x.t]} · ${x.cost}%</em><small>${esc(CW.specialText(x))}</small></button>`).join('')}
      <button class="btn sm kb-only" data-use>Use ${esc(sp.name)} now</button>
      ${locked.length ? (gl && gl.locked ? `<div class="splock"><span>Prestige opens after the main story: finish the Galactic Age. Then <b>${esc(locked[0].name)}</b> unlocks when ${esc(LEADER[lid].name)} meets their goal: ${esc(CW.goalText(gl).charAt(0).toLowerCase() + CW.goalText(gl).slice(1))}.</span></div>` : `<div class="splock">${gl ? `<span>Prestige ${gl.rank} unlocks ${kicon(locked[0].t)}<b>${esc(locked[0].name)}</b>: ${esc(CW.goalText(gl))}</span><span class="gbar"><i data-gbar="${lid}" style="width:${((100 * gl.have) / gl.n).toFixed(1)}%"></i></span><small class="gnum" data-gnum="${lid}">${nfmt(gl.have)} / ${nfmt(gl.n)}</small>` : ''}${gl && gl.done ? `<button class="btn sm" data-pre>Prestige now</button>` : ''}</div>`) : '<p class="splock done">All three specials unlocked</p>'}
      <button class="more" data-more>Leader details</button>`;
    el.spop.classList.toggle('kb', !!kb);
    el.spop.hidden = false;
    if (gCur) {
      guideEl.hidden = true;
      unlight();
    }
    const r = chip.getBoundingClientRect();
    const w = el.spop.offsetWidth;
    el.spop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left)) + 'px';
    el.spop.style.bottom = Math.max(12, innerHeight - r.top + 8) + 'px';
    el.spop.style.top = 'auto';
    updateSpecials();
  }
  function updateSpecials() {
    const v = CW.meter(spLid);
    const B = CW.battle();
    const live = B && B.phase === 'fight' && CW.heroAlive(spLid);
    const sp = CW.special(spLid);
    setText(el.spop.querySelector('[data-spv]'), Math.floor(v) + '%');
    setW(el.spop.querySelector('[data-spm]'), v / 100);
    const b = el.spop.querySelector('[data-use]');
    const dis = !live || v < sp.cost;
    if (b && b.disabled !== dis) b.disabled = dis;
    const card = el.spop.querySelector('.spb.cur');
    if (card && card._dis !== dis) {
      card._dis = dis;
      card.classList.toggle('ready', !dis);
      setText(card.querySelector('.hint'), dis ? 'Tap ' + short(spLid) + ' to use it once the meter fills' : 'Ready! Tap ' + short(spLid) + ' to use it now');
    }
    updateGoals(el.spop);
  }
  function closeSpecials() {
    el.spop.hidden = true;
    spLid = null;
  }
  el.spop.addEventListener('click', (e) => {
    const lid = spLid;
    if (!lid) return;
    if (e.target.closest('[data-use]')) {
      if (CW.useSpecial(lid)) closeSpecials();
      return;
    }
    const eq = e.target.closest('[data-eq]');
    if (eq) {
      CW.equipSpecial(lid, +eq.dataset.eq);
      SFX.play('buy');
      openSpecials(lid, spChip, el.spop.classList.contains('kb'));
      return;
    }
    if (e.target.closest('[data-pre]')) {
      CW.doPrestige(lid);
      openSpecials(lid, spChip, el.spop.classList.contains('kb'));
      return;
    }
    if (e.target.closest('[data-more]')) {
      closeSpecials();
      openLeader(lid);
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!el.spop.hidden && !e.target.closest('#spop') && !e.target.closest('.chip')) closeSpecials();
  });

  el.challenge.addEventListener('click', () => {
    SFX.ensure();
    CW.challenge();
  });
  el.council.addEventListener('click', () => openCouncil());
  function syncControls() {
    if (!el.sheet.hidden && tab === 'options') renderPanel();
  }

  // ------------------------------------------------------------ panels
  const TITLES = { army: 'Army', command: 'Team', leaders: 'Codex', doctrines: 'Doctrines', rift: 'Time Rift', options: 'Settings', guide: 'Guide' };
  function openSheet(t) {
    tab = t;
    setText(el.sheetTitle, TITLES[t]);
    el.sheet.hidden = false;
    document.querySelectorAll('[data-sc]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sc === t)));
    renderPanel();
    el.panel.scrollTop = 0;
  }
  function closeSheet() {
    el.sheet.hidden = true;
    el.shortcuts.querySelectorAll('[data-sc]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }
  el.shortcuts.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sc]');
    if (!b) return;
    SFX.ensure();
    if (!el.sheet.hidden && tab === b.dataset.sc) closeSheet();
    else openSheet(b.dataset.sc);
  });
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#btnGuide').addEventListener('click', () => {
    SFX.ensure();
    if (!el.sheet.hidden && tab === 'guide') closeSheet();
    else openSheet('guide');
  });
  el.sheet.addEventListener('click', (e) => {
    if (e.target === el.sheet) return closeSheet();
    const b = e.target.closest('.stabs [data-sc]');
    if (b) openSheet(b.dataset.sc);
  });
  // what each shortcut shows at a glance
  const scEls = {};
  document.querySelectorAll('[data-scs]').forEach((n) => (scEls[n.dataset.scs] = n));
  function updateShortcuts() {
    const st = S();
    setText(scEls.army, CW.armyUsed() + ' / ' + CW.capacity());
    setText(scEls.command, '');
    setText(scEls.leaders, Object.keys(st.roster).length + ' / ' + LEADERS.length);
    setText(scEls.doctrines, st.council && st.council.picks ? 'Pick one' : String(Object.keys(st.doctrines).length));
    const n = CW.riftShards();
    setText(scEls.rift, n ? '+' + fmt(n) : 'Stage 40');
    setText(scEls.options, '');
    const alertD = !!(st.council && st.council.picks);
    const b = el.shortcuts.querySelector('[data-sc="doctrines"]');
    if (b._a !== alertD) b.classList.toggle('alert', (b._a = alertD));
    // a dot on Team or Codex when a leader can prestige
    const cmd = [st.main].concat(st.partners);
    let teamP = false;
    let anyP = false;
    for (const id in st.roster) {
      const gl = CW.prestigeGoal(id);
      if (gl && gl.done) {
        anyP = true;
        if (cmd.includes(id)) teamP = true;
      }
    }
    const bt = el.shortcuts.querySelector('[data-sc="command"]');
    if (bt._a !== teamP) bt.classList.toggle('alert', (bt._a = teamP));
    const bc = el.shortcuts.querySelector('[data-sc="leaders"]');
    if (bc._a !== anyP) bc.classList.toggle('alert', (bc._a = anyP));
  }

  function panelSig() {
    const st = S();
    const base = [tab, st.main, st.partners.join(',')];
    if (tab === 'army') {
      const ids = ownedList();
      base.push(ids.join(','), st.eraReached, st.buyMode, JSON.stringify(st.uattr), ids.map((id) => CW.uslots(id)).join(''));
      base.push((st.champs || []).join(','), CW.champSlots(), CW.champMax(), st.best > CW.PATH_LEN);
    }
    const presSig = () => JSON.stringify(st.prest) + JSON.stringify(st.spEq) + CW.prestigeUnlocked();
    if (tab === 'leaders') base.push(Object.entries(st.roster).map(([k, r]) => k + r.stars).join(','), presSig());
    if (tab === 'command') base.push([st.main].concat(st.partners).map((id) => st.roster[id].stars + ':' + CW.equippedIndex(id)).join(','), Object.keys(st.roster).length, !!st.council, JSON.stringify(st.pos), presSig(), [st.main].concat(st.partners).map((id) => { const gl = CW.prestigeGoal(id); return gl && gl.done ? 1 : 0; }).join(''));
    if (tab === 'doctrines') base.push(JSON.stringify(st.doctrines), !!st.council);
    if (tab === 'rift') base.push(st.runMax, Math.floor(Math.log10(st.shards + 1) * 20));
    if (tab === 'options') base.push(st.sound, st.auto.push, st.auto.special, st.guide && st.guide.on, st.guide && st.guide.chat);
    if (tab === 'guide') base.push(Object.keys(st.guide.seen).length, st.guide.on);
    return base.join('|');
  }

  function renderPanel() {
    lastSig = panelSig();
    const f = { army: renderArmy, command: renderCommand, leaders: renderLeaders, doctrines: renderDoctrines, rift: renderRift, options: renderOptions, guide: renderGuide }[tab];
    el.panel.innerHTML = f();
    if (tab === 'leaders' && cxQuery) filterCodex();
    updatePanel();
  }
  function updatePanel() {
    if (panelSig() !== lastSig) return renderPanel();
    const st = S();
    // buying buttons fill up as you save towards them
    const money = (b, cost, label, small) => {
      const ok = cost <= st.gold;
      setClass(b, 'buy ' + (ok ? 'ok' : 'save'));
      if (b.disabled === ok) b.disabled = !ok;
      if (!ok) {
        const p = Math.floor((100 * st.gold) / cost) + '%';
        if (b._p !== p) b.style.setProperty('--p', (b._p = p));
      }
      setText(b.firstChild, ok || small ? label : label + ' · ' + Math.floor((100 * st.gold) / cost) + '%');
      setText(b.lastChild, fmt(cost));
    };
    if (tab === 'army') {
      const bb = el.panel.querySelector('[data-act="best"]');
      if (bb) {
        const best = CW.bestBuy();
        setText(el.panel.querySelector('[data-bestd]'), best ? bestText(best) : 'Nothing to upgrade yet');
        if (best) money(bb, best.cost, 'Upgrade');
        else if (!bb.disabled) bb.disabled = true;
      }
      const au = el.panel.querySelector('[data-act="autoup"]');
      if (au && au.checked !== !!st.auto.upgrade) au.checked = !!st.auto.upgrade;
      el.panel.querySelectorAll('[data-act="recruit"]').forEach((b) => {
        const id = b.dataset.id;
        const n = st.buyMode === 'max' ? Math.max(1, CW.maxRecruit(id)) : st.buyMode;
        money(b, CW.recruitCost(id, n), 'Recruit ' + n);
      });
      el.panel.querySelectorAll('[data-act="buy"]').forEach((b) => {
        const id = b.dataset.id;
        const n = st.buyMode === 'max' ? Math.max(1, CW.maxBuy(id)) : st.buyMode;
        money(b, CW.unitCost(id, n), 'Train +' + n);
      });
      el.panel.querySelectorAll('[data-stat]').forEach((s) => {
        const id = s.dataset.stat;
        const u = CW.unitStats(id);
        setText(s, 'Lv ' + CW.unitLevel(id) + ' · DMG ' + fmt(u.atk) + (u.aspd >= 0.005 ? ' · SPD +' + Math.round(u.aspd * 100) + '%' : '') + ' · HP ' + fmt(u.hp));
      });
      el.panel.querySelectorAll('[data-champ]').forEach((s) => {
        const c = CW.champStats(s.dataset.champ);
        setText(s, 'Lv ' + st.roster[s.dataset.champ].lv + ' · DMG ' + fmt(c.atk) + ' · HP ' + fmt(c.hp));
      });
      el.panel.querySelectorAll('[data-n]').forEach((s) => setText(s, String(st.army[s.dataset.n] || 0)));
      el.panel.querySelectorAll('[data-own]').forEach((s) => setText(s, 'of ' + CW.owned(s.dataset.own) + ' owned'));
      const used = CW.armyUsed();
      const cap = CW.capacity();
      const capEl = el.panel.querySelector('[data-cap]');
      if (capEl) setText(capEl, used + ' / ' + cap);
      const ownEl = el.panel.querySelector('[data-owned]');
      if (ownEl) setText(ownEl, 'You own ' + CW.ownedSize() + ' soldiers');
      const bar = el.panel.querySelector('[data-capbar]');
      if (bar) setW(bar, used / Math.max(1, cap));
      const ab = el.panel.querySelector('[data-act="autobuild"]');
      if (ab && ab.checked !== st.auto.build) ab.checked = st.auto.build;
      el.panel.querySelectorAll('[data-act="inc"]').forEach((b) => {
        const id = b.dataset.id;
        const dis = cap - used < CW.cpCost(id) || (st.army[id] || 0) >= CW.owned(id);
        if (b.disabled !== dis) b.disabled = dis;
      });
      el.panel.querySelectorAll('[data-act="dec"]').forEach((b) => {
        const dis = !st.army[b.dataset.id];
        if (b.disabled !== dis) b.disabled = dis;
      });
    }
    if (tab === 'command') {
      updateGoals(el.panel);
      el.panel.querySelectorAll('[data-act="trainl"]').forEach((b) => money(b, CW.trainCost(b.dataset.id), 'Train', true));
      el.panel.querySelectorAll('[data-lv]').forEach((s) => setText(s, 'Lv ' + st.roster[s.dataset.lv].lv));
    }
    if (tab === 'rift') {
      const b = el.panel.querySelector('[data-rift]');
      if (b) setText(b, fmt(CW.riftShards()));
    }
  }

  function bestText(b) {
    if (b.kind === 'train') return 'Train ' + UNIT[b.id].name + ' to Lv ' + (CW.unitLevel(b.id) + 1);
    if (b.kind === 'recruit') return 'Recruit one more ' + UNIT[b.id].name;
    return 'Train ' + short(b.id) + ' to Lv ' + (S().roster[b.id].lv + 1);
  }
  let reserveOpen = false;
  el.panel.addEventListener('toggle', (e) => {
    if (e.target.matches && e.target.matches('details.reserve')) reserveOpen = e.target.open;
    if (e.target.matches && e.target.matches('details.spfold')) {
      const id = e.target.closest('[data-card]') && e.target.closest('[data-card]').dataset.card;
      if (id) e.target.open ? spOpen.add(id) : spOpen.delete(id);
    }
  }, true);
  const ROLE_ORDER = { inf: 0, rng: 1, cav: 2, hvy: 3 };
  // unit types you own soldiers of
  function ownedList() {
    const st = S();
    return Object.keys(st.owned)
      .filter((id) => st.owned[id] > 0 && UNIT[id] && UNIT[id].era <= st.eraReached)
      .sort();
  }
  // the army: soldiers you own (bought with gold), how many of each march into battle, their training and attributes
  function renderArmy() {
    const st = S();
    const units = CW.unlockedUnits().slice().sort((a, b) => b.era - a.era || ROLE_ORDER[a.role] - ROLE_ORDER[b.role]);
    const mine = ownedList();
    const own = units.filter((u) => mine.includes(u.id)).sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || b.era - a.era);
    const rest = units.filter((u) => !mine.includes(u.id));
    const topEra = rest.length ? rest[0].era : -1;
    const fresh = rest.filter((u) => u.era === topEra);
    const older = rest.filter((u) => u.era !== topEra);
    const card = (u) => {
      const on = mine.includes(u.id);
      const slots = CW.uslots(u.id);
      const eq = st.uattr[u.id] || [];
      const ua = on
        ? `<div class="uas">${[0, 1, 2]
            .slice(0, slots)
            .map((i) => {
              const a = CW.UATTR[eq[i]];
              return a
                ? `<button class="ua" data-act="uaslot" data-id="${u.id}" data-i="${i}" title="${esc(a.d)}"><b>${esc(a.name)}</b><span>${esc(a.d)}</span></button>`
                : `<button class="ua empty" data-act="uaslot" data-id="${u.id}" data-i="${i}"><b>+ Equip</b><span>Empty slot</span></button>`;
            })
            .join('')}${slots < 3 ? `<span class="ua-next">Slot ${slots + 1} at Lv ${slots === 1 ? 10 : 30}</span>` : ''}</div>`
        : '';
      // with Auto-build on, the count just says how many march in; turn it off to set it by hand
      const ctl = on
        ? `<div class="row"><div class="cnt" aria-label="Soldiers marching into battle">${st.auto.build ? '' : `<button class="sq" data-act="dec" data-id="${u.id}" data-hold aria-label="One fewer in battle">−</button>`}<b data-n="${u.id}">${st.army[u.id] || 0}</b>${st.auto.build ? '' : `<button class="sq" data-act="inc" data-id="${u.id}" data-hold aria-label="One more in battle">+</button>`}<span class="of" data-own="${u.id}"></span></div><span class="st" data-stat="${u.id}"></span></div>`
        : '';
      const tr = TRAITS[u.trait] || '';
      return `<div class="ucard ${on ? 'on' : ''}"><img class="px" src="${CW.unitURL(u.id)}" alt=""><div class="nm">${esc(u.name)} <span class="tag ${u.role}">${ROLES[u.role].name}</span></div><div class="meta" title="${esc(tr)}">${esc(ERAS[u.era].name)} · ${CW.cpCost(u.id)} capacity${tr ? ' · ' + esc(tr.split(':')[0]) : ''}</div>${ctl}
        <div class="buys ${on ? '' : 'one'}"><button class="buy" data-act="recruit" data-id="${u.id}" data-hold><span></span><b></b></button>${on ? `<button class="buy" data-act="buy" data-id="${u.id}" data-hold><span></span><b></b></button>` : ''}</div>${ua}</div>`;
    };
    return `<div class="phead"><h2>Army</h2><div class="seg" role="group" aria-label="How many to buy">${[1, 10, 'max']
      .map((m) => `<button data-act="mode" data-m="${m}" aria-pressed="${st.buyMode === m}">${m === 'max' ? 'Max' : '×' + m}</button>`)
      .join('')}</div></div>
      <div class="capline"><span>In battle</span><div class="capbar"><i data-capbar></i></div><b data-cap></b><span data-owned></span></div>
      <div class="bestup"><div class="bu-t"><b>Best upgrade</b><small data-bestd></small></div><button class="buy" data-act="best" data-hold><span></span><b></b></button></div>
      <div class="armyopts"><label class="tog"><input type="checkbox" data-act="autobuild" ${st.auto.build ? 'checked' : ''}><span>Auto-build<small>${st.auto.build ? 'Your best soldiers march in' : 'You choose who marches in'}</small></span></label><label class="tog"><input type="checkbox" data-act="autoup" ${st.auto.upgrade ? 'checked' : ''}><span>Auto-upgrade<small>Spends gold on the best upgrade</small></span></label></div>
      ${renderRanks()}
      <div class="ugrid">${own.map(card).join('')}</div>
      ${fresh.length ? `<div class="sub">Recruit from the ${esc(ERAS[topEra].name)}</div><div class="ugrid">${fresh.map(card).join('')}</div>` : ''}
      ${older.length ? `<details class="reserve" ${reserveOpen ? 'open' : ''}><summary>Older units · ${older.length}</summary><div class="ugrid">${older.map(card).join('')}</div></details>` : ''}`;
  }

  // leaders in the ranks: after the endgame, recruited leaders can take soldiers' places on the front line
  function champLine(id) {
    const at = CW.attr(id, 0);
    return `${esc(at.name)}: ${esc(CW.attrText(id, 0, CW.champAttrK(id)))}`;
  }
  function champRole(id) {
    return CW.champFighter(id) ? 'Fighter · hits hard, lasts long' : 'Thinker · brings more of their attribute';
  }
  function renderRanks() {
    const st = S();
    if (!CW.champUnlocked()) return '';
    const slots = CW.champSlots();
    const max = CW.champMax();
    const on = CW.champs();
    const cost = CW.champCost();
    const next = CW.champNextSlot();
    let cells = '';
    for (let i = 0; i < slots; i++) {
      const id = on[i];
      if (id) {
        const l = LEADER[id];
        const r = st.roster[id];
        cells += `<div class="rk"><img class="px" src="${CW.headURL(id)}" alt=""><div class="rk-b"><b>${esc(l.name)} ${stars(r.stars)}</b><small>${esc(CLASSES[l.cls].name)} · ${champRole(id)}</small><small class="at">${champLine(id)}</small><small class="st" data-champ="${id}"></small></div><button class="sq rm" data-act="rmchamp" data-id="${id}" aria-label="Send ${esc(l.name)} back to reserve">×</button></div>`;
      } else if (i < max) cells += `<button class="rk add" data-act="champ"><b>+ Add a leader</b><small>Takes ${cost} capacity from your soldiers</small></button>`;
      else cells += `<div class="rk lock"><b>Slot ${i + 1}</b><small>Needs ${(i + 1) * cost * 2} army capacity</small></div>`;
    }
    const waiting = (st.champs || []).length - on.length;
    return `<div class="ranks"><div class="rk-h"><h3>Leaders in the ranks</h3><span>${on.length} of ${slots} · ${cost} capacity each</span></div>
      ${next || waiting > 0 ? `<p class="note">${next ? `Next slot at stage ${next}.` : ''}${waiting > 0 ? ` ${waiting} more wait${waiting === 1 ? 's' : ''} for capacity.` : ''}</p>` : ''}
      <div class="rkgrid">${cells}</div></div>`;
  }
  function openRanks() {
    const st = S();
    const cmd = [st.main].concat(st.partners);
    const on = CW.champs();
    const list = Object.keys(st.roster)
      .filter((id) => !cmd.includes(id) && !on.includes(id))
      .sort((a, b) => st.roster[b].stars - st.roster[a].stars || LEADER[b].era - LEADER[a].era);
    showModal(
      'ranks',
      `<div class="who"><h2>Add a leader to the ranks</h2><small>They take ${CW.champCost()} capacity and fight on the front line. Fighters (warriors, conquerors, revolutionaries, defenders) hit harder and last longer; thinkers bring 50% more of their signature attribute.</small></div>
      ${list.length ? `<div class="chooser rkchooser">${list
        .map((id) => {
          const l = LEADER[id];
          return `<button class="pick" data-act="addchamp" data-id="${id}"><img class="px por" src="${CW.headURL(id)}" alt=""><span><em>${esc(CLASSES[l.cls].name)} · ${CW.champFighter(id) ? 'Fighter' : 'Thinker'}${st.roster[id].stars ? ' · ' + '★'.repeat(st.roster[id].stars) : ''}</em><b>${esc(l.name)}</b><small class="hint">${champLine(id)}</small></span></button>`;
        })
        .join('')}</div>` : '<p class="note">Every leader you have is already commanding or in the ranks. Beat more leaders to recruit them.</p>'}
      <div class="acts"><button class="btn ghost" data-act="close">Close</button></div>`
    );
  }

  // the Codex search box (it shows once you have more than 12 leaders)
  let cxQuery = '';
  // only the leaders you have recruited, as a grid of portraits grouped by era: tap one for a quick look, press and
  // hold to read everything about them
  function renderLeaders() {
    const st = S();
    const mine = LEADERS.filter((l) => st.roster[l.id]);
    let h = `<div class="phead"><h2>Codex · ${mine.length}</h2></div>`;
    if (mine.length > 12) h += `<div class="cxtop"><input type="search" data-cx placeholder="Search your leaders" aria-label="Search your leaders" value="${esc(cxQuery)}"></div>`;
    h += `<p class="note">Tap a leader for a quick look. Press and hold to read all about them.</p>`;
    for (let e = 0; e <= NERA; e++) {
      const got = mine.filter((l) => l.era === e);
      if (!got.length) continue;
      h += `<div class="cxera"><div class="erahead">${e < NERA ? esc(ERAS[e].roman + ' · ' + ERAS[e].name) : 'Mysteries'}</div><div class="cxg">${got
        .map((l) => {
          const r = st.roster[l.id];
          const gl = CW.prestigeGoal(l.id);
          const cls = l.id === st.main ? 'main' : st.partners.includes(l.id) ? 'mine' : '';
          const hay = [l.name, l.title, CLASSES[l.cls].name, ERAS[Math.min(l.era, NERA - 1)].name].concat([0, 1, 2].map((i) => CW.attr(l.id, i).name), CW.SPECIALS[l.id].map((x) => x[0])).join(' ').toLowerCase();
          return `<button class="cxt ${cls}${gl && gl.done ? ' pre' : ''}" data-lead="${l.id}" data-hay="${esc(hay)}" title="${esc(l.name)}"><img class="px" src="${CW.portraitURL(l.id)}" alt=""><b>${esc(short(l.id))}</b><span class="cx-r">${pips(l.id)}${stars(r.stars)}</span></button>`;
        })
        .join('')}</div></div>`;
    }
    if (!mine.length) h += `<p class="note">Beat a leader battle to recruit your first leader.</p>`;
    return h + '<p class="foot">Real people appear here as pixel caricatures in a work of fiction. Inclusion is not endorsement; the dictators\' bios note their crimes.</p>';
  }
  // a quick look at a leader: who they are and the special they use; holding opens the whole page
  const peekEl = document.createElement('div');
  peekEl.className = 'spop peek';
  peekEl.hidden = true;
  document.body.appendChild(peekEl);
  function peek(id, tile) {
    const l = LEADER[id];
    const sp = CW.special(id);
    const r = S().roster[id];
    peekEl.innerHTML = `<div class="pk"><img class="px" src="${CW.portraitURL(id)}" alt=""><div><b>${esc(l.name)}</b><small>${esc(l.title)}</small><small>${esc(CLASSES[l.cls].name)} · best ${CW.prefPos(id) === 'front' ? 'at the front' : 'behind the army'} · Lv ${r.lv} ${stars(r.stars)}</small></div></div>
      <div class="spb cur"><b><i class="kn">${kicon(sp.t)}${esc(sp.name)}</i><span>${KIND[sp.t]}</span></b><small>${esc(CW.specialText(sp))}</small></div>
      ${CW.prestigeGoal(id) && CW.prestigeGoal(id).done ? '<p class="pkh pkr">Ready to prestige! Hold to open their page.</p>' : `<p class="pkh">Press and hold ${esc(short(id))} to read all about them</p>`}`;
    peekEl.hidden = false;
    const rr = tile.getBoundingClientRect();
    const w = peekEl.offsetWidth;
    const hgt = peekEl.offsetHeight;
    peekEl.style.left = Math.max(12, Math.min(innerWidth - w - 12, rr.left + rr.width / 2 - w / 2)) + 'px';
    peekEl.style.top = (rr.bottom + 8 + hgt < innerHeight - 8 ? rr.bottom + 8 : Math.max(8, rr.top - hgt - 8)) + 'px';
    peekEl.style.bottom = 'auto';
  }
  const unpeek = () => (peekEl.hidden = true);
  document.addEventListener('pointerdown', (e) => {
    if (!peekEl.hidden && !e.target.closest('.peek')) unpeek();
  }, true);
  let cxHold = null;
  el.panel.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('[data-lead]');
    if (!t || (e.pointerType === 'mouse' && e.button !== 0)) return;
    try {
      t.setPointerCapture(e.pointerId);
    } catch (err) {}
    t.classList.add('pressing');
    cxHold = { id: t.dataset.lead, t, x: e.clientX, y: e.clientY, opened: false };
    cxHold.timer = setTimeout(() => {
      if (!cxHold || cxHold.t !== t) return;
      cxHold.opened = true;
      t.classList.remove('pressing');
      SFX.play('blip');
      unpeek();
      openLeader(cxHold.id);
    }, HOLD_MS);
  });
  function cxEnd(tap) {
    if (!cxHold) return;
    clearTimeout(cxHold.timer);
    cxHold.t.classList.remove('pressing');
    const h = cxHold;
    cxHold = null;
    if (tap && !h.opened) {
      if (h.t.dataset.tap) teamTap(h.t);
      else peek(h.id, h.t);
    }
  }
  el.panel.addEventListener('pointerup', (e) => { if (cxHold) cxEnd(true); });
  el.panel.addEventListener('pointercancel', () => cxEnd(false));
  el.panel.addEventListener('pointermove', (e) => {
    if (cxHold && !cxHold.opened && Math.hypot(e.clientX - cxHold.x, e.clientY - cxHold.y) > 14) cxEnd(false);
  });
  el.panel.addEventListener('contextmenu', (e) => {
    if (e.target.closest('[data-lead]')) e.preventDefault();
  });
  // keyboards: Enter opens the whole page
  el.panel.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lead]');
    if (t && e.detail === 0) t.dataset.tap ? teamTap(t) : openLeader(t.dataset.lead);
  });
  function filterCodex() {
    const q = cxQuery.trim().toLowerCase();
    el.panel.querySelectorAll('.cxera').forEach((grp) => {
      let n = 0;
      grp.querySelectorAll('.cxt').forEach((c) => {
        const ok = !q || c.dataset.hay.includes(q);
        c.hidden = !ok;
        if (ok) n++;
      });
      grp.hidden = n === 0;
    });
  }


  function renderDoctrines() {
    const st = S();
    const owned = DOCTRINES.filter((d) => st.doctrines[d.id]).sort((a, b) => b.r - a.r); // rarest first
    return `<div class="phead"><h2>Doctrines · ${owned.length}</h2>${st.council && st.council.picks ? '<button class="btn blue" data-act="council">Pick one</button>' : ''}</div>
      <p class="note">Each War Council offer rolls a rarity first; rarer doctrines are much stronger.</p>${tierOdds()}
      ${owned.length ? `<div class="dgrid">${owned.map((d) => `<div class="doc r${d.r}"><span class="rar">${RARITY[d.r]} · ${st.doctrines[d.id]}/${d.max}</span><span class="nm">${esc(d.name)}</span><small>${esc(d.d)}</small></div>`).join('')}</div>` : '<p class="note">Win a leader battle to pick your first one.</p>'}`;
  }

  function renderRift() {
    const st = S();
    const n = CW.riftShards();
    return `<div class="phead"><h2>Time Rift</h2></div>
      <div class="big">${fmt(st.shards)}</div><p class="note">Chrono Shards: +${fmt(st.shards * 5)}% ATK, HP and gold, forever.</p>
      <p class="bio">Restart from stage 1 for <b data-rift>${fmt(n)}</b> more shards. You keep your leaders.</p>
      <button class="btn blue" data-act="rift" ${n ? '' : 'disabled'}>${n ? 'Open the rift' : 'Reach stage 40 to open'}</button>`;
  }

  function renderOptions() {
    const st = S();
    const s = st.stats;
    return `<div class="phead"><h2>Settings</h2></div>
      <h3 class="sh">Battle</h3>
      <div class="sets">
        <label class="tog"><input type="checkbox" data-act="autopush" ${st.auto.push ? 'checked' : ''}><span>Auto-advance<small>Move on to the next stage after each win</small></span></label>
        <label class="tog"><input type="checkbox" data-act="autospecial" ${st.auto.special !== false ? 'checked' : ''}><span>Auto specials<small>Charged specials fire by themselves</small></span></label>
        <label class="tog"><input type="checkbox" data-act="autozoom" ${st.auto.zoom !== false ? 'checked' : ''}><span>Camera zoom<small>Zoom in on small battles</small></span></label>
        <label class="tog"><input type="checkbox" data-act="sound" ${st.sound ? 'checked' : ''}><span>Sound</span></label>
      </div>
      <h3 class="sh">Nib Nub</h3>
      <div class="sets">
        <label class="tog"><input type="checkbox" data-act="tips" ${st.guide.on !== false ? 'checked' : ''}><span>Lessons<small>He explains new things as they happen</small></span></label>
        <label class="tog"><input type="checkbox" data-act="chat" ${st.guide.chat !== false ? 'checked' : ''}><span>Chatter<small>He reacts to what happens in battle</small></span></label>
      </div>
      <p class="btnrow"><button class="btn ghost" data-act="openguide">Open his Guide</button><button class="btn ghost" data-act="guidereset">Start the lessons again</button></p>
      <h3 class="sh">Save</h3>
      <p class="btnrow"><button class="btn ghost" data-act="save">Save now</button><button class="btn ghost" data-act="export">Export</button><button class="btn ghost" data-act="import">Import</button><button class="btn red" data-act="reset">Reset game</button></p>
      <div id="saveBox"></div>
      <p class="note">${Math.floor(s.time / 3600)}h ${Math.floor((s.time % 3600) / 60)}m played · ${fmt(s.bosses)} leaders beaten · ${fmt(s.kills)} enemy soldiers defeated</p>
      <p class="foot">Real people appear here as pixel caricatures in a work of fiction. Inclusion is not endorsement; the dictators' bios note their crimes.</p>`;
  }

  el.panel.addEventListener('click', (e) => {
    const card = e.target.closest('[data-card]');
    if (card && !e.target.closest('[data-act], details')) return openLeader(card.dataset.card);
    const b = e.target.closest('[data-act]');
    if (!b) return;
    SFX.ensure();
    const st = S();
    const act = b.dataset.act;
    // buttons that repeat while held act here on a tap or a key press; a hold has already done its work
    if (b.hasAttribute('data-hold')) {
      if (b._rep) b._rep = false;
      else holdStep(b);
      return;
    }
    if (act === 'mode') {
      st.buyMode = b.dataset.m === 'max' ? 'max' : +b.dataset.m;
      renderPanel();
    } else if (act === 'pos') {
      CW.setPos(b.dataset.id, b.dataset.pos);
      renderPanel();
    } else if (act === 'tslot') teamTap(b);
    else if (act === 'uaslot') openUAttr(b.dataset.id, +b.dataset.i);
    else if (act === 'champ') openRanks();
    else if (act === 'guidereset') {
      st.guide = { seen: {}, on: true, chat: st.guide.chat };
      toast('Nib Nub will explain everything again', 'blue');
      renderPanel();
    }
    else if (act === 'eqsp') {
      if (CW.equipSpecial(b.dataset.id, +b.dataset.i)) SFX.play('buy');
      renderPanel();
    } else if (act === 'prestige') {
      CW.doPrestige(b.dataset.id);
      renderPanel();
    }
    else if (act === 'rmchamp') {
      CW.setChamp(b.dataset.id, false);
      renderPanel();
    } else if (act === 'council') openCouncil();
    else if (act === 'leader') openLeader(b.dataset.id);
    else if (act === 'openguide') openSheet('guide');
    else if (act === 'rift') openRiftConfirm();
    else if (act === 'save') {
      save();
      toast('Game saved', '');
    } else if (act === 'export') {
      const code = btoa(unescape(encodeURIComponent(JSON.stringify(CW.serialize()))));
      $('#saveBox').innerHTML = `<p class="note">Copy this code and keep it somewhere safe.</p><textarea id="saveCode" readonly></textarea><p><button class="btn ghost" data-act="copy">Copy code</button></p>`;
      $('#saveCode').value = code;
    } else if (act === 'copy') {
      const t = $('#saveCode');
      t.select();
      try {
        navigator.clipboard.writeText(t.value).then(() => toast('Save code copied', ''), () => toast('Select the code and copy it', ''));
      } catch (err) {
        toast('Select the code and copy it', '');
      }
    } else if (act === 'import') {
      $('#saveBox').innerHTML = `<p class="note">Paste a save code, then load it. This replaces your current game.</p><textarea id="importCode"></textarea><p><button class="btn" data-act="doimport">Load save</button></p>`;
    } else if (act === 'doimport') {
      try {
        const obj = JSON.parse(decodeURIComponent(escape(atob($('#importCode').value.trim()))));
        if (CW.load(obj)) {
          started = true;
          save();
          syncControls();
          renderDeck();
          renderPanel();
          toast('Save loaded', '');
        } else throw new Error('bad');
      } catch (err) {
        toast("That code didn't work", 'red');
      }
    } else if (act === 'reset') openResetConfirm();
  });
  // +/- buttons repeat while held, so a big army builds quickly
  function armyStep(b) {
    const id = b.dataset.id;
    const n = S().army[id] || 0;
    CW.setCount(id, n + (b.dataset.act === 'inc' ? 1 : -1));
    updatePanel();
  }
  // one step of a button that repeats while held: +/- soldiers, Recruit, Train, a leader's Train and Upgrade
  function holdStep(b) {
    const act = b.dataset.act;
    if (act === 'inc' || act === 'dec') {
      armyStep(b);
      return true;
    }
    const st = S();
    const id = b.dataset.id;
    const n = st.buyMode === 'max' ? 'max' : st.buyMode;
    let ok = false;
    if (act === 'buy') ok = CW.buyUnit(id, n);
    else if (act === 'recruit') ok = CW.recruit(id, n);
    else if (act === 'trainl') ok = CW.train(id);
    else if (act === 'best') ok = CW.buyBest();
    if (ok) SFX.play('buy');
    updatePanel();
    return ok;
  }
  // +/- step at once and keep going while held; buying buttons wait a moment before repeating, so a finger that
  // starts a scroll on one never buys anything (the browser cancels the press as soon as the page scrolls)
  let holdT = null;
  const stopHold = () => {
    clearTimeout(holdT);
    holdT = null;
  };
  el.panel.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-hold]');
    if (!b || b.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
    SFX.ensure();
    const army = b.dataset.act === 'inc' || b.dataset.act === 'dec';
    b._rep = army;
    if (army) armyStep(b);
    let gap = army ? 320 : 450;
    const rep = () => {
      if (!b.isConnected || b.disabled) return stopHold();
      b._rep = true;
      if (!holdStep(b) && !army) return stopHold();
      gap = Math.max(army ? 45 : 70, gap * 0.8);
      holdT = setTimeout(rep, gap);
    };
    stopHold();
    holdT = setTimeout(rep, gap);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => el.panel.addEventListener(ev, stopHold));
  el.panel.addEventListener('input', (e) => {
    if (e.target.matches('[data-cx]')) {
      cxQuery = e.target.value;
      filterCodex();
    }
    if (e.target.matches('[data-bq]')) {
      benchQ = e.target.value.trim().toLowerCase();
      el.panel.querySelectorAll('.bench .cxt').forEach((c) => (c.hidden = !!benchQ && !c.dataset.hay.includes(benchQ)));
    }
  });
  el.panel.addEventListener('change', (e) => {
    if (e.target.dataset.act === 'autopush') {
      CW.setAuto('push', e.target.checked);
      return;
    }
    if (e.target.dataset.act === 'autospecial') {
      CW.setAuto('special', e.target.checked);
      return;
    }
    if (e.target.dataset.act === 'autozoom') {
      CW.setAuto('zoom', e.target.checked);
      return;
    }
    if (e.target.dataset.act === 'tips') {
      S().guide.on = e.target.checked;
      react(e.target.checked);
      return;
    }
    if (e.target.dataset.act === 'chat') {
      S().guide.chat = e.target.checked;
      react(e.target.checked);
      return;
    }
    if (e.target.dataset.act === 'autobuild') {
      CW.setAuto('build', e.target.checked);
      renderPanel();
      return;
    }
    if (e.target.dataset.act === 'autoup') {
      S().auto.upgrade = e.target.checked;
      toast(e.target.checked ? 'Auto-upgrade on: your gold goes to the best upgrade' : 'Auto-upgrade off', '');
      return;
    }
    if (e.target.dataset.act === 'sound') {
      S().sound = e.target.checked;
      SFX.ensure();
    }
  });

  // ------------------------------------------------------------ modals
  function showModal(kind, html) {
    modalKind = kind;
    el.dlg.innerHTML = html;
    el.dlg.scrollTop = 0; // every dialog opens at its top, whatever the last one was scrolled to
    el.modal.classList.toggle('stuck', kind === 'start' || kind === 'story');
    el.modal.hidden = false;
    guideTick(0); // Nib Nub makes way (or moves up above it) at once, never a moment on top of a dialog
    const f = el.dlg.querySelector('button');
    if (f && kind !== 'council') f.focus({ preventScroll: true });
  }
  function closeModal() {
    if (modalKind === 'start') return;
    if (modalKind === 'council') {
      CW.councilClose();
      picker = null;
    }
    modalKind = null;
    el.modal.hidden = true;
    el.dlg.innerHTML = '';
  }
  el.modal.addEventListener('click', (e) => {
    if (e.target === el.modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.matches && e.target.matches('input,textarea,select') && (e.key !== 'Escape' || e.target.matches('textarea'))) return;
    if (modalKind) {
      if (e.key === 'Escape' && modalKind !== 'story') closeModal();
      return;
    }
    if (!el.spop.hidden && e.key === 'Escape') return closeSpecials();
    if (!el.sheet.hidden && e.key === 'Escape') return closeSheet();
    if (e.key === ' ' && !e.target.closest('button')) {
      e.preventDefault();
      SFX.ensure();
      if (!holdBattle() && tapOn() && CW.tap()) SFX.play('tap');
    }
  });

  function openStart() {
    const starters = LEADERS.filter((l) => l.starter);
    showModal(
      'start',
      `<h2>Chrono Command</h2>
      <p class="bio">Lead history's commanders on a war through time. Your army fights by itself; you make it stronger and beat each era's leaders to recruit them.</p>
      <div class="nibhead"><img class="nib" src="img/nibnub.png" alt=""><div><b>Hello! I am Nib Nub.</b><p>I will be your guide. Pick a commander and Nib Nub will explain everything as you play.</p></div></div>
      <h3>Pick your commander</h3>
      <div class="starters">${starters
        .map((l) => `<button class="starter" data-start="${l.id}"><img class="px" src="${CW.portraitURL(l.id)}" alt=""><b>${esc(l.name)}</b><small><span class="an">${esc(l.skills[0].n)}</span> ${esc(CW.attrText(l.id, 0))}</small></button>`)
        .join('')}</div>`
    );
  }
  el.dlg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    SFX.ensure();
    if (b.dataset.start) {
      CW.newGame(b.dataset.start);
      started = true;
      modalKind = null;
      el.modal.hidden = true;
      syncControls();
      renderDeck();
      renderPanel();
      save();
      return;
    }
    const act = b.dataset.act;
    if (act === 'close') closeModal();
    else if (act === 'doc') {
      if (CW.councilPick(b.dataset.id)) SFX.play('buy');
      renderCouncil();
    } else if (act === 'reroll') {
      CW.councilReroll();
      renderCouncil();
    } else if (act === 'cslot') {
      // the first tap arms the spot, a second tap on it (quick, as a double-tap, or a moment later) makes the move
      const c = S().council;
      const w = +b.dataset.w;
      const now = performance.now();
      if (c && cArm && cArm.w === w && cArm.lid === c.lid && now - cArm.t < 2500) {
        cArm = null;
        if (placeLeader(c.lid, w)) {
          SFX.play('buy');
          toast(`${short(c.lid)} is your ${w === 0 ? 'commander' : 'partner'} now`, '');
        } else toast('Your commander spot always needs a leader', 'red');
      } else if (c) cArm = { w, lid: c.lid, t: now };
      renderCouncil();
    } else if (act === 'equip') {
      if (CW.equip(b.dataset.id, +b.dataset.i, b.dataset.a || null)) SFX.play('buy');
      closeModal();
      renderPanel();
    } else if (act === 'addchamp') {
      if (CW.setChamp(b.dataset.id, true)) SFX.play('buy');
      closeModal();
      renderPanel();
    } else if (act === 'place') {
      const id = b.dataset.id;
      if (placeLeader(id, +b.dataset.w)) SFX.play('buy');
      if (modalKind === 'leader') openLeader(id);
      else closeModal();
    } else if (act === 'later') {
      modalKind = null;
      picker = null;
      el.modal.hidden = true;
    } else if (act === 'train') {
      if (CW.train(b.dataset.id)) SFX.play('buy');
      openLeader(b.dataset.id);
    } else if (act === 'eqsp') {
      if (CW.equipSpecial(b.dataset.id, +b.dataset.i)) SFX.play('buy');
      openLeader(b.dataset.id);
    } else if (act === 'prestige') {
      CW.doPrestige(b.dataset.id);
      openLeader(b.dataset.id);
    } else if (act === 'dorift') {
      const n = CW.rift();
      closeModal();
      if (n) {
        toast('+' + fmt(n) + ' Chrono Shards. Back to ' + fmtYear(-10000), 'blue');
        SFX.play('era');
        renderDeck();
        renderPanel();
        save();
      }
    } else if (act === 'doreset') {
      try {
        localStorage.removeItem(CW.SAVE_KEY);
      } catch (err) {}
      started = false;
      modalKind = null;
      CW.newGame('sun_tzu');
      renderDeck();
      renderPanel();
      openStart();
    }
  });

  // pick an attribute for one slot of a unit type; every soldier of that type gets it
  function openUAttr(id, slot) {
    const st = S();
    const u = UNIT[id];
    const eq = st.uattr[id] || [];
    const list = CW.unlockedUAttrs();
    const locked = CW.UATTRS.filter((a) => a.era > st.eraReached);
    showModal(
      'uattr',
      `<div class="lead" style="grid-template-columns:auto minmax(0,1fr)"><img class="px" src="${CW.unitURL(id)}" alt="" style="width:52px;height:52px"><div class="who"><h2>${esc(u.name)}</h2><small>Attribute slot ${slot + 1} of ${CW.uslots(id)} · every ${esc(u.name)} in your army gets it</small></div></div>
      <div class="chooser uachooser">${list
        .map((a) => {
          const at = eq.indexOf(a.id);
          const note = at === slot ? 'Equipped' : at >= 0 ? 'In slot ' + (at + 1) + ' (swaps)' : ERAS[a.era].name;
          return `<button class="pick ${at === slot ? 'sel' : ''}" data-act="equip" data-id="${id}" data-i="${slot}" data-a="${a.id}"><span><em>${esc(note)}</em><b>${esc(a.name)}</b><small class="hint">${esc(a.d)}</small></span></button>`;
        })
        .join('')}${eq[slot] ? `<button class="pick" data-act="equip" data-id="${id}" data-i="${slot}" data-a=""><span><em>Clear</em><b>Empty slot</b></span></button>` : ''}</div>
      ${locked.length ? `<p class="note">${locked.length} more unlock in later eras.</p>` : ''}
      <div class="acts"><button class="btn ghost" data-act="close">Close</button></div>`
    );
  }

  // the chance of each rarity for every War Council offer, as coloured chips
  // the rarity tiers in order, from most common to rarest, as coloured chips (no numbers shown)
  const tierOdds = () => `<div class="odds">${CW.RARITY.map((n, r) => `<span class="doc r${r}"><span class="rar">${n}</span></span>`).join('')}</div>`;
  function openCouncil() {
    if (!S().council) return;
    picker = null;
    modalKind = 'council';
    el.modal.classList.remove('stuck');
    el.modal.hidden = false;
    renderCouncil();
    el.dlg.scrollTop = 0;
    guideTick(0);
  }
  function renderCouncil() {
    const st = S();
    const c = st.council;
    if (!c) return closeModal();
    const L = LEADER[c.lid];
    const r = st.roster[c.lid];
    const lead = r.stars ? `${L.name} earns a star (${r.stars}/5).` : `${L.name} joins you.`;
    const docs = c.picks
      ? `<div class="dgrid">${c.offers
          .map((id) => {
            const d = DOC[id];
            return `<button class="doc r${d.r}" data-act="doc" data-id="${id}"><span class="rar">${RARITY[d.r]} · owned ${st.doctrines[id] || 0}/${d.max}</span><span class="nm">${esc(d.name)}</span><small>${esc(d.d)}</small></button>`;
          })
          .join('')}</div><p><button class="btn ghost" data-act="reroll" ${CW.rerollCost() > st.gold ? 'disabled' : ''}>Redraw · ${fmt(CW.rerollCost())} gold</button></p>`
      : '';
    // your team: double-tap a spot (or tap it twice) to put the leader you just beat there; if they're already on the
    // team, the two swap places. Anything else is done in the Team tab.
    const cmd = [st.main, st.partners[0], st.partners[1]];
    const cmdLabel = ['Commander', 'Partner 1', 'Partner 2'];
    const nm = esc(short(c.lid));
    const onTeam = cmd.includes(c.lid);
    const cmdRow = cmd
      .map((id, w) => {
        const armed = cArm && cArm.w === w && cArm.lid === c.lid;
        const here = id === c.lid;
        const tag = here ? '<span class="newtag">New</span>' : '';
        const how = here ? '' : armed ? `<small class="hint arm">Tap again to put ${nm} here</small>` : '';
        if (!id) return `<button class="pick${armed ? ' armed' : ''}" data-act="cslot" data-w="${w}"><span></span><span><em>${cmdLabel[w]}</em><b>Empty</b>${how}</span></button>`;
        const l = LEADER[id];
        const sk = w === 0 ? l.skills[0].n + ' +2 more' : l.skills[1].n;
        return `<button class="pick${armed ? ' armed' : ''}${here ? ' isnew' : ''}" data-act="cslot" data-w="${w}"${here ? ' disabled' : ''}><img class="px" src="${CW.headURL(id)}" alt=""><span><em>${cmdLabel[w]}${tag}</em><b>${esc(l.name)}</b>${how || `<small class="hint">${esc(sk)}</small>`}</span></button>`;
      })
      .join('');
    const cmdNote = onTeam
      ? `${nm} is on your team. Double-tap another spot to swap them with that leader.`
      : `Double-tap a spot to put ${nm} there.`;
    el.dlg.innerHTML = `<div class="lead" style="grid-template-columns:auto minmax(0,1fr)"><img class="px" src="${CW.portraitURL(c.lid)}" alt=""><div class="who"><h2>War Council</h2><small>${esc(lead)}</small></div></div>
      ${c.picks ? `<h3>Pick a doctrine${c.picks > 1 ? ' · ' + c.picks + ' left' : ''}</h3>${tierOdds()}${docs}` : ''}
      <h3>Your team</h3><p class="note cnote">${cmdNote} Anything else: the Team tab.</p><div class="cmdrow">${cmdRow}</div>
      <div class="acts">${c.picks ? '<button class="btn ghost" data-act="later">Decide later</button>' : '<button class="btn" data-act="close">Back to battle</button>'}</div>`;
    const sig = c.picks ? c.offers.join(',') : '';
    if (sig && sig !== offerSig) {
      offerSig = sig;
      const div = c.offers.find((id) => DOC[id].r === 4);
      if (div) divineMoment(DOC[div]);
    }
    if (!c.picks) offerSig = '';
  }
  // a Divine doctrine on the table: a heavenly chime, a golden flash over the council, and Nib Nub can't contain himself
  let offerSig = '';
  function divineMoment(d) {
    SFX.play('divine');
    el.dlg.classList.remove('divine');
    void el.dlg.offsetWidth;
    el.dlg.classList.add('divine');
    clearTimeout(divineMoment._t);
    divineMoment._t = setTimeout(() => el.dlg.classList.remove('divine'), 1800);
    if (!chatOn() || (gCur && gCur.tip)) return;
    const set = moodSet('divine');
    showChat(fill(pick(set), { doc: d.name }), true, 'council');
  }

  // a recruited leader's page offers their team slots: commander, or partner in place of someone
  function teamButtons(id) {
    const st = S();
    const team = [st.main, st.partners[0] || null, st.partners[1] || null];
    let h = id === st.main ? '' : `<button class="btn blue" data-act="place" data-id="${id}" data-w="0">Make commander</button>`;
    for (const w of [1, 2]) {
      if (team[w] === id || (w === 2 && !team[1] && !team[2])) continue;
      h += `<button class="btn ghost" data-act="place" data-id="${id}" data-w="${w}">${team[w] ? 'Partner instead of ' + esc(short(team[w])) : 'Make partner'}</button>`;
    }
    return h;
  }
  function openLeader(id) {
    const st = S();
    const l = LEADER[id];
    const r = st.roster[id];
    const cl = CLASSES[l.cls];
    if (l.era === NERA && !r) {
      showModal('leader', `<div class="lead" style="grid-template-columns:auto minmax(0,1fr)"><img class="px" src="${CW.portraitURL(id, 'mystery')}" alt="" style="width:128px;height:128px"><div class="who"><h2>???</h2><small>A mystery from beyond the end of time</small></div></div><p class="bio">Someone, or something, waits where the timeline breaks. Finish the pathway all the way to the Future and keep going to find out who.</p><div class="acts"><button class="btn ghost" data-act="close">Close</button></div>`);
      return;
    }
    const role = id === st.main ? 'Your commander' : st.partners.includes(id) ? 'Your partner' : CW.champs().includes(id) ? 'In the ranks' : r ? 'In reserve' : l.starter ? 'Starter' : 'Not yet defeated · Stage ' + CW.bossStageOf(id);
    const labels = ['Signature · as commander', 'As commander or partner', 'As commander'];
    showModal(
      'leader',
      `<div class="lead" style="grid-template-columns:auto minmax(0,1fr)"><img class="px" src="${CW.portraitURL(id)}" alt="" style="width:128px;height:128px"><div class="who"><h2>${esc(l.name)}</h2><small>${esc(l.title)} · ${esc(l.yrs)}</small><small>${l.era === NERA ? 'Mystery · Shattered Time' : 'Era ' + ERAS[l.era].roman + ' · ' + ERAS[l.era].name} · ${esc(role)}</small>${r ? `<small>Level ${r.lv} ${stars(r.stars)}</small>` : ''}</div></div>
      ${r && id !== st.main ? `<div class="acts tm">${teamButtons(id)}</div>` : ''}
      <p class="bio">${esc(l.bio)}</p>
      <h3>Attributes · always on</h3><div class="sklist">${[0, 1, 2].map((i) => `<div class="sk"><em>${labels[i]}</em><b>${esc(CW.attr(id, i).name)}</b>: ${esc(CW.attrText(id, i, r ? CW.attrStrength(id, i === 1 && st.main !== id ? 'partner' : 'main') : 1))}</div>`).join('')}<div class="sk"><em>Commander bonus · ${esc(cl.name)}</em>${esc(cl.d)}</div></div>
      <h3>Specials · one equipped at a time ${pips(id)}</h3>${CW.prestigeUnlocked() ? '' : '<p class="note">Prestige opens once the main story is over (finish the Galactic Age). Goals count from then on.</p>'}<ul class="sps2">${specialRows(id, !!r)}</ul>
      <div class="sklist" style="margin-top:6px"><div class="sk"><em>Best position · ${CW.prefPos(id) === 'front' ? 'front lines' : 'behind the army'}</em>${esc(CW.posText(id))}</div>${CW.prestige(id) ? `<div class="sk"><em>Prestige ${CW.prestige(id)}</em>+${25 * CW.prestige(id)}% strength on the field, +${20 * CW.prestige(id)}% attribute strength, stronger specials</div>` : ''}</div>
      <p class="note">They work while this leader is standing. When you fight them, they power the enemy army instead.</p>
      <div class="acts">${r ? `<button class="btn" data-act="train" data-id="${id}" ${CW.trainCost(id) > st.gold ? 'disabled' : ''}>Train to Lv ${r.lv + 1} · ${fmt(CW.trainCost(id))}</button>` : ''}<button class="btn ghost" data-act="close">Close</button></div>`
    );
  }

  // put a recruited leader in a team slot (0 = commander, 1-2 = partners); someone already on the team trades places
  function placeLeader(id, w) {
    const st = S();
    const arr = [st.main, st.partners[0] || null, st.partners[1] || null];
    const at = arr.indexOf(id);
    if (at >= 0) arr[at] = arr[w];
    arr[w] = id;
    if (!arr[0]) arr[0] = id;
    const ok = CW.setCommand(arr[0], arr[1], arr[2]);
    if (ok) renderDeck();
    return ok;
  }
  function openRiftConfirm() {
    const n = CW.riftShards();
    if (!n) return;
    showModal('confirm', `<h2>Open a Time Rift?</h2><p class="bio">Back to stage 1 with <b>${fmt(n)}</b> more shards. Gold, upgrades and doctrines reset; your leaders stay.</p><div class="acts"><button class="btn ghost" data-act="close">Not yet</button><button class="btn blue" data-act="dorift">Open the rift</button></div>`);
  }
  function openResetConfirm() {
    showModal('confirm', `<h2>Reset everything?</h2><p class="bio">This deletes your save on this device: shards, leaders, all of it. It can't be undone.</p><div class="acts"><button class="btn ghost" data-act="close">Keep my game</button><button class="btn red" data-act="doreset">Reset game</button></div>`);
  }
  function openAway(sec, gold) {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    showModal('away', `<h2>While you were away</h2><p class="bio">Your army fought on for ${h ? h + 'h ' : ''}${m}m and brought back <b>${fmt(gold)}</b> gold.</p>${sec >= 8 * 3600 ? '<p class="note">Offline earnings cap at 8 hours. The Quartermaster doctrine raises the rate.</p>' : ''}<div class="acts"><button class="btn" data-act="close">Collect</button></div>`);
  }

  // ------------------------------------------------------------ events
  CW.on('victory', (r) => {
    SFX.play('win');
  });
  CW.on('council', () => {
    if (started && !modalKind) setTimeout(() => {
      if (!modalKind && S().council) openCouncil();
    }, 200);
  });
  CW.on('era', (info) => {
    SFX.play('era');
    const e = ERAS[info.era];
    toast(e.name + ': new units and attributes', 'blue');
  });
  CW.on('chaos', () => {
    SFX.play('era');
    toast('The timeline is broken: eras are mixed together', 'red');
    setTimeout(() => toast('The story is over: leader prestige is open · Team', 'blue'), 1600);
    setTimeout(() => toast('Leaders can now join the ranks · Army', 'blue'), 3400);
  });
  CW.on('prestige', (e) => {
    SFX.play('era');
    toast(short(e.lid) + ' reached prestige ' + e.rank + ': ' + CW.SPECIALS[e.lid][e.rank][0] + ' unlocked', 'blue');
    renderDeck();
  });
  CW.on('champSlot', (n) => toast('New slot for a leader in the ranks (' + n + ')', 'blue'));
  CW.on('defeat', (d) => {
    SFX.play('lose');
  });

  // ------------------------------------------------------------ saving + time
  function save() {
    if (!started) return;
    try {
      localStorage.setItem(CW.SAVE_KEY, JSON.stringify(CW.serialize()));
    } catch (e) {}
  }
  function catchUp(sec) {
    if (sec < 1) return;
    const sim = Math.min(sec, 120);
    for (let t = sim; t > 0; t -= 60) CW.advance(Math.min(60, t));
    const rest = sec - sim;
    if (rest > 0) {
      const o = CW.offlineGain(rest);
      CW.addGold(o.gold);
      if (rest > 300 && started && !modalKind) openAway(o.seconds, o.gold);
    }
  }
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hiddenAt = Date.now();
      save();
    } else if (hiddenAt) {
      catchUp((Date.now() - hiddenAt) / 1000);
      hiddenAt = 0;
      lastT = performance.now();
    }
  });
  window.addEventListener('pagehide', save);

  let lastT = performance.now();
  let dimmed = false;
  let hudT = 0;
  let panelT = 0;
  let guideT = 0;
  let saveT = 0;
  function frame(now) {
    const dt = Math.min(0.25, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    try {
      if (!holdBattle()) CW.advance(dt);
      const dim = lessonHold();
      if (dim !== dimmed) document.body.classList.toggle('nibhold', (dimmed = dim));
      const B = CW.battle();
      if (fieldVisible) {
        consumeFx();
        render(dt, now / 1000);
      } else B.fx.length = 0;
      updateDeck();
      hudT += dt;
      if (hudT > 0.12) {
        hudT = 0;
        updateHUD();
      }
      guideT += dt;
      if (guideT > 0.25) {
        guideTick(guideT);
        guideT = 0;
      }
      panelT += dt;
      if (panelT > 0.4) {
        panelT = 0;
        updateShortcuts();
        if (!el.sheet.hidden) updatePanel();
      }
      saveT += dt;
      if (saveT > 15) {
        saveT = 0;
        save();
      }
    } catch (err) {
      console.error(err);
    }
    requestAnimationFrame(frame);
  }


  // ------------------------------------------------------------ Nib Nub, the guide
  // A small alien who teaches the game in plain words as you play (lessons) and talks about what happens (chatter).
  const B_ = () => CW.battle();
  const cheapestRecruit = () => Math.min(...CW.unlockedUnits().map((u) => CW.recruitCost(u.id, 1)));
  const anyReady = () => [S().main].concat(S().partners).some((id) => CW.heroAlive(id) && CW.meter(id) >= CW.special(id).cost);
  const prestigeReady = () => Object.keys(S().roster).find((id) => { const gl = CW.prestigeGoal(id); return gl && gl.done; });
  // Nib Nub's lessons. Each one is a little conversation that plays once, the first time it matters; it counts as heard
  // the moment he starts, so it never repeats (it stays in his Guide). d() gives the lines he says, one page at a time.
  const COARSE = matchMedia('(pointer: coarse)');
  const TIPS = [
    { id: 'welcome', sec: 'Basics', t: 'Hello, Commander!', d: () => ['Greetings, Commander! I am Nib Nub. I come from a planet very, very far away.', 'My spaceship got lost in time, so now Nib Nub travels with you. I will do my best to help!', 'Here is the big secret: your army fights all by itself. Your job is to make it stronger.'], when: () => true },
    { id: 'special', sec: 'Leaders', t: 'Special move ready!', d: () => ["Look! When a leader's picture glows, their special move is ready.", 'The battle waits for you. Tap the glowing picture to use it. Kaboom! (Press and hold a picture to read what it does.)'], target: '#deck .chip.ready', when: () => anyReady() && B_().phase === 'fight' && (B_().aliveE >= 4 || !!(B_().boss && B_().boss.alive)), ev2: 'special', praise: 'Kaboom! You did it! Nib Nub is so proud.' },
    { id: 'boss', sec: 'Leaders', t: 'A famous leader!', d: () => ['Ooh, a famous leader from history!', 'Beat them before the timer runs out, and they will join your side. Nib Nub is hiding behind you, just in case.'], target: '#hudBoss', when: () => B_().info.isBoss && !B_().info.mystery },
    { id: 'bars', sec: 'Basics', t: 'Who is winning?', d: () => ['See the bar at the top? Blue is your army. Red is the enemy.', 'Beat all the red ones to win the stage. Easy peasy!'], target: '.ov-l', when: (st) => st.stage >= 2 },
    { id: 'gold', sec: 'Army', t: 'Shiny gold!', d: () => ['Shiny! Every enemy you beat drops gold.', 'Nib Nub says: spend it! Open Army and tap Recruit to get more soldiers.'], target: '[data-sc="army"]', tab: 'army', when: (st) => (st.stage >= 2 || st.stats.kills >= 12) && st.gold >= cheapestRecruit() },
    { id: 'room', sec: 'Army', t: 'Only so much room', d: () => ['Your army can only fit so many soldiers.', 'Foot soldiers take 1 space, riders take 2 and big machines take 4. Every new era gives you more room.'], target: '.capline', when: () => !el.sheet.hidden && tab === 'army' },
    { id: 'train', sec: 'Army', t: 'Recruit or train?', d: () => ['Recruit buys one more soldier. Train +1 makes every soldier of that kind stronger, and they attack a little faster too.', 'Both are good! And Auto-build always sends your best soldiers into battle.'], target: '.buys', when: (st) => !el.sheet.hidden && tab === 'army' && st.guide.seen.room },
    { id: 'swipe', sec: 'Basics', t: 'Done looking?', d: () => ['Done looking? Swipe down on this menu to put it away. Whoosh!', 'It works on every info card too: leader pages, special cards, and even on Nib Nub when he talks too much.'], when: () => !el.sheet.hidden && COARSE.matches },
    { id: 'lose', sec: 'Basics', t: 'Oops! That is okay', d: () => ['Oops! That is okay. Nib Nub loses all the time!', 'Your army steps back to an easier stage to earn more gold. Make it stronger, and it will try again by itself.'], ev: 'defeat' },
    { id: 'tap', live: true, sec: 'Basics', t: 'Bonk them from the sky!', d: () => ['Nib Nub has a secret weapon for you! From now on, tap anywhere on the battlefield and a strike falls on the enemy.', 'Go on, tap! Nib Nub loves this part.'], target: '#screen', when: (st) => B_().phase === 'fight' && (!!st.guide.seen.lose || st.best >= 10), done: (st) => st.stats.taps > 0, praise: 'Bonk! Just like that. Tap whenever you want to help!' },
    { id: 'council', sec: 'Leaders', t: 'War Council', d: () => ['You won! Welcome to the War Council.', 'Pick one doctrine. It is a bonus for your whole army, and it lasts until your next Time Rift.'], modal: 'council', when: (st) => !!st.council && modalKind === 'council', praise: 'Good pick! Nib Nub would have picked that one too.' },
    { id: 'alone', live: true, sec: 'Leaders', t: 'All alone!', d: () => ['Look! The enemy leader has no soldiers left. They are all alone.', 'Now every hit on them fills your special meters, and the meters keep charging by themselves. See the bars shimmer and the little + signs?', 'When a picture glows, tap it and use that special. Bonk!'], target: '#deck', when: () => CW.bossAlone() && el.sheet.hidden, done: () => !CW.bossAlone(), praise: () => (B_().boss && !B_().boss.alive ? 'Got them! Nib Nub knew you could do it.' : '') },
    { id: 'team', sec: 'Leaders', t: 'Your team', d: () => ['You lead with one commander and two helpers called partners.', 'To change them, open Team, tap a leader, then tap the spot you want them in. The commander gives the biggest bonus.'], target: '[data-sc="command"]', tab: 'command', when: (st) => Object.keys(st.roster).length > 3 },
    { id: 'position', sec: 'Leaders', t: 'Front or back?', d: () => ['Some leaders are fighters. They love the front!', "Some are thinkers. They like to stay behind the army. In Team, a star shows each leader's best place."], target: '[data-sc="command"]', tab: 'command', when: (st) => st.guide.seen.team && st.stage >= 12 },
    { id: 'skills', sec: 'Army', t: 'Soldier skills', d: () => ['Soldiers can learn skills, like Sharpened or Shield Wall!', 'Open Army and tap + Equip. More slots open at level 10 and level 30.'], target: '[data-sc="army"]', tab: 'army', when: (st) => st.stage >= 9 },
    { id: 'era', sec: 'Army', t: 'Whoosh! A new era!', d: () => ['Whoosh! We travelled forward in time!', 'New soldiers are ready to recruit. They cost more, so save up your gold.'], target: '[data-sc="army"]', tab: 'army', ev: 'era' },
    { id: 'codex', sec: 'Leaders', t: 'The Codex', d: () => ['Every leader you beat goes into the Codex. It is like a sticker book!', 'Tap one for a quick look. Press and hold to read all about them.'], target: '[data-sc="leaders"]', tab: 'leaders', when: (st) => Object.keys(st.roster).length >= 5 },
    { id: 'auto', sec: 'Basics', t: 'Auto buttons', d: () => ['Psst! In Settings you can turn off Auto-advance to stay on one stage and collect gold.', 'You can also turn off Auto specials and fire them yourself.'], target: '[data-sc="options"]', tab: 'options', when: (st) => st.stage >= 20 },
    { id: 'rift', sec: 'Later', t: 'Time Rift', d: () => ['Stuck? Try a Time Rift!', 'It sends you back to the start, but gives you Chrono Shards. Each shard makes everything 5% stronger, forever. And you keep your leaders!'], target: '[data-sc="rift"]', tab: 'rift', when: (st) => CW.riftShards() > 0 && (st.farming || st.stage >= 80) },
    { id: 'afterrift', sec: 'Later', t: 'Back to the start!', d: () => ['Wheee! That tickled.', 'Your shards make you stronger now, so you will go further and faster this time.'], ev: 'rift' },
    { id: 'mystery', sec: 'Later', t: 'Mystery boss!', d: () => ['A mystery boss! Nib Nub does not know who this is either.', 'Mystery bosses are extra tough. Good luck!'], target: '#hudBoss', when: () => B_().info.mystery },
    { id: 'story', sec: 'Later', t: 'The broken timeline', d: () => ['You beat Nib Nub and became Controller of the Infinite Universe. Then you pressed the red button.', 'Now every timeline mixes different eras together, and the leaders keep coming back stronger, every time different. Fix them, one by one!'], when: (st) => st.best > CW.PATH_LEN && !!st.roster.nibnub },
    { id: 'prestige', sec: 'Later', t: 'Leader prestige', d: () => ['Listen up, Controller. Nib Nub has a gift. Leaders can learn new special moves now.', 'Each leader has a goal, like beating 666 enemies. Meet it, then tap Prestige. Yes, even Nib Nub has goals.'], target: '[data-sc="command"]', tab: 'command', when: () => CW.prestigeUnlocked() },
    { id: 'ranks', sec: 'Later', t: 'Leaders in the ranks', d: () => ['And another thing! Leaders can fight as soldiers too.', 'Open Army and add a leader to the front line. Nib Nub volunteers. Nib Nub looks great at the front.'], target: '[data-sc="army"]', tab: 'army', when: () => CW.champUnlocked() },
    { id: 'ready', sec: 'Later', t: 'Ready to prestige!', d: () => { const id = prestigeReady(); return [(id ? nibName(id) : 'A leader') + ' met their goal!', 'Open Team, or press and hold them in the Codex, and tap Prestige to unlock a new special.']; }, target: '[data-sc="command"]', tab: 'command', when: () => !!prestigeReady() },
  ];
  const SECS = ['Basics', 'Army', 'Leaders', 'Later'];
  const lines = (tip, st) => [].concat(tip.d(st));

  // Nib Nub's chatter: things he says during battles. Each set is used in turn, so he doesn't repeat himself.
  const CHAT = {
    joins: ['{name} joins your side! Nib Nub is a little bit starstruck.', 'Look who it is: {name}! Nib Nub made a name tag, but spelled it wrong.', 'Welcome to the team, {call}! Snacks are in the back. Nib Nub ate most of them.', '{name} is on our team now! Nib Nub will call them {name2}. Yes. Perfect.', 'Everybody say hi to {name}! Nib Nub is practising the secret handshake.', 'Another one for the Codex! Hello, {call}. Please do not bonk Nib Nub.', 'Ooh, {call}! Can Nib Nub get an autograph? On his antenna?'],
    joinsG: ['{name} joins your side. No jokes from Nib Nub about this one.', '{name} is under your command now. Nib Nub will keep an eye on them.'],
    star: ['{name} again? Here is another shiny star!', 'Ding! {name} gets a star. Nib Nub gets a sticker.', 'You beat {name} twice? You are getting really good at this!', 'Another star for {name}. They are going to need a bigger hat.'],
    starG: ['{name} earns a star.', 'Beaten again. {name} gets a star.'],
    boss: ['Uh oh. Here comes {name}! Nib Nub is hiding behind you.', 'Ladies, gentlemen and aliens... {name}! Also known as {title}. Ooh, fancy.', 'Is that {name}?! Nib Nub has their trading card!', '{name} wants a fight. Nib Nub wants a nap. Guess who wins.', 'Watch the timer, Commander. {name} does not like waiting.', 'Nib Nub read about {name} in a book once. The book was very loud.', 'Here comes {name}! Or {name2}. Nib Nub calls them both.'],
    bossG: ['Here comes {name}. No jokes this time. Stay sharp, Commander.', '{name} is next. Let us beat them and move on.'],
    mystery: ['Who is that?! Nib Nub cannot see!', 'Something strange is coming out of the broken time...', 'Nib Nub has a funny feeling about this one.'],
    defeat: ['Ouch! Shake it off, Commander.', 'Nib Nub covered his eyes for that one.', 'Even the greatest leaders lose sometimes. Train up and try again!', 'Do not worry. More gold, more soldiers, more fun. We will get them next time!', 'Hmm. Maybe recruit a few more soldiers? Just an idea from Nib Nub.', 'That enemy was strong. But you will be stronger!'],
    special: ['Kaboom! That was {sp}!', 'Nice {sp}, {call}!', '{sp}! Nib Nub did not see that coming.', "Ooh, sparkly. That was {name}'s {sp}.", 'Did you see that? {sp}! Again, again!', 'Go, {call}, go!'],
    specialG: ['That was {sp}.', '{sp}. The enemy felt that.'],
    foeSpecial: ['Uh oh! {name} used {sp}!', 'Watch out, Commander! That was {sp}.', 'Hey, no fair, {call}!', '{sp}?! Nib Nub felt that one in his antennae.'],
    foeSpecialG: ['Watch out, Commander! That was {sp}.', '{sp}! Hold the line!'],
    divine: ['Whoa! A Divine doctrine! Nib Nub has only ever seen one in a museum.', 'Is that... glowing? {doc}! Pick it, pick it, pick it!', "A Divine doctrine! Nib Nub's antennae are tingling all the way to the tips!", 'Gold! Shiny! Divine! Nib Nub needs to sit down.', '{doc}?! Commander, that almost never shows up!'],
    divineS: ["A Divine doctrine. Beginner's luck, Commander. Take it before it notices.", "{doc}. Nib Nub found one of those once. Nib Nub's was shinier."],
    divineP: ['A Divine doctrine. Even Nib Nub is impressed, and Nib Nub is never impressed.', '{doc}? The universe is showing off for you. Nib Nub allows it.'],
    divineA: ['Divine! Even the Controller of the Infinite Universe does not see these often.', '{doc}! Quick, take it before the timeline breaks again.'],
    prestige: ['{name} learned {sp}! Nib Nub is so proud.', 'New special for {name}: {sp}! Try it out!', '{name} is stronger than ever. And has a new trick: {sp}!'],
    prestigeG: ['{name} learned {sp}.', 'New special: {sp}.'],
    rift: ['Whoa, the Time Rift tickles!', 'Back to the beginning, but stronger. Nib Nub likes this plan.', 'Here we go again! Nib Nub packed a lunch this time.'],
    eraAny: ['Welcome to the {era}! Nib Nub likes the view.', 'The {era}! Everything looks so different here.', 'Whoosh! We landed in the {era}. Mind the new enemies!'],
    era: [
      'Nib Nub saw a mammoth! It was bigger than his spaceship.',
      'Pyramids! Nib Nub\'s people did not build them. Probably.',
      'So many columns! Nib Nub counted to 47 and gave up.',
      'Brrr! Nib Nub\'s antennae are freezing.',
      'Castles! Nib Nub would like one with a moat, please.',
      'Those cannons are LOUD. Nib Nub\'s ears are ringing. Wait, does Nib Nub have ears?',
      'Everyone wants freedom in this era. Nib Nub approves!',
      'Steam, smoke and machines! Nib Nub sneezed twice.',
      'This era is very serious. Nib Nub will be brave for you.',
      'Shh. Everyone is spying on everyone here. Nib Nub is spying too. On you! Just kidding.',
      'Phones! Nib Nub tried to call home. Wrong number.',
      'Neon lights everywhere! This looks a little bit like Nib Nub\'s home.',
      'Space! Nib Nub feels right at home up here.',
      'The Galactic Age! Somewhere out there is Nib Nub\'s planet. Wave hello!',
    ],
    // as the story goes on he gets smug (S), then pompous and mocking (P); once beaten he is your cheeky ally (A)
    hintS: ['Nib Nub would have won that battle faster. Just saying.', 'You are doing okay. For a human.', 'Nib Nub knows a secret about the end of time. But he is not telling you. Yet.', 'Have you noticed Nib Nub is always right? Nib Nub has noticed.', 'Keep going, Commander. Nib Nub needs you strong. For... reasons.'],
    hintP: ['Soon you will see who Nib Nub really is. Heh heh.', "The Galactic Age is Nib Nub's home. Nib Nub's KINGDOM. Er... never mind.", 'Tiny humans with tiny armies. How adorable.', 'Do keep fighting, Commander. Nib Nub is enjoying the show.', 'Nib Nub could end this war with one button. But where would be the fun?', 'Bow before... I mean, good job, Commander! Heh.'],
    hintA: ['You are the Controller now. Act like it! ...Please.', 'Nib Nub is helping. Nib Nub is a very helpful former ruler of the universe.', 'Every timeline we fix makes Nib Nub feel a little less guilty. About the button. Which YOU pressed.', 'Vikings with tanks! Pharaohs in space! Nib Nub secretly loves this mess.', 'Watch out for Titan leaders. They are big. Bigger than Nib Nub. Rude.'],
    defeatS: ['Lost again? Nib Nub is not surprised. Just a little.', 'Hmm. Nib Nub would have done better. But okay.'],
    defeatP: ['Ha! Did you even try that time?', "Nib Nub's grandma fights better than that. And she is a cloud.", 'Lost again? Nib Nub is shocked. Not really.', 'Maybe let Nib Nub drive next time. Oh wait, you cannot. Heh.'],
    defeatA: ['Ouch. Even Controllers lose sometimes. Nib Nub lost to YOU, remember?', 'Shake it off, Controller. The timeline will not fix itself!'],
    joinsP: ['{name} joins you? Cute. Collect them all, little Commander.', '{name}! Nib Nub remembers when they were his favourite toy.'],
    eraP: ['Ah, the {era}. Nib Nub planned this one himself.', 'Welcome to the {era}. Try not to embarrass yourself.'],
    off: ['Oh. Okay. Nib Nub will be quiet now... *sniff*', 'Nib Nub understands. Too much talking. Bye for now...', 'That is fine. Nib Nub will just sit here. All alone. In silence.'],
    offS: ['Fine. Nib Nub will just stand here. Silently. Being amazing.', "Hmph! Nib Nub's wisdom is wasted on you anyway."],
    offP: ['You dare silence the great Nib Nub?! ...Fine. You will be sorry!', "Ha! You cannot handle Nib Nub's genius. Off I go."],
    offA: ['Silencing the former Controller of the Universe? Rude. But fine.', 'Okay, okay. Nib Nub will be quiet. Sort of.'],
    on: ['Nib Nub is back! Sorry if I talked too much before. I will try to be extra helpful!', 'You missed me? Nib Nub is so happy! And a little bit sorry. Mostly happy.', 'Thank you for letting Nib Nub talk again. He was very lonely.'],
    onS: ['Oh, you need Nib Nub again? Of course you do.', 'Back to Nib Nub, are we? Nib Nub knew you would be.'],
    onP: ['Crawling back to Nib Nub, are we? I knew you could not win without my genius!', 'Ha! Turned me back on? Admit it, you are lost without the great Nib Nub.'],
    onA: ['Back again? Even the new Controller needs advice, I see.', 'Nib Nub is back on duty, Controller. Try not to press any more red buttons.'],
    hint: ['If you get stuck, train your best soldiers. It helps a lot!', 'Tap the battlefield where the enemies bunch up. More enemies, more bonk!', 'Nib Nub counted all the leaders in history. There are ' + LEADERS.length + '! Can you find them all?', 'Thinkers like to stay behind the army. Fighters love the front!', 'Soldiers far away look smaller. Nib Nub thinks that is magic.', "Nib Nub's favourite leader is... everyone! Shh, do not tell them.", 'Check the Army menu now and then. New soldiers might be waiting!', 'Do you hear that? That is the sound of winning.', 'Nib Nub once tried to ride a war elephant. It did not go well.', "A leader's picture glows when their special is ready. Tap it!", 'Forgot something? Tap Nib Nub in the top corner. He wrote everything down.', 'Big machines take 4 spaces in your army, but they hit really hard!', 'Every new era gives your army more room. Fill it up!'],
  };
  const chatUsed = {};
  function pick(set) {
    if (set === 'hint' && !tapOn()) {
      for (let k = 0; k < 6; k++) {
        const h = pick('hint-any');
        if (!/tap the battlefield/i.test(h)) return h;
      }
    }
    if (set === 'hint-any') set = 'hint';
    const list = CHAT[set];
    const used = chatUsed[set] || (chatUsed[set] = []);
    if (used.length >= list.length) used.length = 0;
    const free = list.map((_, i) => i).filter((i) => !used.includes(i));
    const i = free[Math.floor(Math.random() * free.length)];
    used.push(i);
    return list[i];
  }
  const fill = (txt, o) => txt.replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : '')).replace(/(^|[.!?]\s+)([a-z])/g, (m, a, c) => a + c.toUpperCase());

  const guideEl = $('#guide');
  const gEvents = new Set();
  let gCur = null; // { tip, lines, i } for a lesson, { chat: true } for chatter
  let gWait = 1.2;
  let gHide = 0;
  let gLit = [];
  let chatQ = null;
  let chatCool = 20;
  let hintT = 150;
  const lessonsOn = () => { const st = S(); return st && st.guide && st.guide.on !== false; };
  const chatOn = () => { const st = S(); return st && st.guide && st.guide.chat !== false; };
  function unlight() {
    gLit.forEach((n) => n.classList.remove('glow'));
    gLit = [];
  }
  function light() {
    unlight();
    if (!gCur || !gCur.tip || !gCur.tip.target) return;
    gLit = Array.from(document.querySelectorAll(gCur.tip.target)).slice(0, 3);
    gLit.forEach((n) => n.classList.add('glow'));
  }
  // Nib Nub talks: the words appear a few letters at a time with a soft blip (all at once if motion is reduced)
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // each place he talks (the guide card, a story scene) types on its own
  const saying = new Map();
  function say(node, text, host) {
    host = host || guideEl;
    finishSay(host);
    if (calm) {
      node.textContent = text;
      return;
    }
    let i = 0;
    node.textContent = '';
    host.classList.add('talk');
    const job = { node, text, host, t: 0 };
    job.t = setInterval(() => {
      i = Math.min(text.length, i + 2);
      node.textContent = text.slice(0, i);
      if (i % 8 === 0) SFX.play('blip');
      if (i >= text.length) finishSay(host);
    }, 28);
    saying.set(host, job);
  }
  // a tap while he is still talking shows the whole line at once; the next tap moves on
  function finishSay(host) {
    const job = saying.get(host);
    if (!job) return false;
    clearInterval(job.t);
    job.node.textContent = job.text;
    job.host.classList.remove('talk');
    saying.delete(host);
    return true;
  }
  function drawLesson() {
    const { tip, lines: ls, i } = gCur;
    const last = i >= ls.length - 1;
    guideEl.className = 'guide';
    guideEl._mode = '';
    guideEl.innerHTML = `<img class="nib" src="img/nibnub.png" alt="Nib Nub"><div class="g-b"><small>Nib Nub</small><p data-say></p><div class="g-acts">${last ? `<button class="btn sm" data-g="ok">Got it</button>${tip.tab ? '<button class="btn ghost sm" data-g="show">Show me</button>' : ''}` : '<button class="btn sm" data-g="next">Next</button>'}</div></div>`;
    guideEl.hidden = false;
    placeGuide();
    say(guideEl.querySelector('[data-say]'), ls[i]);
  }
  function showTip(tip) {
    const st = S();
    // heard as soon as he starts talking: an interrupted lesson never starts over
    st.guide.seen[tip.id] = 1;
    if (tip.ev) gEvents.delete(tip.ev);
    gCur = { tip, lines: lines(tip, st), i: 0 };
    gHide = 0;
    drawLesson();
  }
  function react(on) {
    const m = mood();
    const set = (on ? 'on' : 'off') + m;
    stopTalking();
    showChat(fill(pick(CHAT[set] ? set : on ? 'on' : 'off'), {}), true);
  }
  function showChat(text, force, modal) {
    gCur = { chat: true, force: !!force, modal: modal || null };
    guideEl.className = 'guide chat';
    guideEl._mode = '';
    guideEl.innerHTML = `<img class="nib" src="img/nibnub.png" alt="Nib Nub"><div class="g-b"><small>Nib Nub</small><p data-say></p></div>`;
    guideEl.hidden = false;
    placeGuide();
    say(guideEl.querySelector('[data-say]'), text);
    gHide = Math.max(5, text.length / 14 + 3);
  }
  // a lesson whose job is done (you struck, used the special, picked a doctrine) ends with a short happy line instead of
  // vanishing mid-sentence
  function praise(tip) {
    const text = typeof tip.praise === 'function' ? tip.praise() : tip.praise;
    if (!text) return stopTalking();
    finishSay(guideEl);
    unlight();
    gWait = 6;
    showChat(text, true);
    gHide = Math.max(3.2, text.length / 16 + 1.5);
  }
  // while his bubble is over the battle, pop-ups move up above it
  let nibUpOn = false;
  function nibUp(on) {
    if (on) document.documentElement.style.setProperty('--nibH', guideEl.offsetHeight + 'px');
    if (on !== nibUpOn) document.body.classList.toggle('nibup', (nibUpOn = on));
  }
  function stopTalking() {
    nibUp(false);
    el.modal.classList.remove('withnib');
    finishSay(guideEl);
    const was = gCur;
    gCur = null;
    guideEl.hidden = true;
    guideEl.classList.remove('talk');
    unlight();
    if (was && was.chat) chatCool = 35;
    else {
      // a breather after each lesson: about half a stage of play before he says anything else
      gWait = 6;
      chatCool = Math.max(chatCool, 15);
    }
    if (!el.sheet.hidden && tab === 'guide') renderPanel();
  }
  function placeGuide() {
    // over the battle above the dock; inside an open menu, or just above the War Council, so it never covers them
    let host = document.body;
    let mode = '';
    const tip = gCur && gCur.tip;
    const gm = (tip && tip.modal) || (gCur && gCur.modal);
    if (gm && modalKind === gm) {
      host = el.modal;
      mode = 'inm';
    } else if (!el.sheet.hidden) {
      host = el.sheet.querySelector('.sheet-in');
      mode = 'ins';
    }
    if (guideEl.parentNode !== host) {
      if (mode === 'ins') host.insertBefore(guideEl, el.panel);
      else if (mode === 'inm') host.insertBefore(guideEl, el.dlg);
      else document.body.appendChild(guideEl);
    }
    if (guideEl._mode !== mode) {
      guideEl.classList.remove('ins', 'inm');
      if (mode) guideEl.classList.add(mode);
      guideEl._mode = mode;
    }
    el.modal.classList.toggle('withnib', mode === 'inm');
    nibUp(mode === '');
    light();
  }
  // how Nib Nub feels about you: sweet at first, smug in the middle, pompous near the end, a cheeky ally once beaten
  function mood() {
    const st = S();
    if (st.roster.nibnub) return 'A';
    const f = st.best / CW.PATH_LEN;
    return f < 0.4 ? '' : f < 0.75 ? 'S' : 'P';
  }
  function moodSet(set) {
    const m = mood();
    const chance = { '': 0, S: 0.25, P: 0.6, A: 0.5 }[m];
    if (m && CHAT[set + m] && Math.random() < chance) return set + m;
    if (m === 'P' && CHAT[set + 'S'] && Math.random() < 0.3) return set + 'S';
    return set;
  }
  function chat(set, o, important) {
    if (!chatOn()) return;
    if (o && o.lid) {
      o.name = nibName(o.lid);
      o.name2 = nibName(o.lid, o.name);
      o.call = o.name.replace(/^the /, ''); // how he speaks to them directly
      if (o.title === undefined) o.title = LEADER[o.lid].title.replace(/^The /, 'the ');
      if (grim(o.lid) && CHAT[set + 'G']) {
        const q = fill(pick(set + 'G'), o);
        chatQ = { text: q, important };
        return;
      }
    }
    if (set !== 'era' || mood() !== 'P' || Math.random() > 0.4) set = set === 'era' ? set : moodSet(set);
    else set = 'eraP';
    const text = fill(set === 'era' ? (o.i !== undefined && CHAT.era[o.i] && Math.random() < 0.75 ? CHAT.era[o.i] : pick('eraAny')) : pick(set), o || {});
    // the newest thing wins; important news (a leader joining, a prestige) skips the wait
    chatQ = { text, important };
  }
  // one thing at a time: while Nib Nub teaches a lesson, or a dialog (the War Council, a leader's page, the story) is
  // open, the battle waits. Lessons about something happening right now (striking, using a special, a lone enemy
  // leader) let the fighting carry on, but even they hold a stage's end, so a Victory never lands under his words.
  function holdBattle() {
    if (modalKind && modalKind !== 'start') return true;
    return lessonHold();
  }
  // striking by tapping the battlefield opens up after the first lost battle, when Nib Nub introduces it (with his
  // lessons off, or on a save that already knows it, it's always on)
  const tapOn = () => !lessonsOn() || !!S().guide.seen.tap;
  const bannerUp = () => hud.banner.classList.contains('on') || hud.sb.classList.contains('on');
  const lessonHold = () => !!(gCur && gCur.tip && !gCur.did && !guideEl.hidden && (!gCur.tip.live || B_().phase !== 'fight'));
  function guideTick(dt) {
    const st = S();
    if (!st || !started || !st.guide) return;
    // a new player meets specials through Nib Nub's lesson first, so Auto specials waits until he has taught it
    // and while he is teaching anything, no special goes off by itself to talk over him
    CW.autoHold = lessonsOn() && (!st.guide.seen.special || !!(gCur && gCur.tip));
    const busy = !el.spop.hidden;
    const nt = !tapOn();
    if (nt !== document.body.classList.contains('notap')) document.body.classList.toggle('notap', nt);
    if (gCur) {
      const tip = gCur.tip;
      if (tip && !lessonsOn()) return stopTalking();
      if (gCur.chat && !chatOn() && !gCur.force) return stopTalking();
      // a dialog that isn't his moves him out of the way: a chat ends, a lesson waits for it to close
      // a line he is in the middle of when the War Council opens moves up above the council and finishes there
      if (gCur.chat && !gCur.modal && modalKind === 'council') {
        gCur.modal = 'council';
        gHide = Math.max(gHide, 2.5);
      }
      const gm = (tip && tip.modal) || gCur.modal;
      if ((gm && modalKind !== gm) || (!gm && modalKind)) {
        if (tip && !gm) {
          // a dialog opened over a lesson: he waits, and carries on from the same line once it closes
          if (!gCur.paused) {
            finishSay(guideEl);
            guideEl.hidden = true;
            unlight();
            gCur.paused = true;
          }
          return;
        }
        if (tip && tip.praise && !modalKind) return praise(tip);
        if (gCur.chat && gm && !modalKind) {
          // his line about the council (a Divine on the table) carries on over the battle once you close it
          gCur.modal = null;
          gHide = Math.max(gHide, 2.5);
          placeGuide();
          return;
        }
        return stopTalking();
      }
      if (gCur.paused) {
        gCur.paused = false;
        return drawLesson();
      }
      // you did what the lesson asked: he finishes the line he is on, then says well done
      if (tip && (gCur.did || (tip.done && tip.done(st)))) {
        // (a lesson about the fight that ended - the lone leader beaten - also closes this way)
        if (saying.has(guideEl)) return;
        gCur.didT = (gCur.didT || 0) + dt;
        if (gCur.didT < 0.9) return;
        return tip.praise ? praise(tip) : stopTalking();
      }
      if (gCur.chat && !gCur.force && (!el.sheet.hidden || busy)) return stopTalking();
      if (guideEl.hidden !== busy) {
        guideEl.hidden = busy;
        if (busy) unlight();
      }
      if (gHide > 0) {
        gHide -= dt;
        if (gHide <= 0) return stopTalking();
      }
      if (!busy) placeGuide();
      return;
    }
    gWait -= dt;
    chatCool -= dt;
    if (busy) return;
    // lessons first
    if (lessonsOn() && gWait <= 0) {
      for (const tip of TIPS) {
        if (st.guide.seen[tip.id]) continue;
        if (modalKind && tip.modal !== modalKind) continue;
        if (!modalKind && tip.modal) continue;
        // over the battle, a lesson waits for the fighting, so it never lands on top of a Stage or Victory banner
        if (!tip.ev && !tip.modal && el.sheet.hidden && (B_().phase !== 'fight' || bannerUp())) continue;
        let ok = false;
        try {
          ok = tip.ev ? gEvents.has(tip.ev) : tip.when(st);
        } catch (e) {
          ok = false;
        }
        if (ok) return showTip(tip);
      }
    }
    // then chatter, only over the battle itself and only mid-fight
    if (!chatOn() || modalKind || !el.sheet.hidden || B_().phase !== 'fight' || bannerUp()) return;
    hintT -= dt;
    if (!chatQ && hintT <= 0 && chatCool <= 0) {
      hintT = 120 + Math.random() * 90;
      chat('hint', {});
    }
    if (chatQ && (chatCool <= 0 || (chatQ.important && chatCool <= 15))) {
      const q = chatQ;
      chatQ = null;
      showChat(q.text);
    }
  }
  guideEl.addEventListener('click', (e) => {
    if (!gCur) return;
    SFX.ensure();
    if (gCur.chat) return stopTalking();
    const b = e.target.closest('[data-g]');
    if (!b) return;
    if (b.dataset.g === 'next' && finishSay(guideEl)) return;
    if (b.dataset.g === 'next') {
      gCur.i++;
      drawLesson();
      return;
    }
    const tip = gCur.tip;
    stopTalking();
    if (b.dataset.g === 'show' && tip && tip.tab) openSheet(tip.tab);
  });
  // lessons that wait for a moment in the game, and the things Nib Nub says about what just happened
  CW.on('defeat', () => {
    if (S().guide.seen.lose) chat('defeat', {});
    gEvents.add('defeat');
  });
  CW.on('era', (info) => {
    gEvents.add('era');
    if (S().guide.seen.era) chat('era', { era: ERAS[info.era].name, i: info.era });
  });
  CW.on('rift', () => {
    gEvents.add('rift');
    if (S().guide.seen.afterrift) chat('rift', {});
  });
  CW.on('victory', (r) => {
    if (!r || !r.lid) return;
    if (r.lid === 'nibnub') {
      if (r.res === 'recruit' && !S().guide.seen.finale) setTimeout(storyFinale, 1100);
      return;
    }
    if (r.res === 'recruit') chat('joins', { lid: r.lid }, true);
    else if (r.res === 'star') chat('star', { lid: r.lid });
  });
  CW.on('stage', (info) => {
    if (info.isBoss && info.bossId === 'nibnub' && !S().roster.nibnub && !S().guide.seen.reveal && started) return setTimeout(storyReveal, 350);
    if (!info.isBoss || !S().guide.seen.boss) return;
    if (info.mystery) chat('mystery', {});
    else if (Math.random() < 0.7) chat('boss', { lid: info.bossId });
  });
  CW.on('command', () => {
    const B = CW.battle();
    if (B) for (const q of B.ents) if (!ents.has(q.id)) ents.set(q.id, q);
  });
  CW.on('special', (e) => {
    if (e.side === 'a' && gCur && gCur.tip && gCur.tip.ev2 === 'special') {
      gCur.did = true; // the battle carries on at once, with the special going off
      return;
    }
    if (Math.random() > (e.side === 'a' ? 0.12 : 0.35)) return;
    chat(e.side === 'a' ? 'special' : 'foeSpecial', { lid: e.lid, sp: e.name });
  });
  CW.on('prestige', (e) => chat('prestige', { lid: e.lid, sp: CW.SPECIALS[e.lid][e.rank][0] }, true));
  // the Guide page: every lesson heard so far, by topic
  function renderGuide() {
    const st = S();
    const seen = TIPS.filter((x) => st.guide.seen[x.id]);
    let h = `<div class="phead"><h2>Nib Nub's Guide</h2></div><div class="nibhead"><img class="nib" src="img/nibnub.png" alt=""><div><p>Everything Nib Nub has taught you, in one place. New pages appear as you play.</p></div></div>`;
    for (const sec of SECS) {
      const got = TIPS.filter((x) => x.sec === sec && st.guide.seen[x.id]);
      if (!got.length) continue;
      h += `<div class="gsec"><div class="erahead">${sec}</div><div class="glist">${got
        .map((x) => `<div class="gpage"><b>${esc(x.t)}</b><p>${esc(lines(x, st).join(' '))}</p></div>`)
        .join('')}</div></div>`;
    }
    if (!seen.length) h += `<p class="note">Nothing yet! Nib Nub will explain things as they happen.</p>`;
    return h + (seen.length < TIPS.length ? `<p class="note">${TIPS.length - seen.length} more pages to find.</p>` : '');
  }

  // ------------------------------------------------------------ the end of the story
  // Before the last leader battle Nib Nub reveals who he really is; when you beat him he hands you the Infinite
  // Universe, shows you the Time Rift controls... and you press the wrong button. The battle waits while he talks.
  let storyQ = null;
  const REVEAL = [
    'Well, well, well. Look who made it all the way to the end of time.',
    'Did you really think a little alien was here just to help you? Nib Nub has been watching you. Training you.',
    'Every era, every leader, every battle... Nib Nub set them all up, just to find someone worth fighting.',
    'I am Nib Nub, Controller of the Infinite Universe! Now, Commander... FIGHT ME!',
  ];
  const FINALE = [
    'No... no, no, NO! You beat the great Nib Nub?!',
    '...Fine. A deal is a deal. Whoever beats Nib Nub becomes the Controller of the Infinite Universe. That is you now.',
    'And Nib Nub will join your team. Every Controller needs a genius. You can make Nib Nub your leader in Team.',
    'Now, let Nib Nub show you the controls. This is the Time Rift. The green button rewinds time, nice and safe. The red button... do NOT press the red button.',
  ];
  const AFTER = [
    'The timeline is broken! Every era is mixed up. Vikings with tanks! Pharaohs in space!',
    'Now we have to rebuild everything, one timeline at a time. And the leaders out there keep coming back stronger, and different every time.',
    'Do not worry, Controller. Nib Nub will help. Probably. Let us fix this mess!',
  ];
  function storyPage() {
    const q = storyQ;
    const line = q.lines[q.i];
    const last = q.i >= q.lines.length - 1;
    let acts;
    if (q.choice && last) acts = '<button class="btn sm green" data-st="green">Press the green button</button><button class="btn red sm" data-st="red">Press the red button</button>';
    else acts = `<button class="btn sm" data-st="next">${last ? esc(q.end) : 'Next'}</button>`;
    el.dlg.innerHTML = `<div class="story ${q.evil ? 'evil' : ''}"><img class="nib" src="img/nibnub.png" alt="Nib Nub"><div class="st-b"><small>${q.evil ? 'Nib Nub · Controller of the Infinite Universe' : 'Nib Nub'}</small><p data-say></p><div class="acts">${acts}</div></div></div>`;
    say(el.dlg.querySelector('[data-say]'), line, el.dlg.querySelector('.story'));
  }
  function openStory(q) {
    if (closeSheet) closeSheet();
    closeSpecials();
    storyQ = Object.assign({ i: 0 }, q);
    modalKind = 'story';
    el.modal.hidden = false;
    el.modal.classList.add('cine', 'stuck');
    storyPage();
    el.dlg.scrollTop = 0;
    SFX.play(q.evil ? 'bosscast' : 'cast');
  }
  function storyReveal() {
    const B = CW.battle();
    if (!B || !B.boss || B.boss.lid !== 'nibnub' || S().guide.seen.reveal) return;
    if (modalKind) return setTimeout(storyReveal, 500);
    S().guide.seen.reveal = 1;
    openStory({ lines: REVEAL, evil: true, end: 'Fight!' });
  }
  function storyFinale() {
    if (S().guide.seen.finale) return;
    if (modalKind && modalKind !== 'council') return setTimeout(storyFinale, 500);
    if (modalKind === 'council') {
      modalKind = null;
      el.modal.hidden = true;
    }
    S().guide.seen.finale = 1;
    S().guide.seen.story = 1;
    openStory({ lines: FINALE, choice: true, end: '' });
  }
  function storyEnd() {
    const q = storyQ;
    storyQ = null;
    modalKind = null;
    el.modal.hidden = true;
    el.modal.classList.remove('cine');
    el.dlg.innerHTML = '';
    save();
    if (q && q.then) q.then();
    else if (S().council) openCouncil();
  }
  el.dlg.addEventListener('click', (e) => {
    if (modalKind !== 'story' || !storyQ) return;
    const b = e.target.closest('[data-st]');
    if (!b) return;
    e.stopPropagation();
    SFX.ensure();
    const act = b.dataset.st;
    if (act === 'next' && finishSay(el.dlg.querySelector('.story'))) return;
    if (act === 'next') {
      if (storyQ.i < storyQ.lines.length - 1) {
        storyQ.i++;
        storyPage();
      } else storyEnd();
      return;
    }
    // either button breaks time: the green one was the red one all along
    const red = act === 'red';
    storyQ = { i: 0, lines: [red ? 'YOU PRESSED THE RED ONE!' : 'That... was the red one. Nib Nub painted the buttons the wrong colours. Oops.'].concat(AFTER), end: 'Fix the timeline' };
    flashT = 1.4;
    flashCol = '#ff4a3a';
    shake = 1.2;
    SFX.play('boom');
    SFX.play('bosscast');
    storyPage();
  }, true);

  function boot(data) {
    let saved = data && data.save;
    if (!saved) {
      try {
        const t = localStorage.getItem(CW.SAVE_KEY);
        if (t) saved = JSON.parse(t);
      } catch (e) {}
    }
    if (saved && CW.load(saved)) {
      started = true;
      // a save from before the guide: skip what this player has clearly already learned
      if (!saved.guide && CW.state().best > 6) TIPS.forEach((x) => { if (['Basics', 'Army'].includes(x.sec) || ['boss', 'council', 'special', 'team', 'position', 'codex'].includes(x.id)) CW.state().guide.seen[x.id] = 1; });
      const away = (Date.now() - (saved.savedAt || Date.now())) / 1000;
      if (away > 60) {
        const o = CW.offlineGain(away);
        CW.addGold(o.gold);
        if (away > 300 && o.gold > 0) openAway(o.seconds, o.gold);
      }
    } else {
      CW.newGame('sun_tzu');
      started = false;
      openStart();
    }
    syncControls();
    renderDeck();
    renderPanel();
    resize();
    updateHUD();
    lastT = performance.now();
    requestAnimationFrame(frame);
    warmPortraits();
  }
  // build the 64x64 portraits a few at a time while the browser is idle, so opening Leaders never stalls
  function warmPortraits() {
    const queue = LEADERS.map((l) => l.id);
    const idle = window.requestIdleCallback || ((fn) => setTimeout(() => fn({ timeRemaining: () => 8 }), 60));
    const work = (dl) => {
      while (queue.length && dl.timeRemaining() > 4) CW.portraitURL(queue.shift());
      if (queue.length) idle(work);
    };
    idle(work);
  }
  // ------------------------------------------------------------ swipe down to put things away
  // The menus, dialogs (leader pages and the like), the special card, the Codex quick look and Nib Nub's bubble follow
  // a finger dragged down and close once it passes a point or flicks; dragged less, they spring back. Inside anything
  // that scrolls, a swipe only counts from the top, so scrolling back up never closes a menu by accident.
  function swipeAway(box, close, canClose) {
    box.dataset.swipe = '';
    let g = null;
    const reset = () => {
      box.style.transition = '';
      box.style.transform = '';
      box.style.opacity = '';
      box.classList.remove('swiping');
    };
    box.addEventListener('touchstart', (e) => {
      g = null;
      if (e.touches.length !== 1 || e.target.closest('[data-swipe]') !== box) return;
      if (e.target.closest('input,textarea,select,[data-hold]') || (canClose && !canClose())) return;
      let top = true;
      for (let n = e.target; n && n !== box.parentNode; n = n.parentNode) if (n.scrollTop > 0) top = false;
      const t = e.touches[0];
      g = { x: t.clientX, y: t.clientY, top, on: false, dy: 0, v: 0, ly: 0, lt: performance.now() };
    }, { passive: true });
    box.addEventListener('touchmove', (e) => {
      if (!g) return;
      const t = e.touches[0];
      const dx = t.clientX - g.x;
      const dy = t.clientY - g.y;
      if (!g.on) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (!g.top || dy <= 0 || Math.abs(dx) > dy) return (g = null);
        g.on = true;
        box.style.transition = 'none';
        box.classList.add('swiping');
      }
      if (e.cancelable) e.preventDefault();
      const now = performance.now();
      g.dy = Math.max(0, dy);
      g.v = 0.6 * g.v + (0.4 * (g.dy - g.ly)) / Math.max(1, now - g.lt);
      g.ly = g.dy;
      g.lt = now;
      box.style.transform = `translateY(${g.dy}px)`;
      box.style.opacity = String(Math.max(0.35, 1 - g.dy / (box.offsetHeight * 1.6 + 60)));
    }, { passive: false });
    const end = () => {
      const h = g;
      g = null;
      if (!h || !h.on) return;
      const go = h.dy > Math.min(110, box.offsetHeight * 0.3) || (h.v > 0.45 && h.dy > 28);
      box.style.transition = 'transform .17s ease-out, opacity .17s ease-out';
      if (go) {
        box.style.transform = `translateY(${Math.max(box.offsetHeight, 120) + 40}px)`;
        box.style.opacity = '0';
        setTimeout(() => {
          reset();
          close();
        }, 170);
      } else {
        box.style.transform = '';
        box.style.opacity = '';
        setTimeout(reset, 190);
      }
    };
    box.addEventListener('touchend', end);
    box.addEventListener('touchcancel', end);
  }
  swipeAway(el.sheet.querySelector('.sheet-in'), closeSheet);
  swipeAway(el.dlg, closeModal, () => modalKind && modalKind !== 'start' && modalKind !== 'story');
  swipeAway(el.spop, closeSpecials);
  swipeAway(peekEl, unpeek);
  swipeAway(guideEl, stopTalking, () => !!gCur);
  CW.ui = { save, toast, openCouncil, tips: () => TIPS.map((t) => t.id), say: (text) => showChat(text) };
  const hot = window.claude && window.claude.hot;
  try {
    if (hot && hot.snapshot) hot.snapshot(() => (started ? { save: CW.serialize() } : {}));
  } catch (e) {}
  // the base bodies load first, so every leader and soldier can be dressed before the first frame
  const start = (d) => Promise.all([CW.bodiesReady, CW.customReady]).then(() => boot(d));
  if (hot && hot.ready) hot.ready(start);
  else start((hot && hot.data) || {});
})();
