import { normalizeWish,wishColors,wishPrefill,wishToken,wishUuid } from './guestbook-contract.js';

const el=(tag,text='',className='')=>{const n=document.createElement(tag);n.textContent=text;n.className=className;return n;};
const button=(label,fn)=>{const n=el('button',label,'primary-button');n.type='button';n.onclick=fn;return n;};
const token=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const time=value=>new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(value));
function paperArt(path,geometry) {
  // Nine CSS windows sample the measured sheet, retaining corners at every height.
  // Original source remains untouched; native pixel cleanup is tracked separately.
  const layer=el('span','','wish-paper-art');layer.setAttribute('aria-hidden','true');
  const [left,top,width,height]=geometry.bounds,slice=geometry.slice;
  const xs=[left,left+slice,left+width-slice,left+width],ys=[top,top+slice,top+height-slice,top+height];
  for(let y=0;y<3;y++)for(let x=0;x<3;x++){
    const patch=el('span'),img=el('img');img.alt='';img.src=path;
    const w=xs[x+1]-xs[x],h=ys[y+1]-ys[y];
    Object.assign(img.style,{width:`${geometry.canvas[0]/w*100}%`,height:`${geometry.canvas[1]/h*100}%`,left:`${-xs[x]/w*100}%`,top:`${-ys[y]/h*100}%`});patch.append(img);layer.append(patch);
  }
  return layer;
}

