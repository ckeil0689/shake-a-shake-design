// Motion study and the phone use identical timing. No accelerometer, account or network access.
const Motion = (() => {
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  async function play(stage, timing, reduced, audible) {
    const fade = reduced || system.matches || timing===130;
    const duration = fade ? 130 : timing;
    const finish = stage.querySelector('.finish');
    const animate = (element,frames) => element.animate(frames,{duration,easing:'linear'});
    stage.classList.remove('done');
    stage.classList.toggle('fade',fade);
    if (audible) Sound.play('shake',duration);
    const parts = stage.querySelectorAll('.cup,.tile,.pop');
    if (fade) {
      stage.classList.add('done');
      await animate(finish,[{opacity:0},{opacity:1}]).finished;
      return;
    }
    const beat = (ms,transform,opacity=1) => ({offset:ms/800,transform,opacity,easing:'ease-in-out'});
    animate(parts[0],[beat(0,'none'),beat(80,'scale(.9, .88)'),beat(145,'rotate(-15deg)'),beat(210,'rotate(13deg)'),
      beat(275,'rotate(-8deg)'),beat(330,'rotate(4deg)'),beat(390,'scale(1.05)'),beat(480,'scale(.78)',0),beat(800,'none',0)]);
    const box=stage.getBoundingClientRect();
    for (const piece of [...parts].slice(1)) {
      const at=piece.getBoundingClientRect();
      const dx=box.left+box.width/2-at.left-at.width/2, dy=box.top+box.height/2-at.top-at.height/2;
      animate(piece,[beat(0,'none'),beat(80,'scale(1.1)'),beat(330,`translate(${dx}px,${dy}px) rotate(90deg) scale(.4)`,0),beat(800,'none',0)]);
    }
    animate(stage.querySelector('.flare'),[beat(0,'scale(.4)',0),beat(380,'scale(.4)',0),beat(560,'rotate(-5deg) scale(1.08)'),beat(800,'none')]);
    const result=animate(finish,[beat(0,'scale(.55)',0),beat(330,'scale(.55)',0),beat(480,'scale(.8)'),
      beat(625,'translateY(-8px) scale(1.08) rotate(-4deg)'),beat(700,'scale(.98) rotate(2deg)'),beat(800,'none')]);
    await result.finished;
    stage.classList.add('done');
  }
  return {play};
})();

