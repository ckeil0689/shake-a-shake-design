const Views = (() => {
  const {food, measure, allergens} = Blends;
  const {styles, tabs, levels, levelFor, conflicts, recalled, issues} = Model;
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const tile = (id,extra='') => `<span class="tile ${food[id].group === 'Fruit' ? 'yellow' : food[id].group === 'Liquids' ? 'ice' : 'rose'} ${extra}">${Stickers.icon(id)}</span>`;
  const button = (action, label, cls='btn', attrs='') => `<button type="button" class="${cls}" data-do="${action}" ${attrs}>${label}</button>`;
  const primary = (action, label, unavailable=false) => button(action,label,'btn primary',unavailable?'disabled':'');
  const link = (action, label) => button(action,label,'link');
  const go = (action,label) => button(action,`<span>${label}</span>`,'go');
  const notice = (text,tone='') => `<p class="note ${tone}">${text}</p>`;
  const tag = text => `<span class="pill">${text}</span>`;
  const actions = html => `<div class="actions">${html}</div>`;
  const banner = (color,title,copy='') => `<div class="banner ${color}"><h3>${title}</h3>${copy?`<p>${copy}</p>`:''}</div>`;
  const page = (title, body, footer='', tools='') => ({title,body,footer,tools});
  const score = id => `<span class="score" aria-label="Wildness ${food[id].score} of 5">${icon('shake')}${food[id].score}/5</span>`;
  const selected = yes => `aria-pressed="${yes}"`;
  const option = (action,label,on,cls='chip') => button(action,`${on?'✓ ':''}${label}`,cls+(on?' selected':''),selected(on));
  const check = (action,label,on) => button(action,`<span class="ticker ${on?'yellow':''}">${on?icon('check'):''}</span><span>${label}</span>`,'choice',selected(on));
  function segment(action,items,current) {
    return `<div class="seg">${Object.entries(items).map(([v,name]) => option(`${action}:${v}`,name,current===v,'btn')).join('')}</div>`;
  }
  function field(key,label,value,max=48) {
    return `<label>${label}<input type="text" autocomplete="off" data-field="${key}" maxlength="${max}" value="${escape(value)}"></label>`;
  }
  function selectField(key,label,values,current) {
    return `<label>${label}<select data-field="${key}">${Object.entries(values).map(([v,name])=>`<option value="${v}" ${String(current)===v?'selected':''}>${name}</option>`).join('')}</select></label>`;
  }
  function wildness(level,editing=false) {
    return `<div class="row"><b>Wildness</b>${link('go:wildness', `${icon('shake')} 1–${levels[level]} of 5`)}</div>
      ${segment(editing?'draft-level':'level', {Classic:'Classic',Twist:'Twist',Wild:'Wild'},level)}`;
  }
  const sourceName = r => r.source === 'pantry' ? 'My Pantry' : 'Open';
  function preferenceRow(s) {
    const prefs=Model.preferences(s);
    return button('go:preferences',`${icon('adjust')}<span>Preferences${prefs.length ? ` · No ${prefs.join(', ')}` : ' · None'}</span>`,'pref');
  }
  function mixer(ids, result) {
    return `<div class="mix" aria-hidden="true">
      <svg class="cup" viewBox="0 0 232 206"><use href="#shaker-art"/></svg>
      ${ids.slice(0,3).map((id,i)=>tile(id,`orbit${i}`)).join('')}
      <svg class="pop" viewBox="0 0 140 120"><use href="#burst-art"/><text x="70" y="69" fill="#111111" text-anchor="middle" style="font:700 29px var(--display)">POP!</text></svg>
      ${result?`<svg class="flare" viewBox="0 0 140 120"><use href="#burst-art"/></svg><span class="finish">${Stickers.draw(result)}</span>`:''}
    </div>`;
  }
  function home(s) {
    const available = s.source==='pantry' ? s.pantry : ['banana','berry','oat'];
    const art = available.filter(id=>!Model.exclusions(s).includes(id));
    return page('Shake-a-Shake',`<div class="banner pink poster"><h3>Shake it up!</h3><p>${s.gestures?'Shake your phone or tap below.':'Tap below to make a drink.'}</p>
      ${mixer(art)}<svg class="wave" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10Q25 1 50 10T100 10T150 10T200 10T250 10T300 10V18H0z" fill="#fff0cc" stroke="#111111" stroke-width="2"/></svg></div>
      ${preferenceRow(s)}
      <div class="row"><b>Ingredient source</b>${button('go:styles',`${styles[s.kind]} ▾`,'chip')}</div>
      ${segment('source',{pantry:`My Pantry${s.pantry.length?' · '+s.pantry.length:''}`,open:'Open'},s.source)}
      ${wildness(s.level)}`,
      primary('shake',`${icon('shake')} Shake it`));
  }
  function pantryList(s) {
    const ids=Model.filterFood(s);
    if (!ids.length) return `${notice(s.query?'No results in this filter. Try another name or request an ingredient.':'Nothing selected here. Browse all ingredients to add some.')}${button('show-all','Show all ingredients')}`;
    return `<div class="food-grid">${ids.map(id=>{
      const f=food[id], on=s.pantry.includes(id);
      const info=[f.allergens.length?'Contains '+f.allergens.join(', '):'',Model.exclusions(s).includes(id)?'Excluded':''].filter(Boolean).join(' · ');
      return `<div class="food-row">${button(`pick:${id}`,`<span class="ticker ${on?'yellow':''}">${on?icon('check'):''}</span>${tile(id)}<span class="grow"><b>${f.name}</b>${info?`<span class="detail-line">${info}</span>`:`<small>${f.group}</small>`}</span>${score(id)}`,'',selected(on))}
        ${button(`info:${id}`,'i','box',`aria-label="About ${f.name}"`)}</div>`;
    }).join('')}</div>`;
  }
  function pantry(s) {
    const count=s.pantry.length;
    return page('My Pantry',`${banner('blue',count?`${count} on hand.`:'Start here.',count?'Only checked ingredients can go in.':'Pick what you have, including liquids.')}
      <label>Find ingredients<input type="search" data-field="search" autocomplete="off" value="${escape(s.query)}" placeholder="Try cocoa or chocolate"></label>
      <div class="chips">${['All','Selected'].map(g=>option(`group:${g}`,g==='All'?g:`Selected (${count})`,s.group===g)).join('')}${button('go:categories',`${['All','Selected'].includes(s.group)?'Category':s.group} ▾`,'chip')}</div>
      <div class="row"><b>Ingredients</b>${link('go:wildness',`${icon('shake')} Wildness / 5`)}</div>
      <div class="results" data-results>${pantryList(s)}</div>${s.mode==='local'?notice('Local only · Ingredient requests are off.'):link('request','Request an ingredient')}${count?link('go:clear-pantry','Clear selection'):''}`,
      primary('use-pantry',count?`Use my pantry · ${count}`:'Choose ingredients first',!count));
  }
  function ingredient(s,id) {
    const f=food[id], on=s.pantry.includes(id);
    return page('Ingredient',`<div class="banner ice"><div class="center-art">${tile(id)}</div><h3>${f.name}</h3><p>${f.group} · ${f.role}</p></div>
      <div class="row"><b>Wildness</b>${score(id)}</div><p>${f.tip}</p><p><b>Example serving:</b> ${measure(Blends.line(id),s.units)}</p>
      ${disclosure({lines:[{id}]})}${Model.exclusions(s).includes(id)?notice('Excluded from new shakes, even when selected.','warn'):''}${preferenceRow(s)}`,
      primary(`toggle-ingredient:${id}`,on?'Remove from pantry':'Add to pantry'));
  }
  function firstSteps(s,p) {
    switch(p.id) {
      case 'shake': return home(s);
      case 'pantry': return pantry(s);
      case 'ingredient': return ingredient(s,p.item);
      case 'styles': return page('Drink style',`${banner('ice','Pick a pour.','This changes the recipe type, not your exclusions.')}${Object.entries(styles).map(([k,v])=>check(`style:${k}`,v,s.kind===k)).join('')}`);
      case 'categories': return page('Categories',Model.groups.map(g=>check(`group:${g}`,g,s.group===g)).join(''));
      case 'wildness': return page('Wildness',`${banner('yellow','A little unexpected.','The bolt tells you how surprising an ingredient is, not how safe, spicy or popular it is.')}
        ${['Classic · 1–2|Familiar, like banana and cocoa.','Twist · 1–3|Add a bright note, like lime.','Wild · 1–5|Try a compatible accent, like white miso.'].map(x=>{const [a,b]=x.split('|');return `<div class="panel"><b>${a}</b><p>${b}</p></div>`;}).join('')}
        <p>Wild never changes your source or overrides exclusions.</p>`,primary('back','Got it'));
      case 'preferences': return page('Preferences',`${banner('ice','Leave it out.','Applies in both My Pantry and Open.')}
        <h4>Avoid allergens</h4>${Model.hazards.map(a=>check(`avoid:${a}`,`No ${a.toLowerCase()}`,s.avoid.includes(a))).join('')}
        ${go('go:exclusions',`Specific ingredients · ${s.omit.length}`)}${notice('Check product labels and cross-contact. An app cannot verify every brand.','warn')}`,primary('back','Done'));
      case 'exclusions': return page('Exclude ingredients',`<p>Checked items are left out of new shakes.</p>${Object.keys(food).map(id=>check('omit:'+id,food[id].name,s.omit.includes(id))).join('')}`,primary('back','Done'));
      case 'clear-pantry': return page('Clear pantry',`${banner('rose','Start fresh?')}<p>Uncheck all ingredients. Saved recipes and your preferences stay put.</p>${button('empty-pantry','Clear selection','btn danger')}`,button('back','Cancel'));
      case 'request': return page('Request ingredient',`${banner('ice','What’s missing?','Only the ingredient name goes to the catalog team.')}${field('term','Ingredient name',p.term)}<p>New foods need review before they can appear in recipes.</p>${!s.online?notice('Offline. Reconnect before sending.','warn'):''}`,primary('send-request','Send request',!s.online));
      case 'requested': return page('Request received',`${banner('ice','On the list.')}${notice(`“${escape(p.term)}” is in the demo review queue. It hasn’t been added to the catalog.`,'good')}`,primary('back','Return to Pantry'));
      case 'no-match': {
        if (Model.pool(s).length) return page('Ready to blend',notice('Your updated preferences match a recipe.','good'),primary('new-shake','Return to Shake'));
        const [title,copy,open]=Model.noMatch(s);
        return page('No match',`${banner('rose',title,copy)}<p>${sourceName(s)} · ${s.level} · ${styles[s.kind]}</p>${preferenceRow(s)}
          ${button('new-shake','Change shake settings')}${open?button('open-source','Switch to Open'):''}`,
          primary('edit-pantry','Edit pantry'));
      }
      case 'mixing': return page('Mixing',`<div class="banner pink mix-panel"><h3>Here we go!</h3>${mixer(p.r.lines.map(l=>l.id),p.r)}</div><p>${p.r.lines.map(l=>food[l.id].name).join(' · ')}</p>${p.still?button('shake','Play this reveal'):''}`);
    }
  }

  function disclosure(r) {
    const labels=allergens(r);
    return `${labels.length?notice(`<b>Contains ${labels.join(', ').toLowerCase()}</b>`,'warn'):''}<p>Check product labels and cross-contact.</p>`;
  }
  function credit(s,r) {
    if (!r.credit) return '';
    const label=r.savedPost&&!r.editor?'Saved from':'Remixed from';
    return Model.publicPosts(s).some(post=>post.id===r.sourcePost)
      ? `<p>${label} @${escape(r.credit)}</p>` : `<p>${label} a community recipe</p>`;
  }
  function hero(r,sub,only=false) {
    return `<div class="recipe-hero banner purple"><div>${tag(sub)}<h3>${escape(r.title||'Untitled blend')}</h3>${only?'<b>Your only match</b>':''}</div>${Stickers.draw(r)}</div>`;
  }
  const quantity = (s,l) => `<span class="amount">${measure(l,s.units)}</span>`;
  function list(s,r) {
    return `<ul class="recipe-list">${r.lines.map(l=>`<li>${tile(l.id)}<span>${food[l.id].name}${l.place!=='blended'?`<small>${l.place}</small>`:''}</span>${quantity(s,l)}</li>`).join('')}</ul>`;
  }
  function recipeBody(s,r,publicView=false,only=false) {
    if (recalled(s,r)) return `${banner('rose','Ingredient withdrawn.',escape(r.title))}${notice('Do not prepare or share this recipe. A catalog safety notice affects an ingredient.','bad')}`;
    const conflict=conflicts(s,r);
    return `${hero(r,publicView?styles[r.kind]:`${sourceName(r)} · ${r.level || levelFor(r)}`,only)}
      <div class="row numbers"><b>${r.servings} serving${r.servings===1?'':'s'} · ${r.minutes} min</b>${publicView?'':link('go:units',s.units==='us'?'US units':'Metric')}</div>
      ${credit(s,r)}${conflict.length?notice(`Your preferences exclude ${conflict.join(', ')}.`,'warn'):''}
      ${disclosure(r)}<h4>Ingredients</h4>${list(s,r)}<h4>Method</h4><p class="instructions">${escape(r.steps)}</p>`;
  }
  function recipeCard(r,action,meta) {
    return button(action,`<div class="card-head mini"><div>${meta?`<small>${meta}</small>`:''}<h4>${escape(r.title||'Untitled blend')}</h4>${styles[r.kind]} · ${r.minutes} min</div>${Stickers.draw(r,true)}</div>`,'card-button');
  }
  function result(s,p) {
    const r=p.r;
    const edited=p.id==='edited', detail=p.id==='detail', old=p.id==='previous';
    const heading=detail?'Saved recipe':edited?'Your version':old?'Previous shake':'Recipe';
    const bad=conflicts(s,r).length>0;
    if (recalled(s,r)) return page(heading,recipeBody(s,r),button('back','Back to safety'));
    const tools=actions(`${detail?'':button('save','Save')}${edited&&r.editor==='author'?button('back','Edit recipe'):button('customize','Customize')}`);
    const local=detail && s.mode==='local';
    const next=edited||old?tools:local?primary('customize','Customize'):detail?primary('preview','Preview post',bad):p.only?primary('new-shake','Change choices'):primary('shake',`${icon('shake')} Shake again`);
    return page(heading,`${recipeBody(s,r,false,p.only)}
      ${s.recent.length&&!detail&&!old?go('history','Recover a previous shake'):''}
      ${local?notice('Local only · This recipe stays on your device.'):''}
      ${detail?link('go:remove','Remove from Saved'):''}${bad?preferenceRow(s):''}`,
      next,edited||old||local?'':tools);
  }
  function customize(s,r) {
    const accent=r.lines.find(l=>food[l.id].role==='accent');
    const possible=Model.accents(r).filter(id=>id!==accent?.id);
    const choices=possible.filter(id=>Model.eligible(s,r,id));
    const swapRows=r.lines.filter(l=>Model.swaps(s,r,l.id).length);
    const issue=issues(s,r);
    return page('Customize',`${hero(r,sourceName(r))}${wildness(r.level,true)}
      ${r.source==='pantry'?`${notice('Only items you own. Wild changes the score limit, not the pantry.')}${button('go:open','Switch to Open')}`:''}
      <h4>${accent?'Replace accent':'Add one accent'}</h4>
      ${choices.map(id=>button(`accent:${id}`,`${tile(id)}<span class="grow"><b>${food[id].name}</b><small>${measure({...Blends.line(id),qty:food[id].qty*r.servings},s.units)}${food[id].allergens.length?' · Contains '+food[id].allergens.join(', '):''}</small></span>${score(id)}`,'go')).join('') ||
        `<p>${possible.length?'No accent fits the current source, preferences and wildness.':'No bold accent pairs with this example.'}</p>`}
      ${accent?button('remove-accent','Remove '+food[accent.id].name):''}${preferenceRow(s)}
      <h4>Swap ingredients</h4>${swapRows.map(l=>go('swap:'+l.id,food[l.id].name)).join('')||'<p>No compatible swap in this selection.</p>'}
      ${issue?notice(issue,'warn'):''}${link('drafts','Keep as draft')}`,primary('finish-custom','Review my version',!!issue));
  }
  function saved(s) {
    const filters=['Recipes','Drafts','Recent'];
    if(s.mode!=='local')filters.push('My posts');
    const records={'Recipes':s.saved,'Drafts':s.drafts,'Recent':s.recent,'My posts':Model.mine(s)}[s.shelf];
    const empty={'Recipes':'Save a shake to make it again.','Drafts':'Edits you leave unfinished will be here.','Recent':'Shake again to keep a previous result here.','My posts':'Submitted recipes and review updates appear here.'};
    const cards=records.map((item,i)=>{
      const r=item.r || item;
      const meta=item.status || (recalled(s,r)?'Withdrawn ingredient':conflicts(s,r).length?'Check preferences':s.shelf==='Drafts'?'Private draft':'On this device');
      return recipeCard(r,'shelf-item:'+i,meta);
    }).join('');
    return page('Saved',`${banner('ice','Yours to keep.','Private until you choose to share.')}
      <div class="chips">${filters.map(t=>option('shelf:'+t,t,t===s.shelf)).join('')}</div>
      ${s.shelf==='My posts'&&!s.me?`${notice('Sign in to manage your public posts.')}${button('sign-in','Sign in to view posts')}`:
        cards||notice(empty[s.shelf])}${s.shelf==='Recent'?button('new-shake','Go to Shake'):''}`,primary('new','New recipe'));
  }
  function author(s,r) {
    const issue=issues(s,r);
    return page(r.credit?'Remix':'Recipe editor',`${credit(s,r)}${field('title','Recipe name',r.title)}
      ${selectField('kind','Drink style',{smoothie:styles.smoothie,protein:styles.protein,frozen:styles.frozen},r.kind)}
      <div class="actions">${selectField('servings','Servings',{1:1,2:2,3:3,4:4},r.servings)}${selectField('minutes','Minutes',Object.fromEntries([2,3,4,5,6,8,10,15].map(n=>[n,n])),r.minutes)}</div>
      ${r.lines.length?`<div class="card-head mini"><div><b>Ingredients</b><p>Tap to adjust.</p></div>${Stickers.draw(r,true)}</div>`:''}
      ${r.lines.map(l=>go(`amount:${l.id}`,`${food[l.id].name} · ${measure(l,s.units)}<small>${l.place}</small>`)).join('')}
      ${button('go:choose','Add ingredient')}
      <label>Preparation<textarea rows="3" data-field="steps" maxlength="400" placeholder="Describe each step…">${escape(r.steps)}</textarea></label>
      ${disclosure(r)}<p data-draft-warning class="note warn" ${issue?'':'hidden'}>${escape(issue)}</p>${link('drafts','Keep as draft')}${link('discard','Discard draft')}`,
      primary('review-draft','Review recipe'));
  }
  function library(s,p) {
    const {r}=p;
    switch(p.id) {
      case 'recipe': case 'edited': case 'previous': case 'detail': return result(s,p);
      case 'custom': return customize(s,r);
      case 'open': return page('Switch source',`${banner('yellow','Go beyond your pantry?')}<p>Open can add ingredients you don’t own. Your pantry list and exclusions won’t change.</p>${preferenceRow(s)}${button('back','Stay in My Pantry')}`,primary('allow-open','Use Open for this draft'));
      case 'swap': return page('Substitute',`${banner('ice','Swap '+food[p.item].name.toLowerCase()+'.','Choose a compatible replacement.')}${Model.swaps(s,r,p.item).map(id=>go(`replace:${id}`,`${food[id].name} · ${measure({...Blends.line(id),qty:food[id].qty*r.servings},s.units)}`)).join('') || notice('No replacement fits your current choices.')}`);
      case 'change': return page('Preview change',`${notice(`Original: ${escape(r.title)}. Your original stays unchanged.`)}${recipeBody(s,p.next)}${issues(s,p.next)?notice(issues(s,p.next),'bad'):''}`,primary('apply','Apply change',!!issues(s,p.next)));
      case 'saved': return saved(s);
      case 'author': return author(s,r);
      case 'choose': {
        const available=Object.keys(food).filter(id=>Model.eligible(s,r,id)&&!r.lines.some(l=>l.id===id)&&!(food[id].role==='accent'&&r.lines.some(l=>food[l.id].role==='accent')));
        return page('Add ingredient',`<p>Pick a food, then set the amount and placement.</p>${available.map(id=>button(`amount:${id}`,`${tile(id)}<span class="grow">${food[id].name}</span>${score(id)}`,'go')).join('') || notice('No more eligible ingredients.')}${preferenceRow(s)}`);
      }
      case 'amount': {
        const f=food[p.item];
        const max=f.role==='accent'?1:2;
        const l={id:p.item,unit:f.unit,qty:Number((p.portion*f.qty*r.servings).toFixed(4))};
        const placements=f.role==='topping'?{topping:'Topping'}:{blended:'Blended',...(['berry','strawberry','mango'].includes(p.item)?{swirl:'Swirl',topping:'Topping'}:{})};
        return page('Measure',`<div class="center-art">${tile(p.item)}</div><h3>${f.name}</h3><p>${f.tip}</p>
          <div class="panel"><b class="numbers">${measure(l,s.units)} total</b><span>For ${r.servings} serving${r.servings===1?'':'s'}</span></div>
          ${selectField('portion','Portion',Object.fromEntries([.5,1,1.5,2].filter(v=>v<=max).map(v=>[v,`${v} × standard`])),p.portion)}
          ${selectField('place','Placement',placements,p.place)}${p.exists?button('remove-line','Remove ingredient','btn danger'):''}`,primary('commit-line','Use this amount'));
      }
      case 'resume': return page('Resume draft',`${banner('ice',escape(r.title||'Untitled blend'),'Your last edits are here.')}${r.lines.length?list(s,r):''}${button('discard','Discard draft','btn danger')}`,primary('resume','Continue editing'));
      case 'discard': return page('Discard draft',`${banner('rose','Discard these edits?')}<p>The original recipe won’t change.</p>${button('confirm-discard','Discard draft','btn danger')}`,button('back','Keep editing'));
      case 'remove': return page('Remove recipe',`${banner('rose','Remove this save?')}<p>This does not withdraw a published post.</p>${button('confirm-remove','Remove from Saved','btn danger')}`,button('back','Cancel'));
    }
  }

  const avatar = id => tile(id,'avatar');
  const handle = creator => `@${escape(creator.alias)}`;
  const plural = (n,word) => `${n} ${word}${n===1?'':'s'}`;
  function entry(s,p) {
    switch (p.id) {
      case 'welcome': case 'sign': {
        const first=p.id==='welcome';
        const providers=Object.entries(Model.providers).map(([id,name])=>button('provider:'+id,
          `${icon(id)}<span>${id==='apple'?'Sign in with Apple':'Continue with '+(id==='email'?'email':name)}</span>`,'btn provider '+id)).join('');
        return page(first?'Shake-a-Shake':'Sign in',`
          ${first?`<div class="banner pink hello"><h3>Find your blend.</h3><div class="duo">${Stickers.draw(Blends.menu[1])}${Stickers.draw(Blends.menu[3])}</div></div>
            <p>Sign in to follow creators, like shakes and publish your own.</p>`:
            `${banner('ice','Join the mix.',p.intent||'Manage your posts and creator profile.')}<p>After sign-in you’ll return here. Nothing is posted automatically.</p>`}
          ${providers}
          ${!s.online?notice('Offline. Sign-in needs a connection. You can still make shakes.','warn'):''}
          ${first?`${button('guest','Explore as a guest')}<p>Local only needs no account or network. Catalog updates and new safety notices stay off.</p>`:button('back','Cancel sign-in')}
          <small>Demo only. No credentials, real accounts or emails.</small>`,
          first?primary('local-only',`${icon('lock')} Use local only`):'');
      }
      case 'provider': {
        const name=Model.providers[p.provider], email=p.provider==='email';
        return page(email?'Email sign-in':name+' sign-in',`${banner('ice',email?'A link, not a password.':'Continue with '+name+'?')}
          ${email?'<p>Use a one-time sign-in link sent to your inbox.</p><div class="panel"><b>Demo address</b>shaker@example.com</div>':
          `<p>In the app, ${name} confirms your identity. Your email and real name won’t appear on your profile.</p>`}
          ${notice(email?'Simulation only. No email will be sent.':`Simulation only. No ${name} account access or credentials.`)}
          <p>Device blocks also apply to your account. Your pantry and drafts stay on this phone.</p>
          ${button('cancel-sign','Cancel sign-in')}`,primary(email?'email-link':'authorize',email?'Send demo link':`Continue with ${name}`));
      }
      case 'email-link': return page('Check your email',`${banner('yellow','One tap to return.','shaker@example.com')}
        <p>Open the one-time link on this iPhone to finish signing in. The demo doesn’t send mail.</p>
        ${p.expired?notice('Link expired. Request a new one.','warn'):''}${button('resend','Request another link')}
        ${p.sent?notice('New demo link ready.','good'):''}${button('cancel-sign','Cancel sign-in')}`,primary('authorize','Open demo link',p.expired));
      case 'join': case 'edit-profile': {
        const joining=p.id==='join';
        return page(joining?'Create profile':'Edit profile',`
          <div class="row"><h3>Pick a sticker.</h3>${avatar(p.avatar)}</div>
          <div class="chips">${Model.stickers.map(id=>button('avatar:'+id,avatar(id),'box avatar-choice'+(p.avatar===id?' selected':''),`aria-label="${food[id].name}" ${selected(p.avatar===id)}`)).join('')}</div>
          ${joining?`${field('alias','Public handle',p.alias,20)}<small>3–20 letters, digits or underscores. Your @handle is permanent.</small>`:`<b>${handle(p)}</b>`}
          ${field('name','Display name (optional)',p.name,32)}
          <label>Bio (optional)<textarea data-field="bio" maxlength="120" rows="2" placeholder="My go-to blend is…">${escape(p.bio)}</textarea></label>
          ${check('list-profile','List me in creator search',p.listed)}
          <p>Your sticker, handle, name and bio appear with approved posts. Turning search off won’t hide those posts or their bylines.</p>
          ${joining?button('cancel-sign','Cancel sign-in'):button('back','Discard changes')}`,primary('save-profile',joining?'Create demo profile':'Save profile'));
      }
      case 'local-confirm': return page('Local only',`${banner('ice','Stay on this phone.','Shake, Pantry, drafts and saves still work.')}
        <p>This signs you out and stops network access, including the Feed, publishing, messages to support and catalog updates.</p>
        ${notice('Existing profiles and posts stay online. Withdraw a post or delete your account first to remove it.','warn')}
        <p>New safety notices won’t arrive until you reconnect.</p>${button('back','Keep community on')}`,primary('local-only','Use local only'));
      case 'enable': return page('Community access',`${banner('rose','Back to the Feed?')}
        <p>Allow connections for discovery and catalog updates. You’ll return as a guest, not signed in.</p>
        <p>Nothing from your pantry, drafts, saved recipes or history is uploaded.</p>
        ${button('back','Stay local only')}`,primary('enable-community','Enable community'));
    }
  }
  function creatorLink(c) {
    return button('creator:'+c.alias,`${avatar(c.avatar)}<span>${handle(c)}</span>`,'byline');
  }
  function socialActions(s,post) {
    const liked=s.me?.hearts.includes(post.id), saved=s.saved.some(r=>r.savedPost===post.id);
    return `<div class="chips reactions">
      ${button('heart:'+post.id,`${icon('heart')}${Model.likes(s,post)}`,'chip'+(liked?' selected':''),`${selected(!!liked)} aria-label="${liked?'Unlike':'Like'} ${escape(post.r.title)} · ${Model.likes(s,post)} likes"`)}
      ${button('collect:'+post.id,`${icon('save')}${saved?'Saved':'Save'}`,'chip'+(saved?' selected':''),selected(saved))}
      ${button('share:'+post.id,`${icon('share')}Share`,'chip')}</div>`;
  }
  function postCard(s,post,onProfile=false) {
    const {id,r,alias}=post, known=allergens(r);
    return `<div class="panel post">
      <div class="row">${onProfile?tag(levelFor(r)):creatorLink(Model.maker(s,alias))}${button('menu:'+id,'•••','box',`aria-label="Options for ${escape(r.title)}"`)}</div>
      ${recipeCard(r,'post:'+id,onProfile?'':levelFor(r))}
      ${known.length?`<b>Contains ${known.join(', ').toLowerCase()}</b>`:''}
      ${conflicts(s,r).length?notice('Conflicts with preferences.','warn'):''}${credit(s,r)}
      ${socialActions(s,post)}</div>`;
  }
  function feedResults(s) {
    if (s.feedMode==='Following') {
      if (!s.me) return `${notice('Sign in to see new shakes from creators you follow.')}${button('sign-in','Sign in to follow')}`;
      if (!s.me.following.length) return `${notice('Follow a creator to see their shakes here.')}${button('browse-makers','Find creators')}`;
    }
    const items=Model.discover(s);
    if (!items.length) return `${notice('Nothing matches your search, drink style or blocks.')}${button('clear-search','Clear filters')}${go('go:blocked','Manage blocked creators')}`;
    if (s.feedMode==='Creators') return items.map(c=>button('creator:'+c.alias,`
      <div class="row">${avatar(c.avatar)}<div class="grow"><h4>${escape(c.name)||handle(c)}</h4><small>${handle(c)} · ${plural(Model.followers(s,c),'follower')}</small></div></div>
      ${escape(c.bio)}`,'card-button maker')).join('');
    return items.map(post=>postCard(s,post)).join('');
  }
  function feed(s) {
    if (s.mode==='local') return page('Feed',`${banner('ice','Local only is on.','Your phone stays disconnected from the community.')}
      <p>Explore your own blends in Saved. You can use Shake and Pantry without an account or connection.</p>
      ${button('saved-root','View my saved recipes')}${go('go:enable','Community options')}`,primary('new-shake','Make a shake'));
    if (!s.online) return page('Feed',`${banner('ice','You’re offline.','New posts need a connection. Your local recipes still work.')}${button('new-shake','Make a shake')}`,primary('reconnect','Simulate reconnect'));
    if (s.load==='error') return page('Feed',`${banner('rose','Couldn’t load the Feed.')}<p>Recipes on your device are unaffected.</p>`,primary('retry-feed','Try again'));
    if (s.load==='loading') return page('Feed',`${banner('ice','Finding fresh blends…')}<p role="status">Loading approved recipes.</p>`,button('retry-feed','Finish demo load'));
    return page('Feed',`<div class="banner rose social-hero"><h3>Fresh blends.</h3>${Stickers.draw(Blends.menu[3],true)}</div>
      ${segment('feed-mode',{Explore:'Explore',Following:'Following',Creators:'Creators'},s.feedMode)}
      <label class="find"><span class="sr">Search ${s.feedMode==='Creators'?'creators':'recipes, ingredients or creators'}</span>${icon('search')}<input type="search" data-field="find" autocomplete="off" placeholder="${s.feedMode==='Creators'?'Name or @handle':'Mango, cocoa or @fruitloop'}" value="${escape(s.find)}"></label>
      <div class="row"><b>${s.feedMode==='Creators'?'Creators':'Recipes'}</b>${button('go:feed-filter',styles[s.feedKind]+' ▾','chip')}</div>
      <div class="results" data-feed-results>${feedResults(s)}</div>`);
  }
  function creator(s,p) {
    const own=p.alias===s.me?.alias;
    const c=own?s.me:Model.maker(s,p.alias);
    const posts=Model.publicPosts(s).filter(post=>post.alias===p.alias);
    if (!own && (!s.online||!c||!posts.length)) return page('Creator',notice(s.online?'This creator is no longer available.':'Reconnect to view this creator.'),button('back','Go back'));
    const follows=s.me?.following.includes(c.alias);
    const stats=`${plural(posts.length,'recipe')} · ${plural(Model.followers(s,c),'follower')}`;
    return page(own?'My profile':'Creator',`<div class="banner ${own?'blue':'pink'} profile-card">
      <div class="row">${avatar(c.avatar)}<div class="grow"><h3>${escape(c.name)||handle(c)}</h3>${c.name?`<b>${handle(c)}</b>`:''}</div></div>
      ${c.bio?`<p>${escape(c.bio)}</p>`:''}${s.online?`<p class="numbers">${stats}</p>`:''}</div>
      ${own?`${actions(button('edit-profile','Edit profile')+button('posts','My posts'))}
        ${go('following',`Following · ${c.following.length}`)}${go('go:liked','Liked shakes')}${go('go:account','Account & privacy')}`:
        `${actions(button('follow:'+c.alias,follows?'✓ Following':'Follow',follows?'btn selected':'btn primary',selected(!!follows))+button('creator-options:'+c.alias,'Options'))}`}
      <h4>Published shakes</h4>
      ${s.hiddenCreators.includes(c.alias)?notice('Your profile and posts have been hidden by moderation. Contact support from Settings.','warn'):
        posts.map(post=>postCard(s,post,true)).join('')||notice(s.online?'No published shakes yet. Preview a post from Saved to get started.':'Offline. Reconnect to load posts.')}`);
  }
  function publishing(s,p) {
    const {r,post}=p;
    switch(p.id) {
      case 'feed': return feed(s);
      case 'feed-filter': return page('Filter by style',Object.entries(styles).map(([k,v])=>check(`feed-kind:${k}`,v,k===s.feedKind)).join(''));
      case 'profile': case 'creator': return creator(s,p);
      case 'liked': return page('Liked shakes',!s.online?notice('Reconnect to view likes.'):
        Model.publicPosts(s).filter(post=>s.me.hearts.includes(post.id)).map(post=>postCard(s,post)).join('') || notice('Like a shake in the Feed to find it here.'));
      case 'public': case 'menu': case 'report': case 'block': case 'share': case 'creator-options': {
        const creator=p.creator;
        if (!Model.publicPosts(s).some(a=>creator?a.alias===creator:a.id===post.id)) {
          const item=creator?'creator':'post';
          return page('Feed',notice(!s.online?`Offline. Reconnect to see this ${item}.`:`This ${item} is no longer available.`),button('feed-root','Return to Feed'));
        }
        if (p.id==='creator-options') return page('Creator options',`${banner('ice','@'+escape(creator))}${go('go:report','Report profile')}${go('go:block','Block creator')}`);
        if (p.id==='share') return page('Share recipe',`${banner('yellow','Pass it on.','Only the public recipe and credit are copied.')}
          <label>Recipe text<textarea readonly rows="9" data-copy>${escape(Model.sharedText(s,post))}</textarea></label>
          <p role="status" data-copy-status>Copy the text, then paste it into your favorite app. Nothing is sent automatically.</p>`,primary('copy-recipe',`${icon('share')} Copy recipe`));
        if (p.id==='public') return page('Community recipe',`<div class="row">${creatorLink(Model.maker(s,post.alias))}${button('menu:'+post.id,'•••','box','aria-label="Post options"')}</div>${socialActions(s,post)}${recipeBody(s,post.r,true)}<p>Remixes are private copies. If you publish, the original creator gets credit.</p>${conflicts(s,post.r).length?preferenceRow(s):''}`,primary('remix','Remix privately',conflicts(s,post.r).length>0));
        if (p.id==='menu') return page('Post options',`${banner('ice',escape(post.r.title),'@'+escape(post.alias))}${go('share:'+post.id,'Share recipe')}${post.alias!==s.me?.alias?go('go:report','Report recipe')+go('go:block','Block creator'):go('manage','Manage my post')}`);
        if (p.id==='block') return page('Block creator',`${banner('rose','Block @'+escape(creator||post.alias)+'?')}<p>Hide this creator and their posts. Blocking also removes your follow and likes. Unblock in Settings.</p>${button('do-block','Block creator','btn danger')}`,button('back','Cancel'));
        const reasons=creator?['Impersonation','Abusive profile','Spam']:['Ingredient safety','Copied recipe','Abusive content','Spam'];
        return page(creator?'Report profile':'Report recipe',`${banner('ice','What’s wrong?',escape(creator?'@'+creator:post.r.title))}${reasons.map(a=>check(`reason:${a}`,a,p.reason===a)).join('')}<p>Only the ${creator?'profile':'post'} and reason go to review. Choose a reason to continue.</p>`,primary('send-report','Send report',!p.reason));
      }
      case 'reported': return page('Report received',`${banner('ice','Thank you.')}${notice('Your report is in the demo moderation queue.','good')}${go('go:block','Also block creator')}`,primary('feed-root','Back to Feed'));
      case 'publish': {
        const error=s.hiddenCreators.includes(s.me?.alias)?'This profile cannot publish. Contact support from Settings.':issues(s,r);
        return page('Publish',`${tag('Private draft')}<h3>Preview your post</h3>${s.me?creatorLink(s.me):'<p>Confirm your public name after sign-in.</p>'}${recipeBody(s,r,true)}${notice('Only this post and your creator profile go public after approval. Your pantry, preferences and history stay private.')}${error?notice(error,'bad'):''}${!s.online?notice('Offline. Nothing has been sent.','warn'):''}`,
          s.online?primary('submit',s.me?'Submit for review':'Sign in to publish',!!error):button('reconnect','Reconnect to preview'));
      }
      case 'duplicate': return page('Already shared',`${banner('ice','Same recipe.','A new title alone isn’t a new drink. Change ingredients or proportions for a remix.')}${button('back','Keep private')}`,post&&Model.publicPosts(s).some(a=>a.id===post.id)?button('existing','View existing post'):'');
      case 'send-error': return page('Submission issue',`${banner('rose','Still private.')}${notice('The connection dropped before submission. Your saved recipe is intact.','bad')}${button('saved-root','Return to Saved')}`,primary('retry-submit','Retry submission'));
      case 'review': {
        const active=post.status!=='Withdrawn';
        const caption={'Under review':'Waiting for a reviewer. No new version is public yet.','Needs edits':post.reason||'Please clarify the preparation steps before submitting again.',Published:'Your post is visible in the Feed.',Withdrawn:'This post and pending edits are no longer public.'};
        return page('My post',`${banner(active?'ice':'rose',post.status,escape(caption[post.status]))}${recipeCard(post.r,'own-preview','@'+escape(post.alias))}
          ${post.live && post.status!=='Published'?notice('The last approved version is still public.'):''}
          ${post.status==='Published'?button('see-post','View in Feed')+(s.online?button('share:'+post.id,'Share recipe'):''):''}${['Needs edits','Published'].includes(post.status)?button('revise','Edit recipe'):''}
          ${active?button('go:withdraw','Withdraw post','btn danger'):''}${!s.online?notice('Offline. Showing the last known status.'):''}`,primary('posts','My posts'));
      }
      case 'own-preview': return page('Post details',recipeBody(s,post.r,true),button('back','Back to status'));
      case 'withdraw': return page('Withdraw',`${banner('rose','Take it down?','Both public and pending versions will be withdrawn.')}
        <p>Your private recipe stays. Others may keep their own saved copies.</p>${button('confirm-withdraw','Confirm withdrawal','btn danger')}`,button('back','Cancel'));
    }
  }
  function settings(s,p) {
    switch(p.id) {
      case 'settings': return page('Settings',`${banner('ice','Your mix.',s.me?handle(s.me):s.mode==='local'?'Local only':'Guest')}
        ${s.me?go('me','My profile'):''}${go('go:account','Account & privacy')}${preferenceRow(s)}${go('go:units','Measurements · '+(s.units==='us'?'US':'Metric'))}${go('go:access','Sound, motion & accessibility')}
        ${s.mode==='local'?'':go('go:blocked',`Blocked creators · ${Model.blocks(s).length}`)}${go('go:help','Help & contact')}`);
      case 'units': return page('Measurements',`${banner('ice','Measure your way.','Switching units won’t change the recipe.')}${check('units:us','US kitchen measures',s.units==='us')}${check('units:metric','Metric · g and ml',s.units==='metric')}${notice(`White miso · ${measure(Blends.line('miso'),s.units)}`)}<p>Household equivalents are approximate. Use the measured weight when in doubt.</p>`,primary('back','Done'));
      case 'access': return page('Accessibility',`${check('toggle:sounds','Sound effects',s.sounds)}${check('toggle:haptics','Haptics',s.haptics)}<p>Sounds start off and are separate from haptics. Reduce Motion keeps the reveal to one soft pop when sounds are on.</p>
        ${check('toggle:gestures','Shake gesture',s.gestures)}${check('toggle:reduced','Reduce Motion',s.reduced)}<p>Tap always works. System Reduce Motion takes precedence. Large text follows your iPhone settings.</p>${notice('In this preview, try 200% app text on the board. Gestures and haptics require a physical iPhone.')}`,primary('back','Done'));
      case 'blocked': return page('Blocked creators',Model.blocks(s).map(alias=>button('unblock:'+alias,'Unblock @'+escape(alias))).join('') || notice('No blocked creators. Use a post’s options to block someone.'));
      case 'help': return page('Help & contact',`${banner('ice','Need a hand?')}${s.mode==='local'?'<p>Local only is on. Catalog updates, support messages and ingredient requests are off. To change this, open Account & privacy.</p>':`<p>Use a post’s options to report a recipe or block its creator. For a missing ingredient, use Request in Pantry.</p>${go('go:contact','Contact the team')}<p>This prototype has no live support team.</p>`}${notice('Check labels and cross-contact. Avoid recipes with uncertain ingredients.','warn')}`);
      case 'contact': return page('Contact',`${selectField('topic','Topic',{recipe:'Recipe safety',account:'Account',other:'Other help'},p.topic||'other')}<label>Message<textarea rows="4" maxlength="320" data-field="message">${escape(p.message||'')}</textarea></label><p>Use sample text only. No personal details. Nothing leaves the demo.</p>`,primary('contact','Send demo message'));
      case 'contact-sent': return page('Contact',notice('Message received in the local demo.','good'),button('back','Done'));
      case 'account': {
        const local=s.mode==='local';
        return page('Account & privacy',`${banner('ice',s.me?handle(s.me):local?'Local only':'Guest',s.me?'Signed in with '+Model.providers[s.me.provider]:local?'No account connection or app network access.':'Browse and save without an account.')}
          ${s.me?`${button('me','My profile')}${button('posts','My posts')}${button('logout','Sign out')}`:local?'':button('sign-in','Sign in')}
          <h4>Privacy</h4><p>Pantry, preferences, drafts and saved recipes stay on this phone.</p>
          ${local?`${notice('The catalog can’t receive new safety notices while disconnected.','warn')}${go('go:enable','Community options')}`:go('go:local-confirm','Use local only')}
          ${go('go:clear','Clear local data')}${s.me?go('go:delete','Delete account'):''}
          <small>Clearing this phone doesn’t remove public posts. Device backups depend on iPhone settings.</small>`);
      }
      case 'delete': return page('Delete account',`${banner('rose','Delete your account?','This removes your public and pending recipes and your creator profile.')}
        <p>Device-only recipes remain. This action cannot be undone.</p>${button('confirm-delete','Delete demo account','btn danger')}`,button('back','Cancel'));
      case 'deleted': return page('Account deleted',`${notice('The demo account and its posts have been removed. Private recipes remain on this device.','good')}`,primary('saved-root','View Saved'));
      case 'clear': return page('Local data',`${banner('rose','Clear this device?')}<p>Remove your pantry, restrictions, draft edits, saves, device blocks and recent shakes. Public posts and your account are separate.</p>${button('confirm-clear','Clear local data','btn danger')}`,button('back','Cancel'));
    }
  }
  function render(s) {
    const p=Model.route(s);
    const {title,body,footer,tools}=entry(s,p)||firstSteps(s,p)||library(s,p)||publishing(s,p)||settings(s,p);
    const deep=s.paths[s.tab].length>1, first=s.mode==='welcome';
    const account=s.me?avatar(s.me.avatar):icon(s.mode==='local'?'lock':'person');
    return `<div class="status" aria-hidden="true">9:41<span class="island"></span><svg><use href="#status-icons"/></svg></div>
      <div class="app-bar">${deep?button('back',icon('back'),'box','aria-label="Back"'):first?'':
        button('me',account,'box',`aria-label="${s.me?'My profile':'Account and privacy'}"`)+button('go:settings',icon('adjust'),'box settings','aria-label="Settings"')}
      <h3 class="app-title" tabindex="-1">${title}</h3></div>
      <div class="scroll" tabindex="0" role="region" aria-label="${title} content"><div class="screen">
        ${p.error?`<div role="alert" class="note bad">${escape(p.error)}</div>`:''}${body}
      </div></div>
      ${footer?`<div class="screen-footer">${tools?`<div class="recipe-tools">${tools}</div>`:''}${footer}</div>`:''}
      ${first?'':`<nav class="tabbar" aria-label="App tabs">${Object.entries(tabs).map(([tab,label])=>button('tab:'+tab,icon(tab==='saved'?'save':tab)+label,'',s.tab===tab?'aria-current="page"':'')).join('')}</nav>`}
      <div class="home-indicator" aria-hidden="true"></div>`;
  }
  return {render, escape, mixer, tile, pantryList, feedResults, credit};
})();
