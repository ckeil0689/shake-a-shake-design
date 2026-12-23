// Illustrative data only. The board remembers a Local only choice, never accounts or recipes.
const Model = (() => {
  const {food, menu, line, matches} = Blends;
  const tabs = {shake: 'Shake', pantry: 'Pantry', feed: 'Feed', saved: 'Saved'};
  const styles = {any: 'Any blend', smoothie: 'Smoothie', protein: 'Protein shake', frozen: 'Frozen blend'};
  const levels = {Classic: 2, Twist: 3, Wild: 5};
  const groups = ['All', 'Fruit', 'Liquids', 'Protein', 'Extras', 'Selected'];
  const hazards = [...new Set(Object.values(food).flatMap(f => f.allergens))].sort();
  const aliases = {oat:'oat drink', banana:'frozen fruit', berry:'blueberry berries', strawberry:'strawberry berries',
    chipotle:'chilli chili pepper', cocoa:'chocolate cacao', almond:'almond drink', yogurt:'yoghurt', sesame:'tahini'};
  const providers = {apple:'Apple',google:'Google',email:'Email link'};
  const stickers = ['berry','mango','strawberry','banana','lime','cocoa'];
  const creators = [
    {alias:'fruitloop',name:'Pip',avatar:'berry',bio:'Blueberries in everything. Even the peanut butter.',followers:38},
    {alias:'mangomood',name:'Sol',avatar:'mango',bio:'Frozen fruit, plenty of lime and a little heat.',followers:27},
    {alias:'scoopclub',name:'Jo',avatar:'banana',bio:'Breakfast blends after a long run.',followers:16}
  ];
  const gallery = [
    {id:'berry', alias:'fruitloop', r:menu[1],likes:24}, {id:'mango', alias:'mangomood', r:menu[3],likes:18},
    {id:'power', alias:'scoopclub', r:menu[2],likes:12}, {id:'peanut', alias:'fruitloop', r:menu[6],likes:15},
    {id:'lime', alias:'mangomood', r:menu[10],likes:9}, {id:'lift', alias:'scoopclub', r:menu[7],likes:7}
  ];
  const profile = (provider,alias={apple:'berryjet',google:'peachpilot',email:'limelight'}[provider]) =>
    ({provider,alias,name:'',bio:'',avatar:'strawberry',listed:false,following:[],hearts:[],blocks:[]});
  const maker = (s,alias) => creators.find(c=>c.alias===alias) || Object.values(s.accounts).find(c=>c.alias===alias);
  const blocks = s => s.me ? s.me.blocks : s.blocked;
  const mine = s => s.me ? s.posts.filter(post=>post.alias===s.me.alias) : [];
  const connected = s => s.mode==='community' && s.online;
  const likes = (s,post) => (post.likes||0) + Object.values(s.accounts).filter(a=>a.hearts.includes(post.id)).length;
  const followers = (s,creator) => (creator.followers||0) + Object.values(s.accounts).filter(a=>a.following.includes(creator.alias)).length;
  function block(s,alias) {
    const list=blocks(s);
    if (!list.includes(alias)) list.push(alias);
    if (s.me) {
      s.me.following=s.me.following.filter(a=>a!==alias);
      const byCreator=post=>post.alias===alias;
      const hidden=new Set([...gallery.filter(byCreator),...s.posts.filter(byCreator)].map(post=>post.id));
      s.me.hearts=s.me.hearts.filter(id=>!hidden.has(id));
    }
  }
  function signIn(s,account) {
    s.mode='community';
    s.accounts[account.provider]=s.me=account;
    for (const alias of s.blocked) if (alias!==account.alias) block(s,alias);
  }
  function deleteAccount(s) {
    const {alias,provider}=s.me;
    const ids=mine(s).map(post=>post.id);
    s.posts=s.posts.filter(post=>post.alias!==alias);
    delete s.accounts[provider];
    for (const account of Object.values(s.accounts)) {
      account.following=account.following.filter(a=>a!==alias);
      account.blocks=account.blocks.filter(a=>a!==alias);
      account.hearts=account.hearts.filter(id=>!ids.includes(id));
    }
    s.blocked=s.blocked.filter(a=>a!==alias);
    s.me=null;
  }
  const basePaths = () => Object.fromEntries(Object.keys(tabs).map(id => [id, [{id}]]));
  function session() {
    return {
      tab:'shake', paths:basePaths(), pantry:[], source:'open', level:'Classic', kind:'any', history:[], recent:[],
      avoid:[], omit:[], group:'All', query:'', units:'us', gestures:true, haptics:true, reduced:false, sounds:false,
      saved:[], drafts:[], shelf:'Recipes', posts:[], feedKind:'any', feedMode:'Explore', find:'', blocked:[], reports:[], requests:[],
      mode:'community', online:true, me:null, accounts:{}, recalled:[], removed:[], hiddenCreators:[], serial:1
    };
  }
  const route = s => s.paths[s.tab].at(-1);
  function push(s, id, fields = {}) { s.paths[s.tab].push({id, ...fields}); }
  function root(s, tab) { s.tab = tab; s.paths[tab] = [{id:tab}]; }
  function toggle(list, value) {
    const i = list.indexOf(value);
    if (i < 0) list.push(value); else list.splice(i, 1);
  }
  const exclusions = s => Object.keys(food).filter(id => s.omit.includes(id) || s.recalled.includes(id) || food[id].allergens.some(a => s.avoid.includes(a)));
  const preferences = s => [...s.avoid, ...s.omit.map(id => food[id].name)];
  const conflicts = (s, r) => {
    const excluded = exclusions(s);
    return r.lines.filter(l => excluded.includes(l.id)).map(l => food[l.id].name);
  };
  const recalled = (s, r) => r.lines.some(l => s.recalled.includes(l.id));
  const score = r => Math.max(1, ...r.lines.map(l => food[l.id].score));
  const levelFor = r => Object.keys(levels).find(k => levels[k] >= score(r));
  function pool(s, changes) {
    return matches({source:s.source, kind:s.kind, level:s.level, pantry:s.pantry, history:s.history, exclude:exclusions(s), ...changes});
  }
  function noMatch(s) {
    const pantry = s.source === 'pantry';
    const canOpen = pantry && pool(s, {source:'open'}).length > 0;
    if (pantry && !s.pantry.length) return ['Your pantry is empty.', 'Choose what you have, including any liquid or ice.', canOpen];
    if (preferences(s).length && pool(s, {exclude:s.recalled}).length) return ['Preferences rule this out.', 'None of these combinations fits your exclusions. Keep them on and try different ingredients.', canOpen];
    if (s.kind !== 'any' && pool(s, {kind:'any'}).length) return ['Try a different style.', `No ${styles[s.kind].toLowerCase()} fits. Another style works with the same ingredients and exclusions.`, canOpen];
    if (s.level !== 'Wild' && pool(s, {level:'Wild'}).length) return ['Outside this range.', `No match at ${s.level}. Choose another wildness level or add ingredients.`, canOpen];
    if (pantry && !s.pantry.some(id => food[id].role === 'liquid')) return ['Missing a liquid.', 'Add a liquid you have, like oat milk or water. Never assume a staple is available.', canOpen];
    return ['No blend yet.', 'No approved example fits these choices. Try another fruit or liquid, or review the drink style.', canOpen];
  }
  function filterFood(s) {
    const term = s.query.trim().toLowerCase();
    return Object.keys(food).filter(id => (s.group === 'All' || s.group === food[id].group || (s.group === 'Selected' && s.pantry.includes(id))) &&
      `${food[id].name} ${aliases[id] || ''}`.toLowerCase().includes(term));
  }
  function recipeFor(s, r) { return {...r, source:s.source, level:s.level}; }
  function draft(s, r, editor) {
    const d = {...r, editor, uid:s.serial++, lines:[...r.lines]};
    s.drafts.unshift(d);
    return d;
  }
  // Distinguish public content from the coarser combination key used to avoid repeat shakes.
  const fingerprint = r => JSON.stringify([r.kind, r.lines.map(l => [l.id, l.place, l.unit, l.qty / r.servings]).sort()]);
  function publicPosts(s) {
    if (!connected(s)) return [];
    const hidden=blocks(s);
    return [...s.posts.filter(p => p.live).map(p => ({id:p.id,alias:p.alias,r:p.live})), ...gallery]
      .filter(p => !hidden.includes(p.alias) && !s.hiddenCreators.includes(p.alias) && !s.removed.includes(p.id) && !recalled(s,p.r));
  }
  function discover(s) {
    const term=s.find.trim().toLowerCase();
    const available=publicPosts(s).filter(p=>s.feedKind==='any'||p.r.kind===s.feedKind);
    const matchesMaker=c=>`@${c.alias} ${c.name}`.toLowerCase().includes(term);
    if (s.feedMode==='Creators') {
      return [...new Set(available.map(p=>p.alias))].map(alias=>maker(s,alias))
        .filter(c=>c.listed!==false && matchesMaker(c));
    }
    return available.filter(p=>{
      if (s.feedMode==='Following' && !s.me?.following.includes(p.alias)) return false;
      if (!term || p.r.title.toLowerCase().includes(term) || p.r.lines.some(l=>food[l.id].name.toLowerCase().includes(term))) return true;
      const creator=maker(s,p.alias);
      return creator.listed!==false && matchesMaker(creator);
    });
  }
  function collectionCopy(post) {
    return {...post.r,source:'open',level:levelFor(post.r),savedPost:post.id,
      credit:post.alias,sourcePost:post.id,origin:fingerprint(post.r)};
  }
  function sharedText(s,post) {
    const {r,alias}=post;
    const known=Blends.allergens(r);
    const source=r.credit && publicPosts(s).find(p=>p.id===r.sourcePost);
    return [`${r.title} by @${alias} · Shake-a-Shake`,r.credit && (source?`Remixed from @${source.alias}`:'Remixed from a community recipe'),
      `${styles[r.kind]} · ${r.servings} serving${r.servings===1?'':'s'} · ${r.minutes} min`,
      ...r.lines.map(l=>`${Blends.measure(l,s.units)} ${food[l.id].name}${l.place==='blended'?'':` (${l.place})`}`),
      r.steps,known.length && 'Contains '+known.join(', '),'Check product labels and cross-contact.'].filter(Boolean).join('\n');
  }
  function eligible(s, r, id) {
    return !exclusions(s).includes(id) && food[id].score <= levels[r.level] && (r.source !== 'pantry' || s.pantry.includes(id));
  }
  function issues(s, r) {
    if (recalled(s, r)) return 'This ingredient has been withdrawn. Remove it before continuing.';
    if (conflicts(s, r).length) return `Excluded: ${conflicts(s, r).join(', ')}. Replace or remove before continuing.`;
    if (r.source === 'pantry' && r.lines.some(l => !s.pantry.includes(l.id))) return 'The pantry changed. Replace missing items or explicitly choose Open.';
    if (score(r) > levels[r.level]) return `A selected ingredient needs ${levelFor(r)}. Remove it or raise the limit.`;
    if (!r.title.trim()) return 'Give the recipe a name.';
    if (!r.lines.some(l => food[l.id].role === 'liquid' && l.place === 'blended')) return 'Add a blended liquid, such as oat milk.';
    if (!r.lines.some(l => ['body','protein'].includes(food[l.id].role) && l.place === 'blended')) return 'Add a blended fruit, yogurt or protein for body.';
    if (r.kind === 'protein' && !r.lines.some(l => food[l.id].group === 'Protein' && l.place === 'blended')) return 'Add a protein ingredient to this blend.';
    if (r.kind === 'frozen' && !r.lines.some(l => ['banana','ice'].includes(l.id) && l.place === 'blended')) return 'Add ice or frozen banana for this frozen blend.';
    if (!r.steps.trim()) return 'Add preparation steps.';
    return '';
  }
  // The study exposes only matched culinary roles; a swap never brings along the old directions.
  const replacements = [['oat','almond','water'], ['banana','berry','mango','strawberry','yogurt'], ['miso','chipotle','sesame']];
  const swaps = (s, r, from) => (replacements.find(set => set.includes(from)) || []).filter(id =>
    !r.lines.some(l => l.id === id) && eligible(s,r,id));
  function accents(r) {
    const ids = r.lines.map(l => l.id);
    if (ids.includes('cocoa')) return ['miso','sesame','chipotle'];
    if (ids.includes('mango')) return ['chipotle'];
    if (ids.includes('vanilla')) return ['sesame'];
    return [];
  }
  function directions(lines) {
    const names = place => lines.filter(l => l.place === place).map(l => food[l.id].name.toLowerCase()).join(', ');
    return [`Blend ${names('blended')} until smooth.`, names('swirl') && `Purée and swirl in ${names('swirl')}.`,
      names('topping') && `Top with ${names('topping')}.`].filter(Boolean).join(' ');
  }
  function changeLine(r, from, to) {
    const old = r.lines.find(l => l.id === from);
    const next = line(to,old?.place);
    next.qty *= r.servings;
    const lines = old ? r.lines.map(l => l === old ? next : l) : [...r.lines,next];
    const curated = menu.find(m => fingerprint(m) === fingerprint({...r,lines}));
    const title = curated?.title || `${food[to].name} ${styles[r.kind]}`;
    return {...r, lines, title, steps:curated?.steps || directions(lines)};
  }
  function rescale(r, servings) {
    r.lines = r.lines.map(l => ({...l, qty:Number((l.qty * servings / r.servings).toFixed(4))}));
    r.servings = servings;
  }
  return {tabs, styles, levels, groups, hazards, gallery, session, route, push, root, toggle, exclusions, preferences, conflicts, recalled,
    providers, stickers, profile, maker, blocks, mine, connected, likes, followers, block, signIn, deleteAccount, discover, sharedText, collectionCopy,
    levelFor, pool, noMatch, filterFood, recipeFor, draft, fingerprint, publicPosts, eligible, issues, swaps, accents, changeLine, directions, rescale};
})();