const Phone = (() => {
  const {food,menu,key} = Blends;
  const {route,root,push,issues,fingerprint,toggle} = Model;
  const device = document.querySelector('#device');
  const announce = text => { document.querySelector('#announcer').textContent = text; };
  let s, onRender;
  const path = () => s.paths[s.tab];
  const here = () => route(s);
  function back() {
    if (path().length===1) return;
    if (here().id==='mixing' && !here().still) Sound.stop();
    path().pop();
  }
  function removeDraft(r) {
    s.drafts = s.drafts.filter(d=>d!==r);
    // A resumed draft may still be open in the tab where it was started.
    for (const stack of Object.values(s.paths)) {
      const first=stack.findIndex(p=>p.r===r);
      if (first>0) stack.splice(first);
    }
  }
  const showError = error => { here().error=error; here().scroll=0; };
  const shelf = name => { root(s,'saved'); s.shelf=name; };
  const postById = id => Model.publicPosts(s).find(p=>p.id===id);
  const postStatus = post => { shelf('My posts'); push(s,'review',{post}); };
  function display(keepAction) {
    const p=here();
    if (p.id==='public'||p.id==='share') p.post=postById(p.post.id) || p.post;
    device.innerHTML=Views.render(s);
    const region=device.querySelector('.scroll');
    if (p.scroll) region.scrollTop=p.scroll;
    const focus=keepAction && [...device.querySelectorAll('[data-do]')].find(e=>e.dataset.do===keepAction);
    if (focus) focus.focus({preventScroll:true});
    else if (device.contains(document.activeElement) || s.started) device.querySelector('.app-title').focus({preventScroll:true});
    onRender(s,p);
  }
  function start(next,callback) {
    Sound.stop();
    s=next;
    onRender=callback;
    display();
  }
  function cancelMix() {
    if (here().id==='mixing' && !here().still) back();
  }
  async function shake() {
    const prior=here();
    if (s.tab!=='shake' || !['shake','recipe','mixing'].includes(prior.id) || (prior.id==='mixing'&&!prior.still)) return;
    if (prior.still) back();
    const possible=Model.pool(s);
    if (!possible.length) {
      push(s,'no-match');
      display();
      return;
    }
    const r=Model.recipeFor(s,possible[0]);
    push(s,'mixing',{r});
    const active=here();
    display();
    await Motion.play(device.querySelector('.mix'),800,s.reduced,s.sounds);
    if (here()!==active) return;
    const hash=key(r);
    if (s.last && key(s.last)!==hash) s.recent=[s.last,...s.recent.filter(a=>key(a)!==key(s.last))].slice(0,5);
    s.history=[hash,...s.history.filter(a=>a!==hash)].slice(0,5);
    s.last=r;
    root(s,'shake');
    push(s,'recipe',{r,only:possible.length===1});
    display();
    announce(r.title);
  }
  function saveRecipe(r) {
    const copy={...r, lines:[...r.lines]};
    delete copy.uid;
    delete copy.editor;
    delete copy.savedPost;
    s.saved=[copy,...s.saved.filter(x=>x.title!==r.title || fingerprint(x)!==fingerprint(r))];
    if (r.editor) removeDraft(r);
    shelf('Recipes');
    push(s,'detail',{r:copy});
    announce('Saved '+r.title);
  }
  function publish(r) {
    if (!Model.connected(s)) return showError('Reconnect to submit. Your private recipe is safe.');
    if (issues(s,r)) return showError(issues(s,r));
    if (!s.me) return push(s,'sign',{intent:'Sign in to publish this recipe.'});
    if (s.hiddenCreators.includes(s.me.alias)) return showError('This profile cannot publish. Contact support from Settings.');
    if (s.failNext) {
      s.failNext=false;
      return push(s,'send-error',{r});
    }
    const same = a=>fingerprint(a)===fingerprint(r);
    const posts=Model.mine(s);
    const own=posts.find(p=>p.status!=='Withdrawn' && p.id!==r.revises && (same(p.r)||(p.live&&same(p.live))));
    if (own) return postStatus(own);
    const update=posts.find(p=>p.id===r.revises && p.status!=='Withdrawn');
    const existing = Model.publicPosts(s).find(p=>p.id!==update?.id&&same(p.r));
    if (existing || r.origin===fingerprint(r)) return push(s,'duplicate',{post:existing});
    const post=update || {id:'mine'+s.serial++,alias:s.me.alias};
    // Only the confirmed public fields are visible on Feed cards, never client preferences.
    const {title,kind,servings,minutes,lines,steps,credit,sourcePost}=r;
    post.r={title,kind,servings,minutes,lines,steps,credit,sourcePost};
    post.status='Under review';
    if (!update) s.posts.unshift(post);
    postStatus(post);
  }
  function moderate(decision,id) {
    if (!Model.connected(s)) return;
    if (decision==='recall') {
      cancelMix();
      s.recalled.push('miso');
      for (const post of s.posts) {
        if (Model.recalled(s,post.r) || (post.live && Model.recalled(s,post.live))) {
          post.live=null; post.status='Withdrawn';
        }
      }
    } else if (decision==='hide' || decision==='dismiss') {
      const report=s.reports[id];
      report.status=decision==='hide'?'Removed':'Reviewed';
      if (decision==='hide') {
        if (report.creator) s.hiddenCreators.push(report.creator);
        else s.removed.push(report.id);
        for (const post of s.posts) {
          if (report.creator?post.alias===report.creator:post.id===report.id) {
            post.live=null;post.status='Withdrawn';
          }
        }
      }
    } else {
      const post=id?s.posts.find(p=>p.id===id):here().post;
      if (post?.status!=='Under review') return;
      if (decision==='approve') {post.live=post.r; post.status='Published';}
      else {post.status='Needs edits'; post.reason='Please name the ingredients in your steps and explain how to blend them.';}
    }
    display();
  }
  function openPublic(post) {
    root(s,'feed');
    if (post) push(s,'public',{post});
  }
  const localKey='shake-a-shake.local-only';
  function prefersLocal() {
    try { return localStorage.getItem(localKey)==='yes'; }
    catch (error) {
      if (error.name!=='SecurityError') throw error;
      return false;
    }
  }
  function changeAccess(mode,tab) {
    // Drop account-only screens in every stack, never the device's recipe workspace.
    s.me=null; s.mode=mode; s.shelf='Recipes';
    s.find='';s.feedKind='any';s.feedMode='Explore';s.load='';s.failNext=false;
    for (const key of Object.keys(s.paths)) root(s,key);
    s.tab=tab;
    if (!s.demo) {
      try {
        if (mode==='local') localStorage.setItem(localKey,'yes');
        else localStorage.removeItem(localKey);
      } catch (error) {
        if (!['SecurityError','QuotaExceededError'].includes(error.name)) throw error;
        showError('Storage is unavailable. This privacy choice applies to this session only.');
      }
    }
  }
  function authOut(deleting) {
    if (deleting) Model.deleteAccount(s);
    changeAccess('community','saved');
    push(s,'settings');
    push(s,deleting?'deleted':'account');
  }
  function finishSignIn(account) {
    const first=s.mode==='welcome';
    Model.signIn(s,account);
    if (first) root(s,'shake');
    else for (const stack of Object.values(s.paths)) {
      const start=stack.findIndex(item=>item.id==='sign');
      if (start!==-1) stack.splice(start);
    }
    announce('Signed in as @'+account.alias);
  }
  function showCreator(alias) {
    const id=alias===s.me?.alias?'profile':'creator';
    const at=path().findIndex(r=>r.id===id&&r.alias===alias);
    if (at>=0) path().splice(at+1);
    else push(s,id,{alias});
  }
  function collect(post) {
    const existing=s.saved.find(r=>r.savedPost===post.id);
    if (existing) { shelf('Recipes');push(s,'detail',{r:existing});return false; }
    const r=Model.collectionCopy(post);
    s.saved.unshift(r);
    announce('Saved '+r.title+' to this device');
    return true;
  }
  async function copyRecipe() {
    const text=device.querySelector('[data-copy]'), status=device.querySelector('[data-copy-status]');
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text.value);
        status.textContent='Copied. Paste the recipe wherever you want to share it.';
        return;
      } catch (error) {
        if (error.name!=='NotAllowedError') throw error;
      }
    }
    text.focus();text.select();
    status.textContent='Use Copy on the selected recipe text.';
  }
  function setSounds(enabled, keepAction) {
    s.sounds=enabled;
    const p=here();
    if (!enabled) Sound.stop();
    else if (p.id!=='mixing' || p.still) Sound.play('tap');
    if (p.id==='access') {
      p.scroll=device.querySelector('.scroll').scrollTop;
      display(keepAction);
    } else onRender(s,p);
  }
  function setOnline(value) {
    cancelMix();
    s.online=value;
    here().error='';
    display();
  }
  function useLine(p) {
    const {r,item,place,portion}=p;
    if (!Model.eligible(s,r,item)) return showError('This ingredient no longer fits. Review Preferences.');
    const l=Blends.line(item,place);
    l.qty=Number((l.qty*portion*r.servings).toFixed(4));
    r.lines=p.exists ? r.lines.map(a=>a.id===item?l:a) : [...r.lines,l];
    back();
    if (here().id==='choose') back();
  }
  function request(action) {
    const [cmd,arg]=action.split(':');
    const p=here();
    const {r,post}=p;
    p.scroll=device.querySelector('.scroll').scrollTop;
    p.error='';
    s.started=true;
    if (cmd==='shake') { shake(); return; }
    let cue='tap';
    switch (cmd) {
      case 'guest': changeAccess('community','shake');break;
      case 'local-only': changeAccess('local','shake');break;
      case 'enable-community': changeAccess('community','feed');break;
      case 'me': if (s.me) showCreator(s.me.alias);else push(s,'account');break;
      case 'sign-in': push(s,'sign');break;
      case 'provider': push(s,'provider',{provider:arg});break;
      case 'email-link': case 'resend':
        if (!s.online) {showError('Reconnect to request a link.');break;}
        if (cmd==='resend') {p.expired=false;p.sent=true;}
        else push(s,'email-link',{provider:'email'});
        break;
      case 'authorize': {
        if (!s.online) {showError('Reconnect to sign in. No changes were made.');break;}
        const account=s.accounts[p.provider];
        if (account) finishSignIn(account);
        else push(s,'join',Model.profile(p.provider));
        break;
      }
      case 'cancel-sign':
        if (s.mode==='welcome') path().splice(1);
        else path().splice(path().findIndex(r=>r.id==='sign'));
        break;
      case 'edit-profile': {
        const {alias,name,bio,avatar,listed}=s.me;
        push(s,'edit-profile',{alias,name,bio,avatar,listed});break;
      }
      case 'avatar': p.avatar=arg;break;
      case 'list-profile': p.listed=!p.listed;break;
      case 'save-profile': {
        if (!s.online) {showError('Reconnect to save this profile. Your edits are still here.');break;}
        const alias=p.alias.trim().toLowerCase();
        if (p.id==='join' && (!/^[a-z0-9_]{3,20}$/.test(alias) || Model.maker(s,alias))) {
          showError('Use an available handle with 3–20 letters, digits or underscores.'); break;
        }
        const changes={name:p.name.trim(),bio:p.bio.trim(),avatar:p.avatar,listed:p.listed};
        if (p.id==='join') finishSignIn({...Model.profile(p.provider,alias),...changes});
        else { Object.assign(s.me,changes);back();announce('Profile updated'); }
        break;
      }
      case 'tab':
        cancelMix();
        if (s.tab===arg) root(s,arg); else s.tab=arg;
        break;
      case 'go': push(s,arg,{r,post,creator:p.creator}); break;
      case 'back': back(); break;
      case 'source': s.source=arg; if(arg==='pantry'&&!s.pantry.length) s.tab='pantry'; break;
      case 'style': s.kind=arg; back(); break;
      case 'level': s.level=arg; break;
      case 'pick': toggle(s.pantry,arg); announce(`${s.pantry.length} ingredients selected`); break;
      case 'toggle-ingredient': toggle(s.pantry,arg); back(); break;
      case 'info': push(s,'ingredient',{item:arg}); break;
      case 'group': s.group=arg; if(p.id==='categories')back(); here().scroll=0; break;
      case 'show-all': s.group='All'; s.query=''; break;
      case 'request': push(s,'request',{term:s.query}); break;
      case 'send-request':
        if (!Model.connected(s)) {showError('Reconnect to request an ingredient.');break;}
        if (!p.term.trim()) {showError('Enter an ingredient name.');break;}
        s.requests.push(p.term.trim()); back(); push(s,'requested',{term:p.term.trim()}); break;
      case 'empty-pantry': s.group='All'; s.query=''; s.pantry=[]; back(); break;
      case 'edit-pantry': root(s,'pantry');s.group='All';s.query=''; break;
      case 'use-pantry': s.source='pantry'; root(s,'shake');break;
      case 'new-shake': root(s,'shake');break;
      case 'open-source': s.source='open'; root(s,'shake');break;
      case 'avoid': toggle(s.avoid,arg);break;
      case 'omit': toggle(s.omit,arg);break;
      case 'customize': {
        const d=r.editor==='custom'?r:Model.draft(s,{...r,source:r.source||'open',level:r.level||Model.levelFor(r)},'custom');
        if (p.id==='edited') back();
        if (here().id!=='custom') push(s,'custom',{r:d});
        break;
      }
      case 'draft-level': r.level=arg;break;
      case 'allow-open': r.source='open'; back();break;
      case 'swap': push(s,'swap',{r,item:arg});break;
      case 'accent': case 'replace': {
        const from=cmd==='replace'?p.item:r.lines.find(l=>food[l.id].role==='accent')?.id;
        if (cmd==='replace') back();
        push(s,'change',{r,next:Model.changeLine(r,from,arg)});break;
      }
      case 'remove-accent': {
        const lines=r.lines.filter(l=>food[l.id].role!=='accent');
        const base=menu.find(a=>fingerprint(a)===fingerprint({...r,lines}));
        push(s,'change',{r,next:{...r,lines,title:base?.title||'My blend',steps:base?.steps||Model.directions(lines)}});break;
      }
      case 'apply':
        if(issues(s,p.next)) {showError(issues(s,p.next));break;}
        Object.assign(r,p.next); back(); push(s,'edited',{r});break;
      case 'finish-custom': case 'review-draft':
        if (issues(s,r)) showError(issues(s,r)); else push(s,'edited',{r});break;
      case 'save': saveRecipe(r);cue='save';break;
      case 'shelf': s.shelf=arg; p.scroll=0; break;
      case 'saved-root': shelf('Recipes');break;
      case 'drafts': shelf('Drafts');break;
      case 'history': shelf('Recent');break;
      case 'posts': shelf('My posts');break;
      case 'shelf-item': {
        const [id,items]={'Recipes':['detail',s.saved],'Drafts':['resume',s.drafts],'Recent':['previous',s.recent],'My posts':['review',Model.mine(s)]}[s.shelf];
        push(s,id,id==='review'?{post:items[arg]}:{r:items[arg]});break;
      }
      case 'resume': back(); push(s,r.editor,{r});break;
      case 'discard': push(s,'discard',{r});break;
      case 'confirm-discard': removeDraft(r); shelf('Drafts');break;
      case 'confirm-remove': s.saved=s.saved.filter(a=>a!==r); shelf('Recipes');break;
      case 'new': push(s,'author',{r:Model.draft(s,{title:'',kind:'smoothie',lines:[],minutes:5,servings:1,steps:'',source:'open',level:'Wild'},'author')});break;
      case 'amount': {
        const l=r.lines.find(a=>a.id===arg);
        push(s,'amount',{r,item:arg,exists:!!l,place:l?.place||(food[arg].role==='topping'?'topping':'blended'),portion:l?Number((l.qty/food[arg].qty/r.servings).toFixed(3)):1});break;
      }
      case 'commit-line': useLine(p);break;
      case 'remove-line': r.lines=r.lines.filter(a=>a.id!==p.item); back(); break;
      case 'feed-root': root(s,'feed');break;
      case 'feed-kind': s.feedKind=arg;back();here().scroll=0;break;
      case 'feed-mode': s.feedMode=arg;s.find='';p.scroll=0;break;
      case 'following': case 'browse-makers':
        s.feedMode=cmd==='following'?'Following':'Creators';s.find='';s.feedKind='any';root(s,'feed');break;
      case 'clear-search': s.find='';s.feedKind='any';p.scroll=0;break;
      case 'creator': showCreator(arg);break;
      case 'creator-options': push(s,'creator-options',{creator:arg});break;
      case 'follow': case 'heart':
        if (!s.me) push(s,'sign',{intent:cmd==='follow'?'Sign in to follow this creator.':'Sign in to like this recipe.'});
        else if (!Model.connected(s)) showError('Reconnect to update your activity.');
        else toggle(cmd==='follow'?s.me.following:s.me.hearts,arg);
        break;
      case 'collect': if (collect(postById(arg))) cue='save';break;
      case 'share': push(s,'share',{post:postById(arg)});break;
      case 'copy-recipe':
        if (s.sounds) Sound.play('tap');
        copyRecipe();return;
      case 'retry-feed': s.load='';break;
      case 'reconnect': s.online=true;break;
      case 'menu': case 'post': push(s,cmd==='post'?'public':'menu',{post:postById(arg)});break;
      case 'remix': {
        const d=Model.draft(s,{...post.r,title:`My ${post.r.title}`.slice(0,48),source:'open',level:'Wild',credit:post.alias,sourcePost:post.id,origin:fingerprint(post.r)},'author');
        shelf('Drafts');push(s,'author',{r:d});break;
      }
      case 'reason': p.reason=arg;break;
      case 'send-report':
        s.reports.push(p.creator?{creator:p.creator,title:'@'+p.creator,reason:p.reason}:{id:post.id,title:post.r.title,reason:p.reason});
        root(s,'feed');push(s,'reported',{post,creator:p.creator});break;
      case 'do-block':
        Model.block(s,p.creator||post.alias);root(s,'feed'); announce('Creator blocked');break;
      case 'unblock':
        if(s.me&&!s.online)showError('Reconnect to change account blocks.');
        else {
          toggle(Model.blocks(s),arg);
          if(s.me&&s.blocked.includes(arg))toggle(s.blocked,arg);
        }
        break;
      case 'preview': push(s,'publish',{r});break;
      case 'submit': publish(r);break;
      case 'retry-submit': back();publish(r);break;
      case 'existing': openPublic(post);break;
      case 'manage': postStatus(Model.mine(s).find(a=>a.id===post.id));break;
      case 'see-post': openPublic(postById(post.id));break;
      case 'own-preview': push(s,'own-preview',{post});break;
      case 'revise': {
        const d=Model.draft(s,{...post.r,source:'open',level:'Wild',revises:post.id},'author');
        shelf('Drafts');push(s,'author',{r:d});break;
      }
      case 'confirm-withdraw':
        if(!s.online) {showError('Reconnect to withdraw. Nothing changed.');break;}
        post.status='Withdrawn';post.live=null;back();break;
      case 'logout': authOut(false);break;
      case 'confirm-delete':
        if (!s.online) {showError('Reconnect to delete your account. Nothing changed.');break;}
        authOut(true);break;
      case 'confirm-clear': {
        const {posts,accounts,me,mode,demo,online,recalled,reports,requests,removed,hiddenCreators,serial,sounds}=s;
        s={...Model.session(),posts,accounts,me,mode,demo,online,recalled,reports,requests,removed,hiddenCreators,serial,sounds}; announce('Local data cleared');break;
      }
      case 'units': s.units=arg;break;
      case 'toggle':
        if (arg==='sounds') { setSounds(!s.sounds,action);return; }
        s[arg]=!s[arg];break;
      case 'contact':
        if(!p.message?.trim()) {showError('Enter a message first.');break;}
        if(!Model.connected(s)) {showError('Reconnect to send. Your message is still here.');break;}
        back();push(s,'contact-sent');break;
      default: throw new Error('Unrecognized demo action: '+cmd);
    }
    if (s.sounds && !here().error) Sound.play(cue);
    display(here()===p&&!p.error?action:null);
  }
  device.addEventListener('click',event=>{
    const target=event.target.closest('button[data-do]');
    if (target) request(target.dataset.do);
  });
  device.addEventListener('input',event=>{
    const field=event.target.dataset.field, value=event.target.value, p=here();
    if (!field || event.target.tagName==='SELECT') return;
    if (field==='search') {
      s.query=value;
      device.querySelector('[data-results]').innerHTML=Views.pantryList(s);
    } else if (field==='find') {
      s.find=value;
      device.querySelector('[data-feed-results]').innerHTML=Views.feedResults(s);
    } else if (field==='title'||field==='steps') {
      p.r[field]=value;
      const warning=device.querySelector('[data-draft-warning]');
      warning.textContent=issues(s,p.r);warning.hidden=!warning.textContent;
    } else p[field]=value;
  });
  device.addEventListener('change',event=>{
    if (event.target.tagName!=='SELECT') return;
    const field=event.target.dataset.field, value=event.target.value, p=here();
    p.scroll=device.querySelector('.scroll').scrollTop;
    if (field==='servings') Model.rescale(p.r,Number(value));
    else if (field==='minutes') p.r.minutes=Number(value);
    else if (field==='kind') p.r.kind=value;
    else p[field]=field==='portion'?Number(value):value;
    display();
    device.querySelector(`[data-field="${field}"]`).focus({preventScroll:true});
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && here().id==='mixing' && !here().still) { cancelMix();display(); }
  });
  return {start, setOnline, setSounds, moderate, prefersLocal};
})();
