const Blends = (() => {
  const food = {
    oat: {
      name: 'Oat milk', group: 'Liquids', score: 1, allergens: [], role: 'liquid', qty: 180, unit: 'ml',
      tip: 'Shake the carton before measuring so the oats stay evenly mixed.'
    },
    banana: {
      name: 'Frozen banana', group: 'Fruit', score: 1, allergens: [], role: 'body', qty: 1, unit: 'piece',
      tip: 'Peel and slice a ripe medium banana before freezing.'
    },
    cocoa: {
      name: 'Cocoa powder', group: 'Extras', score: 2, allergens: [], role: 'flavor', qty: 5, unit: 'g',
      tip: 'Level the spoon of unsweetened cocoa. Blend it into the liquid first to avoid clumps.'
    },
    miso: {
      name: 'White miso', group: 'Extras', score: 4, allergens: ['Soy'], role: 'accent', qty: 3, unit: 'g',
      tip: 'A little sweet white miso brings a salty caramel note to cocoa.'
    },
    sesame: {
      name: 'Black sesame paste', group: 'Extras', score: 4, allergens: ['Sesame'], role: 'accent', qty: 5, unit: 'g',
      tip: 'Stir the oil back into the paste before measuring for an even, toasted flavor.'
    },
    chipotle: {
      name: 'Smoked chipotle', group: 'Extras', score: 5, allergens: [], role: 'accent', qty: 0.1, unit: 'g',
      tip: 'Use just a small pinch of ground chipotle per serving for smoky heat.'
    },
    berry: {
      name: 'Blueberries', group: 'Fruit', score: 1, allergens: [], role: 'body', qty: 100, unit: 'g',
      tip: 'Rinse and drain. Crush the berries separately for a purple swirl.'
    },
    strawberry: {
      name: 'Strawberries', group: 'Fruit', score: 1, allergens: [], role: 'body', qty: 100, unit: 'g',
      tip: 'Rinse, remove the leafy tops and slice before measuring.'
    },
    mango: {
      name: 'Mango', group: 'Fruit', score: 1, allergens: [], role: 'body', qty: 100, unit: 'g',
      tip: 'Peel, remove the pit and cube the flesh. Freeze the cubes for a thicker slush.'
    },
    ice: {
      name: 'Ice', group: 'Extras', score: 1, allergens: [], role: 'chill', qty: 60, unit: 'g',
      tip: 'Use crushed ice and a blender rated for ice.'
    },
    water: {
      name: 'Water', group: 'Liquids', score: 1, allergens: [], role: 'liquid', qty: 150, unit: 'ml',
      tip: 'Chill the water first to keep frozen drinks from melting too quickly.'
    },
    yogurt: {
      name: 'Greek yogurt', group: 'Protein', score: 1, allergens: ['Milk'], role: 'body', qty: 100, unit: 'g',
      tip: 'Use plain strained yogurt for a thick, tangy base.'
    },
    vanilla: {
      name: 'Vanilla whey protein', group: 'Protein', score: 1, allergens: ['Milk'], role: 'protein', qty: 25, unit: 'g',
      tip: 'Here one scoop means 25 g of powder. Check your label as scoop sizes vary.'
    },
    almond: {
      name: 'Almond milk', group: 'Liquids', score: 1, allergens: ['Tree nuts'], role: 'liquid', qty: 180, unit: 'ml',
      tip: 'Shake well and use unsweetened almond milk to let ripe fruit shine.'
    },
    nibs: {
      name: 'Cacao nibs', group: 'Extras', score: 2, allergens: [], role: 'topping', qty: 5, unit: 'g',
      tip: 'Sprinkle these crunchy, bittersweet cacao pieces on after pouring.'
    },
    lime: {
      name: 'Lime juice', group: 'Fruit', score: 3, allergens: [], role: 'flavor', qty: 10, unit: 'ml',
      tip: 'Squeeze and strain out the seeds before measuring the juice.'
    },
    peanut: {
      name: 'Peanut butter', group: 'Protein', score: 2, allergens: ['Peanuts'], role: 'body', qty: 16, unit: 'g',
      tip: 'Stir smooth peanut butter well and use a level spoon.'
    }
  };

  function line(id, place = 'blended') {
    const { qty, unit } = food[id];
    return { id, qty, unit, place };
  }

  // Approximate grams or milliliters per household measure, specific to the prepared ingredient.
  const household = {
    oat: [240, 'cup'], cocoa: [5, 'tbsp'], miso: [6, 'tsp'], sesame: [5, 'tsp'],
    chipotle: [0.1, 'pinch'], berry: [150, 'cup'], strawberry: [150, 'cup'], mango: [160, 'cup'],
    ice: [120, 'cup'], water: [240, 'cup'], yogurt: [100 / 7, 'tbsp'], vanilla: [25, 'scoop'],
    almond: [240, 'cup'], nibs: [2.5, 'tsp'], lime: [5, 'tsp'], peanut: [16, 'tbsp']
  };
  const plural = { cup: 'cups', scoop: 'scoops', pinch: 'pinches' };
  const fractions = { 3: '⅛', 4: '⅙', 6: '¼', 8: '⅓', 9: '⅜', 12: '½', 15: '⅝', 16: '⅔', 18: '¾', 20: '⅚', 21: '⅞' };

  function amount(value) {
    const whole = Math.floor(value);
    // Twenty-fourths cover both thirds and eighths without rounding arbitrary doses to a fraction.
    const part = (value - whole) * 24;
    const fraction = fractions[Math.round(part)];
    if (fraction && Math.abs(part - Math.round(part)) < 1e-8) return (whole || '') + fraction;
    return String(Number(value.toFixed(2)));
  }

  function measure({ id, qty, unit }, units = 'us') {
    if (unit === 'piece') return `${amount(qty)} medium`;
    if (units === 'metric') return `${Number(qty.toFixed(3))} ${unit}`;
    const [size, label] = household[id];
    const value = qty / size;
    return `${amount(value)} ${value > 1 ? plural[label] || label : label}`;
  }

  function allergens(recipe) {
    return [...new Set(recipe.lines.flatMap(({ id }) => food[id].allergens))];
  }

  // The ingredient set, not the name, serving size, placement or line order, identifies a repeat.
  function key(recipe) {
    return recipe.kind + ':' + [...new Set(recipe.lines.map(({ id }) => id))].sort().join('+');
  }

  function recipe(title, kind, minutes, lines, steps) {
    return { title, kind, servings: 1, lines, steps, minutes };
  }

  const menu = [
    recipe('Choco Cloud', 'smoothie', 5,
      [line('oat'), line('banana'), line('cocoa')],
      'Blend the oat milk and cocoa. Add the frozen banana slices and blend until smooth.'),
    recipe('Berry Oat Blast', 'smoothie', 3,
      [line('berry'), line('oat')],
      'Pour in the oat milk, add the blueberries and blend until frothy.'),
    recipe('Vanilla Power', 'protein', 4,
      [line('oat'), line('banana'), line('vanilla'), line('nibs', 'topping')],
      'Blend the oat milk, banana and vanilla powder until smooth. Pour and sprinkle with cacao nibs.'),
    recipe('Mango Berry Freeze', 'frozen', 6,
      [line('mango'), line('water'), line('ice'), line('berry', 'swirl')],
      'Mash the blueberries to a purée. Blend the chilled water, frozen mango cubes and crushed ice until slushy. Pour and swirl in the purée.'),
    recipe('Miso Choco Cloud', 'smoothie', 5,
      [line('oat'), line('banana'), line('cocoa'), line('miso')],
      'Blend the oat milk, cocoa and miso until smooth. Add the frozen banana slices and blend until creamy.'),
    recipe('Strawberry Cream', 'smoothie', 4,
      [line('oat'), line('strawberry'), line('banana')],
      'Hull the strawberries and blend with the oat milk. Add frozen banana slices and blend until creamy.'),
    recipe('Peanut Crunch', 'smoothie', 4,
      [line('almond'), line('banana'), line('peanut'), line('nibs', 'topping')],
      'Blend the almond milk, peanut butter and banana until thick. Pour and scatter the nibs on top.'),
    recipe('Strawberry Lift', 'protein', 4,
      [line('water'), line('strawberry'), line('yogurt'), line('vanilla')],
      'Blend the water and vanilla powder. Add the hulled strawberries and yogurt, then blend until smooth.'),
    recipe('Berry Lime Pop', 'smoothie', 4,
      [line('water'), line('strawberry'), line('berry'), line('lime')],
      'Blend the chilled water, hulled strawberries and blueberries. Pulse in the lime juice.'),
    recipe('Mango Lime Lift', 'protein', 4,
      [line('water'), line('mango'), line('yogurt'), line('vanilla'), line('lime')],
      'Blend the water, vanilla powder and mango. Add the yogurt and lime juice and blend briefly.'),
    recipe('Mango Lime Ice', 'frozen', 4,
      [line('water'), line('mango'), line('ice'), line('lime')],
      'Blend the water and lime juice with frozen mango cubes. Pulse in crushed ice until slushy.'),
    recipe('Sesame Choco Cloud', 'smoothie', 5,
      [line('oat'), line('banana'), line('cocoa'), line('sesame')],
      'Blend the sesame paste and cocoa with the oat milk. Add frozen banana slices and blend until smooth.'),
    recipe('Smoky Choco Cloud', 'smoothie', 5,
      [line('oat'), line('banana'), line('cocoa'), line('chipotle')],
      'Blend the oat milk and cocoa with a small pinch of chipotle. Add the frozen banana and blend until smooth.'),
    recipe('Sesame Vanilla Power', 'protein', 4,
      [line('almond'), line('vanilla'), line('banana'), line('sesame')],
      'Blend the almond milk, vanilla powder and sesame paste. Add frozen banana slices and blend until creamy.'),
    recipe('Smoky Mango Ice', 'frozen', 5,
      [line('water'), line('mango'), line('ice'), line('chipotle')],
      'Blend the chilled water and frozen mango cubes with a small pinch of chipotle. Pulse in the crushed ice.'),
    recipe('Strawberry Frost', 'frozen', 4,
      [line('oat'), line('strawberry'), line('ice')],
      'Blend the oat milk and frozen hulled strawberries. Pulse in the crushed ice and serve right away.')
  ];

  const caps = { Classic: 2, Twist: 3, Wild: 5 };
  const candidates = menu.map(recipe => ({
    recipe, key: key(recipe), score: Math.max(...recipe.lines.map(({ id }) => food[id].score))
  }));

  function matches({ source = 'open', pantry = [], level = 'Classic', kind = 'any', exclude = [], history = [] }) {
    const ranked = [];
    for (const candidate of candidates) {
      const { recipe, score } = candidate;
      if (score > caps[level] || (kind !== 'any' && recipe.kind !== kind)) continue;
      if (recipe.lines.some(({ id }) => exclude.includes(id) || (source === 'pantry' && !pantry.includes(id)))) continue;

      const recent = history.indexOf(candidate.key);
      const preferred = (level === 'Wild' && score >= 4) || (level === 'Twist' && score === 3);
      ranked.push({ recipe, age: recent < 0 ? history.length : recent, preferred });
    }
    // Unseen first, then least recently used. Equal ranks retain curated menu order.
    ranked.sort((a, b) => b.age - a.age || b.preferred - a.preferred);
    return ranked.map(entry => entry.recipe);
  }

  return { food, line, measure, allergens, key, menu, matches };
})();
