const Stickers = (() => {
  const ink = '#111111', white = '#fff', pink = '#ff2e93', blue = '#00b2ff', lemon = '#ffe600';
  const path = (d, fill, stroke = 'none', width = 0) =>
    `<path d="${d}" fill="${fill}"${width ? ` stroke="${stroke}" stroke-width="${width}"` : ''}/>`;
  const line = (d, color = ink, width = 1.6) => path(d, 'none', color, width);
  const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const svg = (name, box, art) => `<svg class="${name}" viewBox="${box}" aria-hidden="true" color="${ink}" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`;

  // All ingredient artwork, including the board's six symbols, lives on a 24-unit grid.
  const outline = (d, fill) => path(d, fill, ink, 1.8);
  const symbol = name => `<use href="#food-${name}" width="24" height="24"/>`;
  const glint = d => line(d, white, 1.5);
  const art = {
    oat: symbol('oat-milk'), banana: symbol('banana'), cocoa: symbol('cocoa'),
    miso: symbol('miso'), sesame: symbol('sesame'), chipotle: symbol('chipotle'),
    berry: outline('M10 10Q9 3 19 2Q19 9 10 10Z', '#a8f128') +
      outline('M14 12a6 6 0 1 1-12 0a6 6 0 1 1 12 0Z', blue) +
      outline('M22 15.5a6.3 6.3 0 1 1-12.6 0a6.3 6.3 0 1 1 12.6 0Z', '#8940ff') +
      glint('m5.4 10 2 1.1L9 9.5m4.2 4.5 2 1.2 1.8-1.9'),
    strawberry: outline('M12 7C5 3 1 8 4 14Q6 19 12 22Q18 19 20 14C23 8 19 3 12 7Z', '#ff3865') +
      outline('M11 5Q8 2 5 4l4 3-3 2 5-.3 2 3 1-3 5 .3-3-3 1-3-4 2-1-3Z', '#a3ec2e') +
      glint('m7 12 .4 1m4.4 3 .3 1m4.5-5-.3 1'),
    mango: outline('M17 5C9 1 3 8 3 16c0 5 4 7 11 4 8-3 9-11 3-15Z', '#ffac16') +
      path('M4 17q8 1 14-9 5 8-6 12-7 2-8-3Z', '#ff7138') +
      outline('M13 5Q17 0 22 4Q18 9 13 5Z', '#8ae440') + glint('M6.5 13q.6-3 3-4.3'),
    ice: outline('m3 8 8-5 10 3v11l-8 5-10-3Z', '#c4f6ff') +
      path('m13 11 7-4v9.5L13 21Z', '#59cfff') + line('m3 8 10 3 8-5m-8 5v10') + glint('M6 15v-3l3 1'),
    water: outline('M12 2C10 6 4 11 4 14a8 8 0 0 0 16 0c0-3-6-8-8-12Z', blue) +
      glint('M7.5 15q-.3-2.2 1.7-4.3') + dot(9, 17.5, .9, white),
    yogurt: outline('M6 9Q4 6 10 5q3 0 3-3 6 2 5 7Z', '#fff6db') +
      outline('M4 10h16l-2.5 10q-.2 1-2 1h-7q-1.8 0-2-1Z', pink) +
      outline('M4 8h16a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1 0-3Z', white) + dot(12, 16, 2.6, white),
    vanilla: outline('M12 10C4 6 8 2 12 2s7 5 2 9c7-6 10 1 6 4q-1.5 1.3-5-.3c6 7-4 10-5 3-5 6-10-1-4-4C-2 9 5 4 12 10Z', '#fff2bf') +
      outline('M15.5 12.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z', lemon),
    almond: outline('M4 8l3-4V2h9v2l4 4v13H4Z', '#ffdfab') +
      path('M5 9h9v11H5Z', '#72e0ff') + line('M4 8h16M7 4h9l-2 4v13') +
      outline('M10 11q5 7-1 7-5-1 1-7Z', '#cc8041'),
    nibs: outline('m3 10 3-7 6 1-1 7-5 2Zm10 3 3-6 5 3-1 6-5 1Zm-8 5 4-4 4 5-4 3Z', '#85402c') +
      line('m6.3 8 1.3-2.2m8.8 6.3.8-1.5', '#ffbb88', 1.4),
    lime: outline('M3 8A10 10 0 0 0 21 17Z', '#72e51c') +
      path('M5 10a8 8 0 0 0 14 7Z', '#c7ff67') + glint('M12 13 6 14m6-1-3 5m3-5 2 6') +
      line('M3 8l18 9') + outline('M13 9q1-8 7-7 0 6-7 7Z', '#72e51c'),
    peanut: outline('M6 7C8 6 7 2 13 3c8 2 0 8 6 10 6 5-3 12-8 6-1-2-3-2-5-2C1 16 1 9 6 7Z', '#ffbd55') +
      line('m9 8 3 2m-5 2 3 2m4 0 3 2m-9-2 4-7m1 10 3-3', '#974717', 1.2),
  };
  const spark = 'M0-11 3-3 10 0 3 3 0 11-3 3-10 0-3-3Z';
  const neutral = group('translate(12 12) scale(.85)', outline(spark, '#e1d8f6'));
  const paper = path('M1 11C1 4 5 1 12 1Q23 0 23 11T12 23Q0 23 1 11Z', white, white, 1.6);
  const badge = id => paper + (Object.hasOwn(art, id) ? art[id] : neutral);
  const icon = id => svg('ingredient', '0 0 24 24', badge(id));

  // Ordered swatches settle ties. Each has a candy base and its hard-edged shadow.
  const colors = {
    cocoa: ['#bf724d', '#793d34'], grape: ['#a063ff', '#6a00f4'],
    pink: ['#ff4e83', '#dc176a'], strawberryCream: ['#ff97b2', '#ff4889'],
    mango: ['#ffbc17', '#ff7422'], sesame: ['#9389b0', '#544872'],
    lime: ['#b2f539', '#5bc736'], peanut: ['#e99338', '#ab531d'],
    spice: ['#ff6a46', '#c52b47'], banana: ['#ffdf55', '#ff9d27'],
    cream: ['#ffedc6', '#ffbd68'], clear: ['#bdf6ff', '#59d6ff'],
  };
  // Thresholds are per serving, in the named unit only. No mass/volume guesses.
  const profile = (unit, support, main, tint, family, specks) => ({unit, support, main, tint, family, specks});
  const profiles = {
    oat: profile('ml', 35, 120, 1, 'cream'), banana: profile('piece', .2, .75, 1, 'banana'),
    cocoa: profile('g', 1, 4, 3, 'cocoa', '#592820'), miso: profile('g', 5, 15, 1, 'cream'),
    sesame: profile('g', 2, 5, 2, 'sesame', '#302741'), chipotle: profile('g', .5, 2, 1, 'spice'),
    berry: profile('g', 15, 65, 3, 'grape', '#4c149b'), strawberry: profile('g', 15, 65, 3, 'pink', '#c51a50'),
    mango: profile('g', 15, 65, 3, 'mango'), lime: profile('ml', 5, 30, 2, 'lime'),
    ice: profile('g', 15, 60, 0, 'clear'), water: profile('ml', 35, 120, 0, 'clear'),
    yogurt: profile('g', 25, 80, 1, 'cream'), vanilla: profile('g', 5, 20, 1, 'cream'),
    almond: profile('ml', 35, 120, 1, 'cream'), nibs: profile('g', 2, 12, 1, 'cocoa', '#482223'),
    peanut: profile('g', 5, 15, 2, 'peanut'),
  };

  function compose({lines, servings}, small) {
    const portions = new Map();
    for (const {id, qty, unit, place = 'blended'} of lines) {
      if (!Object.hasOwn(profiles, id) || unit !== profiles[id].unit || qty <= 0) continue;
      const key = `${id}:${place}`;
      if (!portions.has(key)) portions.set(key, {id, place, ...profiles[id], total: 0});
      // Fixed-point totals keep split lines and reordered fractional measures equivalent.
      portions.get(key).total += Math.round(qty * 1e6);
    }
    const ranked = [...portions.values()];
    const scores = {};
    for (const item of ranked) {
      const amount = item.total / (servings * 1e6);
      item.weight = amount >= item.main ? 3 : amount >= item.support ? 1 : 0;
      if (item.place === 'blended') {
        scores[item.family] = (scores[item.family] || 0) + item.weight * item.tint;
      }
    }
    let family = 'cream', best = 0;
    for (const key in colors) {
      if (scores[key] > best) {
        best = scores[key];
        family = key;
      }
    }
    ranked.sort((a, b) => b.weight - a.weight || b.tint - a.tint || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const fill = family === 'pink' && scores.banana ? colors.strawberryCream : colors[family];
    const swirl = ranked.find(item => item.place === 'swirl' && item.family !== family);
    const topping = ranked.find(item => item.place === 'topping');
    const blended = id => portions.has(`${id}:blended`);
    const translucent = blended('water') && !['oat','yogurt','almond','vanilla'].some(blended);
    const trim = blended('miso') ? pink : blended('chipotle') ? '#ff7044' : blended('sesame') ? blue : null;
    const spec = {fill, swirl: swirl && colors[swirl.family][0], topping, translucent, trim};
    if (small) return spec;
    spec.badges = [];
    for (const {id, weight, place, specks} of ranked) {
      if (place !== 'blended' || !weight) continue;
      if (spec.badges.length < 2 && id !== swirl?.id && id !== topping?.id) spec.badges.push(id);
      if (id === 'vanilla' || id === 'yogurt') spec.foam = true;
      if (specks && !spec.specks) spec.specks = specks;
    }
    return spec;
  }

  // Contours share a centreline at x=78. Shading follows each right edge and foot,
  // so repeated inline stickers don't need document-wide clip-path or mask IDs.
  const cups = {
    smoothie: {
      body: 'M37 58H119L108 130Q107 139 98 140Q78 143 58 140Q49 139 48 130Z',
      shade: 'M106 59H119L108 130Q107 139 98 140Q78 143 58 140Q49 139 48 130Q93 136 96 121Z',
      cap: 'M39 56C45 10 111 10 117 56Z', capShine: 'M51 46q4-8 12-11',
      rim: 'M36 53h84a5 5 0 0 1 0 10H36a5 5 0 0 1 0-10Z', lip: 53, trim: lemon,
      shine: 'M46 72l2 14m1 7 .3 2', straw: 'M91 43l17-29', stripes: 'm101 20 6 4m-12 6 6 4',
      ribbon: 'M44 103C63 119 95 83 114 89L112 104C95 99 65 136 46 118Z',
    },
    protein: {
      body: 'M39 55H117L111 131Q110 141 100 141H56Q46 141 45 131Z',
      shade: 'M103 55H117L111 131Q110 141 100 141H56Q46 141 45 131H87Q98 131 99 119Z',
      cap: 'M39 45L47 29Q49 25 55 25H79L87 14H105V30L116 45Z', capShine: 'M54 36l2-4h12',
      rim: 'M38 43H118Q123 43 123 48V55Q123 60 118 60H38Q33 60 33 55V48Q33 43 38 43Z',
      lip: 43, trim: pink, shine: 'M48 71l1 14m.5 7v2',
      ribbon: 'M43 103C63 119 95 83 114 89L113 104C95 99 65 136 44 118Z',
    },
    frozen: {
      body: 'M25 67H131L113 129Q110 139 98 139H58Q46 139 43 129Z',
      shade: 'M116 67H131L113 129Q110 139 98 139H58Q46 139 43 129H87Q101 129 103 116Z',
      cap: 'M28 66L35 51L43 49L51 38L62 36L74 28L86 35L100 34L108 45L117 47L128 66Z',
      capShine: 'M46 55l9-10 7-1', rim: 'M25 61h106a6 6 0 0 1 0 12H25a6 6 0 0 1 0-12Z',
      lip: 61, trim: blue, shine: 'M39 82l4 12m2 7 .5 2', straw: 'M94 51l20-36', stripes: 'm107 21 6 4m-12 6 6 4m-12 6 6 4',
      ribbon: 'M35 103C63 119 95 83 125 89L120 104C95 99 65 136 40 118Z',
    },
  };
  const star = 'M0-17 5-6 17-5 8 4 10 16 0 10-11 16-9 4-17-5-5-6Z';
  const bolt = 'M3-12-8 2H0L-3 12 9-3H2Z';
  const emblem = {
    smoothie: path(star, lemon, ink, 3.2) + line('M-8-2h4l2-4', white, 2),
    protein: dot(0, 0, 18, ink) + dot(0, 0, 15, lemon) + path(bolt, pink, ink, 2),
    frozen: line('M0-15V15M-13-7.5l26 15m-26 0 26-15M-5-12l5 4 5-4M-5 12l5-4 5 4', white, 4),
  };
  function texture(kind, spec, lip) {
    let marks = '';
    if (spec.specks) {
      marks += line('M58 84l.8.4m35-6 .4 1m-15-2 .5-.6M99 98l1 .5m-43 12 1-.7m8 16 .3.5m23-5 1 .8m-15-6 .2.3', spec.specks, 3.4);
    }
    if (kind === 'protein' || spec.foam) {
      marks += dot(59, lip + 23, 3.5, white) + dot(67, lip + 19, 2.5, white) + dot(95, lip + 22, 3, white);
    }
    if (kind === 'frozen') {
      marks += path('M51 81l5 5-5 6-4-6ZM104 80l4 6-5 5-4-6ZM54 116l5 5-5 6-4-5ZM100 110l4 4-4 6-4-6Z', white);
    }
    return marks;
  }

  // At the surface show food, never the container used for its pantry icon.
  function garnish({id, family}, lip) {
    const fill = colors[family][0];
    let mark = art[id];
    if (['oat', 'almond', 'water', 'yogurt', 'peanut', 'miso'].includes(id)) {
      mark = outline('M2 18C2 12 10 14 10 7Q17 7 17 12Q22 12 22 18Q12 21 2 18Z', fill) + glint('M7 16l4-2');
    } else if (id === 'cocoa' || id === 'vanilla') {
      mark = outline('M2 18l4-6 3-1 3-4 4 2 1 3 5 6Z', fill) + dot(13, 12, 1, ink);
    }
    return group(`translate(57 ${lip - 34}) scale(1.7)`, mark);
  }
  function lid(kind, cup, top, spec, small) {
    const {lip, capShine, stripes, rim, straw} = cup;
    const trim = spec.trim || cup.trim;
    const surface = kind === 'protein' && !spec.topping ? blue : spec.fill[0];
    let art = path(top, surface, ink, 4.5);
    if (!spec.topping) {
      art += line(capShine, white, 4.6);
      if (kind === 'protein') art += path('M79 25l8-11h18v11Z', lemon, ink, 4);
    }
    if (straw) {
      art += line(straw, ink, 15) + line(straw, pink, 7);
      if (!small) art += line(stripes, white, 2.8);
    }
    if (spec.topping) art += garnish(spec.topping, lip);
    art += path(rim, trim, ink, 4.5) + line(`M43 ${lip + 4.5}h16`, white, 3.4);
    if (kind === 'protein' && !small) art += line('M93 49v5m8-5v5m8-5v5', ink, 2.6);
    return art;
  }
  function ornaments(badges) {
    const rays = 'M24 42 13 31m19 4-3-11m-9 34L7 56m119-15 10-11m-3 24 14-4';
    let art = line(rays, white, 7) + line(rays, ink, 3.8);
    const pop = (x, y, fill) => group(`translate(${x} ${y})`, path(spark, white, white, 6) + path(spark, fill, ink, 2.8));
    art += pop(30, 133, blue) + pop(144, 84, lemon);
    art += badges[0] ? group('translate(99 106) rotate(9 23 23) scale(1.93)', badge(badges[0])) : pop(130, 126, pink);
    art += badges[1] ? group('translate(5 74) rotate(-13 20 20) scale(1.72)', badge(badges[1])) : pop(18, 93, pink);
    return art;
  }

  function draw(recipe, small = false) {
    const kind = Object.hasOwn(cups, recipe.kind) ? recipe.kind : 'smoothie';
    const cup = cups[kind], spec = compose(recipe, small);
    const {body, shade, rim, lip, straw, shine} = cup;
    const top = spec.topping ? `M39 ${lip + 1}q39-28 78 0Z` : cup.cap;
    const silhouette = body + top + rim;
    const keyline = path(silhouette, white, white, 9.5);
    const shadow = path(silhouette, ink, ink, 4.5);
    let scene = keyline + group('translate(5 5)', keyline + shadow);
    if (straw) scene += line(straw, white, 20);
    const liquid = path(body, spec.fill[0]) + path(shade, spec.fill[1]);
    scene += spec.translucent ? path(body, white) + `<g opacity=".8">${liquid}</g>` : liquid;
    if (!small) scene += texture(kind, spec, lip);
    if (spec.swirl) scene += path(cup.ribbon, spec.swirl) + line('M61 114q7 1 18-5', white, 2.5);
    scene += line(body, ink, 4.5) + line(shine, white, 5);
    if (!spec.swirl) scene += group('translate(78 103) rotate(-9)', emblem[kind]);
    scene += lid(kind, cup, top, spec, small);
    return svg('drink', '0 0 160 160', group(`rotate(${kind === 'protein' ? 3 : -3} 78 80)`, scene) +
      (small ? '' : ornaments(spec.badges)));
  }
  return {draw, icon};
})();