// One controller per page: draft survives closing; capabilities scoped to the site.
export function createGuestbook({profile,context,copy,assets}) {
  const key=`graduation:wishes:${profile.id}`;
  let store,stored={owned:[],pending:null},durable=true;
  try{store=window.localStorage;const saved=JSON.parse(store.getItem(key));if(saved&&Array.isArray(saved.owned))stored={owned:saved.owned.filter(v=>wishUuid.test(v.id)&&wishToken.test(v.editToken)).slice(-100),pending:saved.pending||null};}catch{durable=false;}
  const persist=()=>{try{store.setItem(key,JSON.stringify(stored));}catch{durable=false;}};
  let draft={message:'',anonymous:true,displayName:wishPrefill(context),color:'yellow'},editing=null,sending=false,lastFeedback='';
  const observers=new Set();
  async function request(method,body,query='') {
    const response=await fetch(`/api/wishes${query}`,{method,cache:'no-store',headers:body?{'Content-Type':'application/json'}:{},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Object.assign(Error(copy[response.status===404?'unavailable':response.status===429?'tooMany':response.status===409?'conflict':response.status===403?'forbidden':'failed']||copy.failed),{status:response.status});
    return response.json();
  }
  return {open({parent,onClose}) {
    const origin=document.activeElement,d=el('dialog','','guestbook-dialog');d.setAttribute('aria-label',copy.title);
    const header=el('header','','guestbook-header'),heading=el('div'),close=button(copy.close,()=>d.close());
    heading.append(el('h2',copy.title),el('p',copy.intro));header.append(heading,close);d.append(header);
    const tools=el('div','','guestbook-tools'),list=el('section','','wish-list'),board=el('section','','wish-board');list.setAttribute('aria-label',copy.listLabel);
    const listStatus=el('p','','guestbook-status');listStatus.setAttribute('role','status');
    const more=button(copy.loadMore,()=>void load(false)),refresh=button(copy.refresh,()=>void load(true));tools.append(el('h3',copy.listLabel),refresh);
    board.append(tools,listStatus,list,more);
    const form=el('form','','wish-composer'),title=el('h3',copy.prompt),label=el('label',copy.compose),message=el('textarea'),counter=el('output','','wish-counter');
    message.rows=3;message.name='message';message.value=draft.message;message.required=true;label.append(message);
    const modes=el('fieldset'),legend=el('legend',copy.mode),anonLabel=el('label',copy.anonymous),signedLabel=el('label',copy.signed),anon=el('input'),signed=el('input');
    for(const [input,value] of [[anon,'anonymous'],[signed,'signed']]){input.type='radio';input.name='mode';input.value=value;}
    anonLabel.prepend(anon);signedLabel.prepend(signed);modes.append(legend,anonLabel,signedLabel);
    const nameLabel=el('label',copy.name),name=el('input');name.name='displayName';name.placeholder=copy.authorPlaceholder;name.value=draft.displayName;name.autocomplete='nickname';nameLabel.append(name);
    const colors=el('fieldset','','wish-colors');colors.append(el('legend',copy.colorLabel));
    const colorInputs=wishColors.map(value=>{const label=el('label',copy.colors[value]),input=el('input');input.type='radio';input.name='color';input.value=value;label.dataset.color=value;label.prepend(input);colors.append(label);return input;});
    const trap=el('input');trap.name='website';trap.autocomplete='off';trap.tabIndex=-1;trap.className='wish-honeypot';trap.setAttribute('aria-hidden','true');
    const submit=el('button',copy.submit,'primary-button');submit.type='submit';
    const feedback=el('p','','guestbook-status');feedback.setAttribute('role','status');
    const cancel=button(copy.cancelEdit,()=>{editing=null;draft={message:'',anonymous:true,displayName:wishPrefill(context),color:'yellow'};syncForm();});cancel.hidden=true;
    const owned=el('div','','wish-owned');
    const picker=el('section','','wish-picker');picker.hidden=true;picker.setAttribute('aria-label',copy.chooseMine);
    const storageNotice=el('p',copy.storageWarning,'guestbook-status');storageNotice.hidden=true;
    const actions=el('div','','wish-compose-actions');actions.append(submit,cancel,owned);
    if(assets['WISH-PAPER-SOURCE']&&copy.paper)form.append(paperArt(assets['WISH-PAPER-SOURCE'],copy.paper));
    if(assets['WISH-PIN-SOURCE']){const pin=el('img','','wish-pin');pin.src=assets['WISH-PIN-SOURCE'];pin.alt='';pin.onerror=()=>pin.remove();form.append(pin);}
    form.append(title,label,counter,modes,nameLabel,colors,trap,actions,picker,feedback,storageNotice);d.append(form,board);
    let cursor=null,loading=false,ownerLoading=false,closed=false,generation=0,items=[];
    const capture=()=>{draft={message:message.value,anonymous:anon.checked,displayName:name.value,color:colorInputs.find(i=>i.checked)?.value||'yellow'};};
    function validate(){capture();form.dataset.color=draft.color;for(const i of colorInputs)i.disabled=ownerLoading||sending;counter.value=`${[...message.value.normalize('NFC').trim()].length} / 500 · ${message.value.replace(/\r\n?/g,'\n').trim().split('\n').length} / 8`;nameLabel.hidden=anon.checked;name.disabled=anon.checked||ownerLoading||sending;message.disabled=ownerLoading||sending;anon.disabled=signed.disabled=cancel.disabled=ownerLoading||sending;name.required=!anon.checked;try{normalizeWish(draft);submit.disabled=sending||ownerLoading;}catch{submit.disabled=true;}}
    function syncForm(){for(const i of colorInputs)i.checked=i.value===(draft.color||'yellow');message.value=draft.message;name.value=draft.displayName;anon.checked=draft.anonymous;signed.checked=!draft.anonymous;title.textContent=editing?copy.editMine:copy.prompt;submit.textContent=editing?copy.save:copy.submit;cancel.hidden=!editing;validate();}
    form.oninput=validate;form.onchange=validate;
    const noteObserver=new ResizeObserver(entries=>{for(const {target} of entries)target.style.gridRowEnd=`span ${Math.ceil(target.getBoundingClientRect().height)+16}`;});
    function renderList(){
      noteObserver.disconnect();
      list.replaceChildren();
      for(const item of items){
        const card=el('article','','wish-note');card.dataset.color=wishColors.includes(item.color)?item.color:'yellow';
        const pin=el('img','','wish-pin');pin.src=assets['WISH-PIN-SOURCE'];pin.alt='';pin.onerror=()=>pin.remove();
        const text=el('p',item.message,'wish-message'),author=el('strong',item.author),date=el('time',time(item.createdAt));date.dateTime=item.createdAt;
        if(assets['WISH-PAPER-SOURCE']&&copy.paper)card.append(paperArt(assets['WISH-PAPER-SOURCE'],copy.paper));
        card.append(pin,text,author,date);list.append(card);noteObserver.observe(card);
      }
    }
    async function load(reset){
      if((loading&&!reset)||closed)return;loading=true;refresh.disabled=true;more.disabled=true;listStatus.textContent=copy.loading;const ticket=++generation;
      try{const page=await request('GET',null,reset||!cursor?'':`?cursor=${encodeURIComponent(cursor)}`);if(closed||ticket!==generation)return;
        items=reset?page.items:[...items,...page.items.filter(v=>!items.some(i=>i.id===v.id))];cursor=page.nextCursor;renderList();listStatus.textContent=items.length?'':copy.empty;listStatus.classList.remove('is-error');more.hidden=!cursor;
      }catch(error){if(!closed&&ticket===generation){listStatus.textContent=error.message;listStatus.classList.add('is-error');}}finally{if(!closed&&ticket===generation){loading=false;refresh.disabled=false;more.disabled=false;}}
    }
    function renderOwned(){
      owned.replaceChildren();
      picker.hidden=true;
      storageNotice.hidden=durable;
      async function editItem(credential,control){
          if(sending||ownerLoading)return;
          control.disabled=true;ownerLoading=true;validate();
          try{const item=await request('POST',credential,'?action=mine');if(closed)return;picker.hidden=true;editing={...credential,version:item.version};draft={message:item.message,anonymous:item.anonymous,displayName:item.displayName||'',color:item.color||'yellow'};syncForm();feedback.textContent=copy[`status_${item.status}`];}
          catch(error){feedback.textContent=error.message;}finally{control.disabled=false;ownerLoading=false;validate();if(!closed&&picker.hidden)message.focus();}
      }
      if(stored.owned.length){
        const edit=button(copy.editMine,async()=>{
          if(sending||ownerLoading)return;
          if(stored.owned.length===1)return editItem(stored.owned[0],edit);
          if(!picker.hidden){picker.hidden=true;return;}
          picker.replaceChildren(el('h4',copy.chooseMine));picker.hidden=false;
          const credentials=[...stored.owned].reverse();let offset=0,busy=false;
          const moreMine=button(copy.moreMine,()=>void pageMine());
          picker.append(moreMine);
          async function pageMine(){
            if(busy||closed)return;busy=true;moreMine.disabled=true;
            const page=credentials.slice(offset,offset+10);offset+=page.length;
            // Owner reads are lazy and bounded, never fetched during page startup.
            const entries=page.map(credential=>{const row=button(copy.loading,()=>void editItem(credential,row));row.className='wish-picker-item';row.disabled=true;picker.insertBefore(row,moreMine);return {credential,row};});
            await Promise.all(entries.map(async({credential,row})=>{
              try{const item=await request('POST',credential,'?action=mine');if(closed||!row.isConnected)return;
                row.replaceChildren(el('span',item.message,'wish-picker-preview'),el('small',`${item.author} · ${time(item.createdAt)} · ${copy[`status_${item.status}`]}`));row.disabled=false;
              }catch(error){if(!closed){row.textContent=error.message;row.disabled=false;}}
            }));
            busy=false;moreMine.disabled=false;moreMine.hidden=offset>=credentials.length;
          }
          await pageMine();
        });edit.disabled=sending||ownerLoading;owned.append(edit);
      }
      if(stored.pending){const retry=button(copy.retry,()=>void sendPending());retry.disabled=sending;owned.append(retry);}
    }
    async function sendPending(){
      if(sending||!stored.pending)return;sending=true;lastFeedback='';validate();renderOwned();submit.textContent=copy.submitting;
      // Capture the immutable retry envelope, even if the overlay closes meanwhile.
      const pending=stored.pending;
      try{
        const item=await request(pending.method,pending.body);
        const credential={id:item.id,editToken:pending.body.editToken};
        stored.owned=[...stored.owned.filter(v=>v.id!==item.id),credential].slice(-100);stored.pending=null;persist();
        editing=null;draft={message:'',anonymous:true,displayName:wishPrefill(context),color:'yellow'};
        lastFeedback=copy[`status_${item.status}`];
        if(!closed){syncForm();feedback.textContent=lastFeedback;await load(true);}
      }catch(error){
        // Definitive rejection can be corrected. Ambiguous network/503 retains nonce.
        if([400,403,404,409,413,429].includes(error.status)){stored.pending=null;persist();}
        lastFeedback=error.message+(error.status===409?` ${copy.reconcile}`:'');
      }finally{sending=false;for(const observe of observers)observe();}
    }
    form.onsubmit=async e=>{
      e.preventDefault();if(sending)return;validate();if(submit.disabled)return;
      if(stored.pending){feedback.textContent=copy.retryPending;renderOwned();return;}
      const value=normalizeWish(draft),body={...value,honeypot:trap.value,editToken:editing?.editToken||token(),...(editing?{id:editing.id,version:editing.version}:{clientNonce:crypto.randomUUID()})};
      if(!editing&&context.recipientKey!=='default')body.sender={code:context.recipientKey};
      else if(!editing&&context.viewerName&&context.viewerRelation)body.sender={code:'default',name:context.viewerName,relation:context.viewerRelation};
      stored.pending={method:editing?'PATCH':'POST',body};persist();renderOwned();await sendPending();
    };
    const observe=()=>{syncForm();renderOwned();feedback.textContent=lastFeedback;};observers.add(observe);
    observe();more.hidden=true;
    d.addEventListener('close',()=>{capture();closed=true;generation++;noteObserver.disconnect();observers.delete(observe);d.remove();onClose();origin?.focus();});
    parent.append(d);d.showModal();void load(true);return d;
  }};
}
