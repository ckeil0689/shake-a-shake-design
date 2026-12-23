// A state in the library starts a separate scenario. Phone navigation always uses its live session.
(() => {
  const $ = selector => document.querySelector(selector);
  const {menu, food} = Blends;
  const {push,root,route,draft} = Model;
  const {escape} = Views;
  const groups = {
    'First launch & privacy': {
      welcome:'Welcome · choose how to start', apple:'Sign in with Apple', google:'Google sign-in', email:'Passwordless email',
      inbox:'One-time link', expired:'Expired link', join:'Set up a profile', taken:'Handle unavailable',
      localConfirm:'Switch to Local only', private:'Local only · Shake', localFeed:'Local only · Feed',
      localAccount:'Local only · account', localSaved:'Local only · saved recipe', enable:'Enable community'
    },
    'Creators & discovery': {
      profile:'My profile', editProfile:'Edit profile & listing', newMember:'Profile without posts',
      creators:'Creator directory', creator:'Creator profile', following:'Following feed', followStart:'No follows yet',
      guestFollow:'Following as a guest', liked:'Liked shakes', feedSearch:'Find by ingredient', noResults:'No search results',
      feedFilter:'Filter by style', shared:'Share a recipe', collected:'Saved from the Feed',
      creatorOptions:'Creator options', reportProfile:'Report profile', hiddenCreator:'Hidden creator'
    },
    'Shake & recovery': {
      home:'First shake', ready:'Pantry · Classic', styles:'Drink style', wildness:'Wildness guide', mixing:'Shake in progress',
      recipe:'Choco Cloud reveal', previous:'Recover a previous shake', only:'Only one match',
      missing:'Missing a liquid', conflict:'No match · exclusions', wrongStyle:'No match · style', blank:'No match · empty pantry',
      capped:'No match · wildness', uncovered:'No match · no approved blend'
    },
    'Pantry & preferences': {
      empty:'Empty pantry', pantry:'Selected ingredients', filtered:'Selected only', categories:'Ingredient categories',
      ingredient:'Ingredient details', search:'Search · no results', request:'Request a missing food', requested:'Request received',
      preferences:'Dietary preferences', exclusions:'Ingredient exclusions', clearPantry:'Clear selection'
    },
    'Edit & illustrate': {
      custom:'Customize a Pantry recipe', wild:'Wild · still in Pantry', open:'Confirm Open', add:'Open · choose accent',
      change:'Miso change preview', edited:'Miso Choco Cloud', swap:'Substitute a liquid', replacement:'Almond milk preview', blockedAccent:'Soy excluded'
    },
    'Private collection': {
      noSaves:'Empty collection', saved:'Saved recipes', detail:'Saved recipe', recent:'Recent shakes', drafts:'Private drafts', resume:'Resume a draft',
      author:'New recipe', choose:'Choose an ingredient', amount:'Measure & place', writing:'Recipe in progress', discard:'Discard draft', remove:'Remove a save',
      changed:'New preference conflict', recalled:'Ingredient withdrawal'
    },
    'Publish & manage': {
      publish:'Private preview', sign:'Sign in to publish', confirmed:'Final public preview', error:'Submission failed', duplicate:'Duplicate recipe',
      pending:'Under review', rejected:'Needs edits', published:'Published', posts:'My posts', withdraw:'Confirm withdrawal', withdrawn:'Withdrawn'
    },
    'Community': {
      feed:'Latest recipes', public:'Community detail', remix:'Credited remix', restricted:'Preference conflict', menu:'Post options',
      report:'Report a recipe', reported:'Report received', block:'Block creator', blocked:'Manage blocks', removed:'Unavailable post',
      offline:'Offline Feed', loading:'Loading Feed', failed:'Feed unavailable', noPosts:'Empty Feed'
    },
    'Device & account': {
      settings:'Settings', access:'Sound, motion & accessibility', units:'US / metric', account:'Account & privacy', guest:'Guest account',
      clear:'Clear local data', delete:'Delete account', deleted:'Deletion complete', help:'Help & support', contact:'Contact the team', sent:'Contact confirmation'
    }
  };
  const labels = Object.assign({}, ...Object.values(groups));
  const comparisons = {
    '01 · Pantry to recipe':['pantry','ready','recipe'],
    '02 · Beyond the pantry':['wild','open','change'],
    '03 · Save and share':['edited','saved','confirmed'],
    '04 · Make a recipe':['writing','choose','amount'],
    '05 · No match':['blank','missing','conflict'],
    '06 · Review decisions':['pending','rejected','published'],
    '07 · Community':['feed','public','remix'],
    '08 · Safety':['preferences','changed','recalled'],
    '09 · Settings':['settings','access','account'],
    '10 · Welcome to the community':['welcome','feed','creator'],
    '11 · Your identity':['join','profile','editProfile'],
    '12 · Find and share':['creators','following','shared'],
    '13 · Local only':['localConfirm','localFeed','localAccount'],
    '14 · Sign-in methods':['apple','google','inbox']
  };
  function example(name) {
    const s=Model.session();
    const trio=['oat','banana','cocoa'];
    const choco={...menu[0],source:'pantry',level:'Classic'};
    const miso={...menu[4],source:'open',level:'Wild'};
    const berry=Model.gallery[0];
    const open=(id,props={})=>push(s,id,props);
    const tab=id=>root(s,id);
    const settings=()=>open('settings');
    const savePreview=()=>{tab('saved');s.saved.push(miso);open('detail',{r:miso});};
    const preset=()=>{s.pantry=trio;s.source='pantry';};
    const chocoPath=()=>{preset();s.last=choco;s.history=[Blends.key(choco)];open('recipe',{r:choco,only:true});};
    const signIn=()=>Model.signIn(s,{...Model.profile('apple'),name:'Mel',bio:'Sweet meets salty. Always extra cold.',listed:true});
    const inGroup=group=>Object.hasOwn(groups[group],name);
    if (inGroup('First launch & privacy')) {
      if (name==='localConfirm') {
        signIn();settings();open('account');open('local-confirm');
      } else if (['private','localFeed','localAccount','localSaved','enable'].includes(name)) {
        s.mode='local';
        if (name==='localAccount') open('account');
        if (name==='localSaved') savePreview();
        if (name==='localFeed'||name==='enable') tab('feed');
        if (name==='enable') open('enable');
      } else {
        s.mode='welcome';s.paths.shake=[{id:'welcome'}];
        const provider=['email','inbox','expired'].includes(name)?'email':name==='google'?'google':'apple';
        if (name!=='welcome') open('provider',{provider});
        if (name==='inbox'||name==='expired') open('email-link',{provider,expired:name==='expired'});
        if (name==='join'||name==='taken') open('join',Model.profile(provider));
        if (name==='taken') Object.assign(route(s),{alias:berry.alias,error:'Use an available handle with 3–20 letters, digits or underscores.'});
      }
    } else if (inGroup('Creators & discovery')) {
      tab('feed');
      if (name!=='guestFollow') {
        signIn();
        s.me.hearts=['berry','mango'];
        if(name!=='followStart'&&name!=='newMember')s.me.following=['fruitloop'];
      }
      if (['profile','editProfile','newMember','liked'].includes(name)) {
        if(name!=='newMember')s.posts=[{id:'mine0',status:'Published',alias:s.me.alias,r:miso,live:miso}];
        open('profile',{alias:s.me.alias});
        if(name==='editProfile')open('edit-profile',s.me);
        if(name==='liked')open('liked');
      }
      if (name==='creators')s.feedMode='Creators';
      if (['creator','creatorOptions','reportProfile','hiddenCreator'].includes(name))open('creator',{alias:'mangomood'});
      if (name==='creatorOptions'||name==='reportProfile')open('creator-options',{creator:'mangomood'});
      if (name==='reportProfile')open('report',{creator:'mangomood'});
      if (name==='hiddenCreator')s.hiddenCreators=['mangomood'];
      if (['following','followStart','guestFollow'].includes(name))s.feedMode='Following';
      if (name==='feedSearch')s.find='lime';
      if (name==='noResults')s.find='dragon fruit';
      if (name==='feedFilter')open('feed-filter');
      if (name==='shared'){open('public',{post:berry});open('share',{post:berry});}
      if (name==='collected') {
        const r=Model.collectionCopy(berry);
        tab('saved');s.saved.push(r);open('detail',{r});
      }
    } else if (inGroup('Shake & recovery')) {
      switch(name) {
        case 'home': break;
        case 'ready': preset();break;
        case 'styles': case 'wildness': open(name);break;
        case 'mixing': preset();open('mixing',{r:choco,still:true});break;
        case 'previous': tab('saved');s.shelf='Recent';s.recent=[choco];open('previous',{r:choco});break;
        case 'recipe': case 'only': chocoPath(); if(name==='only')route(s).scroll=900;break;
        default:
          preset();
          if(name==='missing') s.pantry=['banana','cocoa'];
          if(name==='blank') s.pantry=[];
          if(name==='conflict') s.omit=['oat'];
          if(name==='wrongStyle') s.kind='protein';
          if(name==='capped') s.pantry=['water','mango','ice','lime'];
          if(name==='uncovered') s.pantry=['water','oat'];
          open('no-match');
      }
    } else if (inGroup('Pantry & preferences')) {
      if(name==='preferences'||name==='exclusions') {
        s.avoid=['Soy'];open('preferences');
        if(name==='exclusions'){s.omit=['lime'];open('exclusions');}
      } else {
        tab('pantry');s.pantry=name==='empty'?[]:trio;
        if(name==='filtered')s.group='Selected';
        if(name==='search')s.query='Dragon fruit';
        if(name==='categories')open(name);
        if(name==='ingredient')open(name,{item:'miso'});
        if(name==='request'||name==='requested')open(name,{term:'Dragon fruit'});
        if(name==='requested')s.requests.push('Dragon fruit');
        if(name==='clearPantry')open('clear-pantry');
      }
    } else if (inGroup('Edit & illustrate')) {
      chocoPath();
      const pantry=['custom','wild','open'].includes(name);
      const r=draft(s,{...choco,level:name==='custom'?'Classic':'Wild',source:pantry?'pantry':'open'},'custom');
      open('custom',{r});
      if(name==='open')open('open',{r});
      if(name==='change')open('change',{r,next:Model.changeLine(r,null,'miso')});
      if(name==='edited'){Object.assign(r,miso);open('edited',{r});}
      if(name==='swap')open('swap',{r,item:'oat'});
      if(name==='replacement')open('change',{r,next:Model.changeLine(r,'oat','almond')});
      if(name==='blockedAccent')s.avoid=['Soy'];
    } else if (inGroup('Private collection')) {
      tab('saved');
      if (['detail','changed','recalled','remove'].includes(name)) {
        savePreview();
        if(name==='changed')s.avoid=['Soy'];
        if(name==='recalled')s.recalled=['miso'];
        if(name==='remove')open('remove',{r:miso});
      } else if (name==='saved') s.saved=[miso,menu[3],menu[2]];
      else if(name==='recent'){s.shelf='Recent';s.recent=[choco,menu[5]];}
      else if(name!=='noSaves') {
        const r=draft(s,{...menu[5],source:'open',level:'Wild',title:'Strawberry daydream'},'author');
        if(name==='author') Object.assign(r,{title:'',steps:'',lines:[]});
        if(['drafts','resume'].includes(name)) {s.shelf='Drafts';if(name==='resume')open('resume',{r});}
        else {
          open('author',{r});
          if(name==='choose'||name==='amount')open('choose',{r});
          if(name==='amount')open('amount',{r,item:'berry',place:'swirl',portion:1,exists:false});
          if(name==='discard')open('discard',{r});
        }
      }
    } else if (inGroup('Publish & manage')) {
      savePreview();if(!['publish','sign'].includes(name))signIn();
      if(['publish','sign','confirmed','error','duplicate'].includes(name)) {
        open('publish',{r:miso});
        if(name==='sign')open('sign',{intent:'Sign in to publish this recipe.'});
        if(name==='error')open('send-error',{r:miso});
        if(name==='duplicate'){
          const duplicate={...berry.r,title:'My Berry Oat Blast',credit:berry.alias,sourcePost:berry.id,origin:Model.fingerprint(berry.r),source:'open',level:'Classic'};
          s.saved=[duplicate];s.paths.saved[1].r=duplicate;route(s).r=duplicate;
          open('duplicate',{post:berry});
        }
      } else {
        tab('saved');s.shelf='My posts';
        const status={pending:'Under review',rejected:'Needs edits',withdrawn:'Withdrawn'}[name]||'Published';
        const post={status,id:'mine0',r:miso,alias:s.me.alias,live:status==='Published'?miso:null};
        s.posts=[post];
        if(name!=='posts')open('review',{post});
        if(name==='withdraw')open('withdraw',{post});
      }
    } else if (inGroup('Community')) {
      tab('feed');
      if(name==='offline')s.online=false;
      if(name==='loading'||name==='failed')s.load=name==='failed'?'error':'loading';
      if(name==='noPosts')s.blocked=[...new Set(Model.gallery.map(post=>post.alias))];
      if(name==='blocked'){s.blocked=['fruitloop'];settings();open('blocked');}
      if(name==='restricted'){s.avoid=['Milk'];open('public',{post:Model.gallery[2]});}
      if(name==='removed'){s.removed.push(berry.id);open('public',{post:berry});}
      if(name==='reported')s.reports.push({id:berry.id,title:berry.r.title,reason:'Copied recipe'});
      if(name==='public'||name==='remix')open('public',{post:berry});
      if(name==='remix') {
        tab('saved');s.shelf='Drafts';
        const r=draft(s,{...berry.r,title:'My Berry Oat Blast',credit:berry.alias,sourcePost:berry.id,origin:Model.fingerprint(berry.r),source:'open',level:'Wild'},'author');
        open('author',{r});
      }
      if(['menu','report','block'].includes(name))open('menu',{post:berry});
      if(['report','reported','block'].includes(name))open(name,{post:berry});
    } else {
      if(!['guest','deleted'].includes(name))signIn();
      settings();
      if(['account','delete','guest','clear'].includes(name))open('account');
      if(['contact','sent'].includes(name))open('help');
      if(!['settings','account','guest'].includes(name))open(name==='sent'?'contact-sent':name);
    }
    return s;
  }
  const notes={
    welcome:'Try Apple, Google or a passwordless link. Guest browsing and Local only are separate choices. No real sign-in occurs.',
    provider:'Choose Continue to simulate provider approval, or cancel to return without creating a profile.',
    join:'Choose a sticker and handle. The creator directory is opt-in. Use sample text only.',
    profile:'Edit your public details here. Your likes and following list are private; visitors see published shakes, not drafts.',
    'edit-profile':'Profile changes update your public byline. Turning listing off removes you from creator search, not from already published recipes.',
    creator:'Follow this creator, or open a shake to save, share or remix it.',
    share:'Copy the displayed recipe text to the clipboard. No app sends a message or uploads anything.',
    shake:'Shake it uses the visible settings. The tap runs the complete reveal in this preview.',
    pantry:'Tap anywhere on an ingredient row to toggle it. The info button opens portion and preparation details.',
    recipe:'The sticker and ingredient list come from the same measured recipe. Try Customize or save this version.',
    custom:'Wild unlocks new scores, not new ingredients. Change the source separately.',
    publish:'Only the fields in this preview are public. Sign-in returns here for confirmation.',
    author:'Editing keeps a private draft. Change ingredient amounts or placement, then review the result.',
    feed:'Search recipes or creators. Tap a byline to follow a maker, or save and share right from the card.',
    saved:'Try a new recipe or switch between saved drinks, private drafts, previous shakes and posts.',
    settings:'Device data and public account actions are separate. All actions here are local demonstrations.'
  };
  let active;
  function queues(s) {
    if (s.mode!=='community') return `<div class="board-card stack"><h3>Community off</h3><p>${s.mode==='local'?'Local only is on.':'Choose an entry path first.'} No staff data is loaded for this session.</p></div>`;
    const decision=(action,id,copy)=>`<button class="btn" data-review="${action}" data-id="${id}" ${s.online?'':'disabled'}>${copy}</button>`;
    const pending=s.posts.filter(p=>p.status==='Under review');
    const review=pending.map(({id,r,alias})=>`<div class="panel"><h4>${escape(r.title)}</h4><p>@${escape(alias)} · ${r.servings} serving${r.servings===1?'':'s'} · ${r.minutes} min</p>${Views.credit(s,r)}
      <p>${r.lines.map(l=>`${food[l.id].name} · ${Blends.measure(l,'metric')} (${l.place})`).join('; ')}</p><p>${escape(r.steps)}</p>
      <p>Known allergens: ${Blends.allergens(r).join(', ')||'none listed'}</p>
      ${decision('approve',id,'Approve revision')}${decision('reject',id,'Request clearer steps')}</div>`).join('');
    const reports=s.reports.map((report,i)=>`<div class="panel"><b>${escape(report.title)}</b><p>${escape(report.reason)}</p>
      ${report.status?`<p>${report.status}</p>`:`${decision('hide',i,report.creator?'Hide creator':'Remove post')}${decision('dismiss',i,'Close report')}`}</div>`).join('');
    return `<article class="board-card stack"><h3>Post review</h3>${review||'<p>No pending posts.</p><button class="btn" data-scene="pending">Load pending example</button>'}</article>
      <article class="board-card stack"><h3>Reports</h3>${reports||'<p>No reports. Review safety concerns first.</p><button class="btn" data-scene="reported">Load a report</button>'}</article>
      <article class="board-card stack"><h3>Catalog</h3><p>Unverified requests: ${s.requests.length?s.requests.map(escape).join(', '):'none'}. Requests never enter the recipe pool automatically.</p>
        <p>Test an ingredient withdrawal with Miso Choco Cloud. This example does not describe a real recall.</p>
        ${s.recalled.length?'<p class="note warn">Demo revision withdrawn. Matching public posts are hidden and saved copies show a warning.</p>':decision('recall','miso','Withdraw demo miso revision')}
        <a href="#screens">Inspect the phone ↑</a></article>`;
  }
  // At accessibility sizes only the main action stays pinned. Move, don't duplicate,
  // the other controls so keyboard order and the actual scroll boundary stay aligned.
  const largeText=$('#large-text'), soundEffects=$('#sound-effects');
  function layoutActions(phone) {
    const tools=phone.querySelector('.recipe-tools');
    if (!tools) return;
    if (largeText.checked) phone.querySelector('.screen').append(tools);
    else if (!tools.closest('.screen-footer')) phone.querySelector('.screen-footer').prepend(tools);
  }
  largeText.addEventListener('change',()=>document.querySelectorAll('.phone').forEach(layoutActions));
  function inspector(s,p) {
    active=s;
    if (largeText.checked) layoutActions($('#device'));
    $('#queues').innerHTML=queues(s);
    $('#offline').checked=!s.online;
    soundEffects.checked=s.sounds;
    const pending=p.id==='review'&&p.post.status==='Under review';
    const status=p.id==='publish'&&s.me&&s.online;
    const label=s.mode==='welcome'?'First launch':s.mode==='local'?'Local only':s.me?'@'+escape(s.me.alias):'Guest';
    const localHint=s.mode==='local'?'Community access stays off, even when online. Tap the lock to review privacy settings.':null;
    $('#context').innerHTML=`<span class="eyebrow">${label} · ${escape($('#device .app-title').textContent)}</span>
      <p>${pending?'Simulate a reviewer’s decision. No recipe leaves this board.':localHint||notes[p.id]||'Use the back arrow or switch tabs. Choose a screen above to start another example.'}</p>
      ${pending&&s.online?'<button class="btn" data-review="approve">Approve demo post</button><button class="btn" data-review="reject">Request edits</button>':''}
      ${status?`<label class="check"><input type="checkbox" id="fail-next" ${s.failNext?'checked':''}> Fail next submission</label>`:''}
      <p class="caption">${s.demo?'Isolated example':s.online?'Demo online':'Demo offline'} · ${s.saved.length} saved</p>`;
  }
  function start(name,focus=true) {
    const s=example(name||(Phone.prefersLocal()?'private':'welcome'));
    s.demo=!!name;
    s.sounds=active?.sounds??false;
    Phone.start(s,inspector);
    $('#scene').value='';
    if (focus) {
      $('#device').focus({preventScroll:true});
      $('#device').scrollIntoView({block:'nearest'});
    }
  }
  const select=$('#scene');
  select.innerHTML='<option value="" disabled selected>Choose an example…</option>'+Object.entries(groups).map(([group,items])=>`<optgroup label="${escape(group)}">${Object.entries(items).map(([id,label])=>`<option value="${id}">${escape(label)}</option>`).join('')}</optgroup>`).join('');
  select.addEventListener('change',()=>start(select.value));
  $('#reset').addEventListener('click',()=>start());
  $('#offline').addEventListener('change',e=>Phone.setOnline(!e.target.checked));
  soundEffects.addEventListener('change',()=>{
    Phone.setSounds(soundEffects.checked);
    soundEffects.focus({preventScroll:true});
  });
  $('#context').addEventListener('change',e=>{if(e.target.id==='fail-next')active.failNext=e.target.checked;});
  document.addEventListener('click',e=>{
    const el=e.target.closest('button');
    if(el?.dataset.scene)start(el.dataset.scene);
    if(el?.dataset.review)Phone.moderate(el.dataset.review,el.dataset.id);
  });
  function directory() {
    const query=$('#find').value.trim().toLowerCase();
    let count=0;
    $('#directory').innerHTML=Object.entries(groups).map(([group,items])=>{
      const matches=Object.entries(items).filter(([,label])=>(group+' '+label).toLowerCase().includes(query));
      count+=matches.length;
      return matches.length?`<div class="board-card stack directory"><h3>${escape(group)}</h3>${matches.map(([id,label])=>`<button class="jump" data-scene="${id}">${escape(label)}</button>`).join('')}</div>`:'';
    }).join('') || '<p>No matching screen. Try another word.</p>';
    $('#count').textContent=`${count} screens & states`;
  }
  $('#find').addEventListener('input',directory);
  const compare=$('#compare');
  compare.innerHTML=Object.keys(comparisons).map(group=>`<option>${escape(group)}</option>`).join('');
  function contactSheet() {
    $('#contact-sheet').innerHTML=comparisons[compare.value].map(id=>`<figure>
      <div class="phone" inert aria-hidden="true">${Views.render(example(id))}</div>
      <figcaption><button class="btn" data-scene="${id}">Try: ${escape(labels[id])} →</button></figcaption>
    </figure>`).join('');
    if (largeText.checked) document.querySelectorAll('#contact-sheet .phone').forEach(layoutActions);
  }
  compare.addEventListener('change',contactSheet);
  $('#icons').innerHTML=Object.keys(food).map(id=>`<span title="${food[id].name}" role="img" aria-label="${food[id].name}">${Views.tile(id)}</span>`).join('');
  $('#ruler').innerHTML=[4,8,12,16,24,32,48].map(n=>`<span style="--bar:${n}px">${n}</span>`).join('');
  $('#sample-button').addEventListener('click',e=>{
    const saved=e.currentTarget.getAttribute('aria-pressed')!=='true';
    e.currentTarget.setAttribute('aria-pressed',String(saved));
    e.currentTarget.textContent=saved?'✓ Saved · undo':'Press to save';
  });
  function studio() {
    const kind=$('#art-kind').value, fruit=$('#art-fruit').value, extra=$('#art-extra'), finish=$('#art-finish').value;
    for (const opt of extra.options) opt.disabled=opt.value===fruit;
    if(extra.value===fruit) extra.value='';
    const ids=['oat',fruit,extra.value,kind==='protein'?'vanilla':'',kind==='frozen'?'ice':''].filter(Boolean);
    const lines=ids.map(id=>Blends.line(id));
    const swirl = fruit==='berry'?'mango':'berry';
    $('#art-finish option[value="swirl"]').textContent=swirl==='mango'?'Mango swirl':'Blueberry swirl';
    if (finish)lines.push(Blends.line(finish==='swirl'?swirl:'nibs',finish));
    const r={kind,servings:1,lines};
    $('#art-output').innerHTML=`<div class="row"><figure>${Stickers.draw(r)}<figcaption>160 pt</figcaption></figure><figure class="mini">${Stickers.draw(r,true)}<figcaption>64 pt</figcaption></figure></div>
      <p><b>${Model.styles[kind]}</b> · ${lines.map(l=>food[l.id].name+(l.place!=='blended'?' ('+l.place+')':'')).join(', ')}</p>`;
  }
  $('#artwork').addEventListener('change',studio);
  const sample=menu[0];
  $('#motion-stage').innerHTML=Views.mixer(sample.lines.map(l=>l.id),sample);
  const audiblePreview=$('#play-with-sound'), previews=[audiblePreview,$('#play')];
  async function playStudy(event) {
    if(audiblePreview.getAttribute('aria-disabled')==='true')return;
    for (const button of previews) button.setAttribute('aria-disabled','true');
    $('#motion-status').textContent='Mixing…';
    await Motion.play($('#motion-stage .mix'),Number($('#timing').value),active.reduced,event.currentTarget===audiblePreview);
    $('#motion-status').textContent='Revealed · '+sample.title;
    for (const button of previews) button.removeAttribute('aria-disabled');
  }
  for (const button of previews) button.addEventListener('click',playStudy);
  for (const button of document.querySelectorAll('[data-audition]')) {
    button.addEventListener('click',()=>Sound.play(button.dataset.audition));
  }
  directory();
  contactSheet();
  studio();
  start(null,false);
})();
