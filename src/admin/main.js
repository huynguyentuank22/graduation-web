import { describeHistoryEvent } from './history.js';
import { describeAudit } from './audit.js';
import { normalizeWish } from '../guestbook-contract.js';
const app=document.querySelector('#admin-app');
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const button=(text,fn,cls)=>{const n=el('button',text,cls);n.type='button';n.onclick=fn;return n;};
let savedProfile='huy';try{const value=localStorage.getItem('grad-admin-profile');if(['huy','lina'].includes(value))savedProfile=value;}catch{/* Admin login does not require localStorage. */}
const state={profile:savedProfile,page:0,search:'',kind:'',active:'',stage:'',attendance:'',sent:'',source:'',memberships:[],role:'viewer'};
let status,toastTimer,filterTimer;
const recipientCache=new Map();
let activeAccount=null,accountInfo=null;
let summaryGeneration=0,dashboardGeneration=0,listController,summaryController;
function cancelLoads(){clearTimeout(filterTimer);recipientCache.clear();generation++;summaryGeneration++;dashboardGeneration++;listController?.abort();summaryController?.abort();document.querySelectorAll('dialog[open]').forEach(d=>d.close());}
const toast=el('div','','admin-toast');toast.hidden=true;toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.append(toast);
function notify(message,error=false){clearTimeout(toastTimer);(document.querySelector('dialog[open]')||document.body).append(toast);toast.textContent=message;toast.className=`admin-toast ${error?'admin-toast--error':''}`;toast.hidden=false;toastTimer=setTimeout(()=>{toast.hidden=true;},error?8000:4500);}
async function api(action,{method='GET',body,params={},signal,profile=state.profile}={}) {
 const url=new URL('/api/admin',location.origin);url.searchParams.set('action',action);url.searchParams.set('profile',profile);
 for(const [k,v] of Object.entries(params)) if(v!=='')url.searchParams.set(k,String(v));
 const response=await fetch(url,{method,signal,credentials:'same-origin',cache:'no-store',headers:{'X-Admin-Request':'1',...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
 let data;try{data=await response.json();}catch{throw Error('Máy chủ không trả dữ liệu hợp lệ.');}
 signal?.throwIfAborted();
 if(!response.ok){if(response.status===401&&action!=='login')login();throw Error(data.error||'Không thể thực hiện.');}
 return data;
}
function report(message,error=false,announce=false){if(status){status.textContent=message;status.className=`status ${error?'error':''}`;}if(error||announce)notify(message,error);}
function field(label,name,value='',type='text'){const wrap=el('label',label),input=el('input');input.name=name;input.type=type;input.value=value;input.required=true;input.maxLength=name==='code'?100:160;wrap.append(input);return wrap;}
function select(label,name,options,value=''){const wrap=el('label',label),input=el('select');input.name=name;input.setAttribute('aria-label',label);for(const [id,text] of options){const o=el('option',text);o.value=id;input.append(o);}input.value=value;wrap.append(input);return wrap;}
function modal(title){const d=el('dialog'),bar=el('div',undefined,'bar');bar.append(el('h2',title),button('Đóng',()=>d.close()));d.append(bar);document.body.append(d);d.addEventListener('close',()=>{if(d.contains(toast))document.body.append(toast);d.remove();});d.showModal();return d;}
async function auditAdmin(){
 const profile=state.profile,d=modal('Nhật ký quản trị'),list=el('div'),feedback=el('p','','status');let offset=0;
 const more=button('Xem thêm nhật ký',load);d.append(el('p','Các thao tác quản trị mới nhất của website đang chọn.'),feedback,list,more);
 async function load(){more.disabled=true;feedback.textContent='Đang tải…';try{
  const data=await api('audit',{profile,params:{offset}});if(!d.open||profile!==state.profile)return;
  for(const row of data.rows){const description=describeAudit(row),card=el('article',undefined,'history-entry');card.append(el('strong',description.title),el('p',`${time(row.created_at)} · ${row.actor_email||'Quản trị viên không còn tài khoản'}`));for(const line of description.lines){const p=el('p',line);p.style.whiteSpace='pre-wrap';card.append(p);}list.append(card);}
  offset+=data.rows.length;more.hidden=data.rows.length<100;feedback.textContent=offset?'':'Chưa có thao tác quản trị được ghi nhận.';
 }catch(error){feedback.textContent=error.message;}finally{more.disabled=false;}}
 await load();
}
function wishesAdmin(){
 const profile=state.profile,d=modal('Lời chúc · '+profile),filter=select('Hiển thị','wishStatus',[['published','Đã công khai'],['hidden','Đã ẩn'],['pending','Giữ riêng'],['','Tất cả']],'published');
 const list=el('div',undefined,'admin-wish-list'),feedback=el('p','', 'status admin-wish-status'),more=button('Xem thêm',()=>void load(false));feedback.setAttribute('role','status');
 let cursor=null,busy=false,ticket=0,controller;
 const labels={pending:'Giữ riêng',published:'Công khai',hidden:'Ẩn'};
 async function load(reset){
  if(busy&&!reset)return;controller?.abort();controller=new AbortController();const signal=controller.signal,current=++ticket;busy=true;feedback.textContent='Đang tải…';more.disabled=true;
  try{
   const page=await api('wishes',{profile,signal,params:{status:filter.querySelector('select').value,...(!reset&&cursor?{cursor}:{})}});
   if(current!==ticket||!d.open||profile!==state.profile)return;
   if(reset)list.replaceChildren();cursor=page.nextCursor;
   for(const row of page.items){const card=el('article',undefined,'panel');card.append(el('p',row.message),el('p',`${row.author} · ${time(row.createdAt)} · ${labels[row.status]}`));
    const sender=row.senderContext;
    card.append(el('p',row.createdByAdmin?'Lời chúc được thêm từ admin.':sender?`${sender.source==='default'?'Tên tự khai ban đầu':'Tên theo link cá nhân'}: ${sender.name}${sender.relation?' · Xưng hô: '+({anh:'Anh',chi:'Chị',em:'Em',ban:'Bạn',thay:'Thầy'}[sender.relation]||sender.relation):''}`:'Thông tin người gửi: Chưa lưu cho lời chúc này.','stats-help'));
    card.querySelector('p').style.whiteSpace='pre-wrap';
    const reasonField=field('Lý do (không bắt buộc)','wishReason','');
    const reasonInput=reasonField.querySelector('input');reasonInput.required=false;reasonInput.maxLength=300;
    if(page.role!=='viewer')card.append(reasonField);
    if(page.role!=='viewer')for(const status of ['published','hidden','pending']){
     if(status===row.status)continue;
     card.append(button(labels[status],async function(){
      const controls=[...card.querySelectorAll('button,input')];controls.forEach(n=>n.disabled=true);
      feedback.textContent='Đang cập nhật…';
      try{await api('wish-moderate',{profile,method:'POST',body:{id:row.id,version:row.version,status,reason:reasonInput.value.trim()}});if(d.open&&profile===state.profile){await load(true);notify('Đã cập nhật lời chúc: '+labels[status]+'.');}}
      catch(error){feedback.textContent=error.message+' · Tải lại để lấy phiên bản mới nhất.';notify(feedback.textContent,true);}finally{controls.forEach(n=>n.disabled=false);}
     }));
    }
    list.append(card);
   }
   feedback.textContent=list.children.length?'':'Chưa có lời chúc phù hợp.';more.hidden=!cursor;
  }catch(error){if(!signal.aborted)feedback.textContent=error.message;}finally{if(current===ticket){busy=false;more.disabled=false;}}
 }
 filter.querySelector('select').onchange=()=>void load(true);
 d.addEventListener('close',()=>{ticket++;controller?.abort();});
 const tools=el('div',undefined,'admin-wish-tools'),actions=el('div',undefined,'actions');actions.append(button('Tải lại lời chúc',()=>void load(true)));
 if(state.memberships.find(m=>m.profile_id===profile)?.role!=='viewer')actions.append(button('Thêm lời chúc',()=>createAdminWish(profile,async()=>{if(d.open&&profile===state.profile){filter.querySelector('select').value='published';await load(true);}}),'primary'));
 tools.append(filter,actions);d.append(tools,feedback,list,more);void load(true);
}
function createAdminWish(profile,onSaved){
 const d=modal('Thêm lời chúc'),form=el('form'),label=el('label','Bạn muốn nhắn điều gì? (2–500 ký tự, tối đa 8 dòng)'),message=el('textarea');message.name='message';message.rows=5;message.required=true;label.append(message);
 const counter=el('p','0 / 500 · 1 / 8','stats-help'),modes=el('fieldset',undefined,'admin-wish-modes');modes.append(el('legend','Cách ký lời chúc'));
 for(const [value,title] of [['anonymous','Gửi ẩn danh'],['signed','Ký tên']]){const wrap=el('label',title),input=el('input');input.type='radio';input.name='mode';input.value=value;input.checked=value==='anonymous';wrap.prepend(input);modes.append(wrap);}
 const name=field('Tên hiển thị','displayName');name.querySelector('input').maxLength=80;
 const color=select('Màu giấy','color',[['blue','Xanh'],['red','Đỏ'],['purple','Tím'],['yellow','Vàng'],['pink','Hồng']],'yellow');
 const submit=el('button','Ghim lời chúc','primary');submit.type='submit';const feedback=el('p','','status');feedback.setAttribute('role','status');
 form.append(label,counter,modes,name,color,submit,feedback);d.append(form);let pending=null;
 const nameInput=name.querySelector('input');
 const capture=()=>({message:message.value,anonymous:form.querySelector('input[name="mode"]:checked')?.value!=='signed',displayName:nameInput.value,color:form.elements.color.value});
 function update(){const value=capture();nameInput.required=!value.anonymous;nameInput.disabled=value.anonymous;nameInput.placeholder=value.anonymous?'Không dùng tên khi gửi ẩn danh':'Nhập tên muốn hiển thị';counter.textContent=`${[...message.value.normalize('NFC').trim()].length} / 500 · ${message.value.replace(/\r\n?/g,'\n').trim().split('\n').length} / 8`;try{normalizeWish(value);submit.disabled=false;}catch{submit.disabled=true;}}
 form.addEventListener('input',update);form.addEventListener('change',update);update();
 form.onsubmit=async event=>{event.preventDefault();if(!pending){try{pending={...normalizeWish(capture()),clientNonce:crypto.randomUUID()};}catch{update();return;}}
  const controls=[...form.querySelectorAll('input,textarea,select,button')];controls.forEach(n=>n.disabled=true);feedback.textContent='Đang ghim lời chúc…';
  try{await api('wish-create',{profile,method:'POST',body:pending});d.close();await onSaved();notify('Đã ghim lời chúc lên bảng.');}
  catch(error){feedback.textContent=error.message;submit.textContent='Thử gửi lại';submit.disabled=false;}
 };
}
const time=value=>value?new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Saigon'}).format(new Date(value)):'—';
function progress(row){return Array.isArray(row.recipient_progress)?row.recipient_progress[0]||{}:row.recipient_progress||{};}
function link(row){const domains={huy:'grad.huynguyentuan.id.vn',lina:'grad.myvanvotran.id.vn'};return `https://${domains[row.profile_id]}/?to=${encodeURIComponent(row.code)}`;}
function login(){
 cancelLoads();accountInfo=null;activeAccount=null;
 app.replaceChildren();app.removeAttribute('aria-busy');const form=el('form',undefined,'login');status=el('p','', 'status');status.setAttribute('role','status');
 form.append(el('h1','Graduation · Admin'),el('p','Quản lý người nhận và hoạt động trên link.'),field('Email','email','','email'),field('Mật khẩu','password','','password'));
 form.querySelector('[name=email]').autocomplete='username';form.querySelector('[name=password]').autocomplete='current-password';
 const submit=el('button','Đăng nhập','primary');submit.type='submit';form.append(submit,status);form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;try{const body=Object.fromEntries(new FormData(form));const data=await api('login',{method:'POST',body});state.memberships=data.memberships;state.profile=data.memberships[0].profile_id;await dashboard({me:data});}catch(error){report(error.message,true);}finally{submit.disabled=false;}};app.append(form);
}
function editRecipient(row){
 const d=modal(row?'Sửa người nhận':'Thêm người nhận'),form=el('form'),fields=el('div',undefined,'fields');
 for(const [key,label] of [['code','Mã link'],['name','Tên gọi trong lời chào'],['self','Người mời tự xưng'],['address','Người mời gọi khách'],['recipient_self','Khách tự xưng'],['recipient_address','Khách gọi người mời']])fields.append(field(label,key,row?.[key]||''));
 if(row)fields.querySelector('[name=code]').readOnly=true;
 fields.append(select('Nhóm hội thoại','dialogue_type',[['friend','Bạn bè'],['senior','Anh/chị/thầy cô'],['junior','Đàn em']],row?.dialogue_type||'friend'));
 fields.append(select('Trạng thái','active',[['true','Hoạt động'],['false','Vô hiệu hóa']],String(row?.active??true)));
 const preview=el('pre'),message=el('p','', 'status');message.setAttribute('role','status');
 const update=()=>{const data=Object.fromEntries(new FormData(form));preview.textContent=`Hello ${data.name||'…'}!\n${data.self||'…'} gọi khách: ${data.address||'…'}\nKhách: Chốt kèo luôn, ${data.recipient_self||'…'} sẽ đến!\nKhách hỏi: Còn ${data.recipient_address||'…'} sao rồi?`;};
 form.append(fields,preview);form.addEventListener('input',update);update();
 const save=el('button','Lưu thay đổi','primary');save.type='submit';form.append(save,message);form.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{const data=Object.fromEntries(new FormData(form));if(row?.active&&data.active==='false'&&!confirm('Vô hiệu hóa link và dừng ghi nhận phiên mới? Lịch sử vẫn được giữ.'))return;
 await api('save',{method:'POST',body:{...data,active:data.active==='true',...(row?{id:row.id,version:row.version}:{})}});d.close();await load({refreshSummary:true});report(row?'Đã lưu thay đổi người nhận.':'Đã thêm người nhận.',false,true);}catch(error){message.textContent=error.message;message.classList.add('error');}finally{save.disabled=false;}};d.append(form);
}
function appendHistory(container,events,flow){
 const add=(description,event)=>{
  const entry=el('article',undefined,'history-entry');entry.append(el('strong',description.title),el('small',new Intl.DateTimeFormat('vi-VN',{dateStyle:'short',timeStyle:'medium',timeZone:'Asia/Saigon'}).format(new Date(event.received_at))));
  if(description.text){const text=el('p',description.text);text.style.whiteSpace='pre-wrap';entry.append(text);}
  container.append(entry);
 };
 for(const event of events){
  if(event.type==='transition'){
   if(event.option_id)add(describeHistoryEvent(event,flow),event);
   const node=flow?.nodes?.find(n=>n.id===event.node_id);
   if(node&&!node.variants?.length&&(node.text||node.prompt))add({title:'Lời thoại khi chuyển đến',text:node.text||node.prompt},event);
   else if(!node&&!event.option_id)add({title:'Đã chuyển lời thoại',text:'Không đủ dữ liệu để khôi phục nội dung lời thoại này.'},event);
   continue;
  }
  if(event.type==='input_result')continue;
  add(describeHistoryEvent(event,flow),event);
 }
}
async function sessionDetail(sessionId,source){
 const d=modal('L\u1ecbch s\u1eed phi\u00ean'),history=el('div');let offset=0;
 const more=button('T\u1ea3i th\u00eam',load);d.append(el('p','Thời gian là lúc máy chủ ghi nhận; có thể chậm hơn khi kết nối bị gián đoạn.'),history,more);
 async function load(){more.disabled=true;try{const data=await api('session-detail',{params:{sessionId,source,offset}});if(data.historyVersion!==2)throw Error('API lịch sử chưa được cập nhật. Khởi động lại server rồi mở lại lịch sử.');if(!offset&&data.personalizationCurrent&&data.flow)history.append(el('p','Tên và xưng hô trong lời thoại dùng thông tin người nhận hiện tại; có thể khác lúc khách xem.','stats-help'));if(!offset&&data.initialEvent)appendHistory(history,[data.initialEvent],data.flow);appendHistory(history,data.events,data.flow);if(!offset&&!data.events.length)history.append(el('p','Chưa có hoạt động được ghi nhận.'));offset+=data.events.length;more.hidden=data.events.length<100;}catch(error){history.append(el('p',error.message,'error'));}finally{more.disabled=false;}}await load();
}
async function detail(row){
 const d=modal(`Hoạt động trên link · ${row.name}`),content=el('div','Đang tải…');d.append(content);
 try{const data=await api('detail',{params:{id:row.id}});content.replaceChildren();const p=progress(data.recipient);
 content.append(el('p',`Hoàn tất đầu: ${time(p.first_completed_at)} · Lần ghi nhận gần nhất: ${time(p.last_seen_at)}`),el('p','Link có thể được chuyển tiếp. Dữ liệu này không xác thực danh tính người thao tác.'));
 content.append(el('h2','Những lần mở hoặc phát lại hội thoại'),el('p','Mỗi lần bên dưới là một phiên trên link này. Bấm Home để phát lại cũng tạo phiên mới; nhiều phiên có thể do cùng một người xem. Chọn một lần để đọc lời thoại theo thời gian.'));
 if(!data.sessions.length)content.append(el('p','Chưa có lượt tương tác.'));
 for(const [index,session] of data.sessions.entries()){
  const line=el('article',undefined,'history-entry');line.append(el('strong',index===0?'Lần gần nhất':`Lần trước đó ${index}`),el('p',`Bắt đầu: ${time(session.started_at)} · Hoạt động cuối: ${time(session.last_seen_at)}`),el('p',`${session.invitation_opened?'Đã mở thiệp':'Chưa ghi nhận mở thiệp'} · ${session.completed?'Đã đến cuối hội thoại':session.last_sequence===0?'Chỉ ghi nhận mở đầu, chưa có thao tác tiếp theo':'Chưa ghi nhận đến cuối hội thoại'}`),button('Đọc hội thoại lần này',()=>sessionDetail(session.id,'recipient')));content.append(line);
 }
 }catch(error){content.textContent=error.message;}
}
async function defaultVisitorsAdmin(){
 const profile=state.profile,d=modal('Khách link mặc định · '+profile),content=el('div');
 content.append(el('p','Tên và xưng hô do khách tự khai; mỗi dòng là một lượt xem, không phải một người duy nhất. Lưu tối đa 90 ngày.'));
 const list=el('div'),status=el('p','','status'),more=button('Tải thêm lượt xem',()=>{page++;void load(false);});
 status.setAttribute('role','status');let page=0,busy=false;
 const relations={anh:'Anh',chi:'Chị',em:'Em',ban:'Bạn',thay:'Thầy'},routes={anh:'senior',chi:'senior',thay:'senior',em:'junior',ban:'friend'};
 async function load(reset){
  if(busy)return;if(reset)page=0;busy=true;more.disabled=true;status.textContent='Đang tải…';
  try{
   const data=await api('default-visitors',{profile,params:{page}});if(!d.open||profile!==state.profile)return;
   if(reset)list.replaceChildren();
   for(const row of data.rows){
    const card=el('section',undefined,'panel');
    card.append(el('strong',row.viewer_name||'—'),el('p',`Quan hệ: ${relations[row.viewer_relation]||row.viewer_relation} · Hội thoại: ${routes[row.viewer_relation]||'—'}`),el('p',`${time(row.started_at)} · Hoạt động gần nhất: ${time(row.last_seen_at)}`),el('p',`Đang ở ${row.current_node_id} · ${row.completed?'Đã hoàn tất': 'Chưa hoàn tất'} · RSVP: ${row.latest_attendance_choice||'—'}`),button('Lịch sử phiên',()=>sessionDetail(row.id,'default')));
    list.append(card);
   }
   if(reset&&!data.rows.length)list.append(el('p','Chưa có lượt xem nào gửi thông tin tên và quan hệ.'));
   more.hidden=(page+1)*50>=data.count;status.textContent=`${data.count} lượt trong 90 ngày · Trang ${page+1}`;
  }catch(error){if(d.open)status.textContent=error.message;}
  finally{busy=false;more.disabled=false;}
 }
 content.append(status,list,more);d.append(content);void load(true);
}
async function importRecipients(file){
 const d=modal('Xem trước import người nhận'),content=el('div','Đang đối chiếu…');d.append(content);
 try{
 const json=JSON.parse(await file.text());const raw=json.profiles?.[state.profile];
 const rows=raw?Object.entries(raw).map(([code,r])=>({code,name:r.name,self:r.self,address:r.address,recipient_self:r.recipientSelf,recipient_address:r.recipientAddress,dialogue_type:r.dialogueType,active:true})):json.rows||json;
 const preview=await api('import-preview',{method:'POST',body:{rows}});content.replaceChildren();
 content.append(el('p',`${preview.changes.length} thay đổi · ${preview.unchanged.length} không đổi · ${preview.absent.length} mã không có trong file (giữ nguyên).`),el('p','Import giữ trạng thái vô hiệu hóa; không xóa người vắng trong file. Xem diff trước khi áp dụng.'),el('pre',JSON.stringify(preview.changes,null,2)));
 const apply=button('Áp dụng toàn bộ thay đổi đã xem',async()=>{if(!confirm('Áp dụng các thay đổi trong bản xem trước?'))return;apply.disabled=true;try{const data=await api('import-apply',{method:'POST',body:{plan:preview.plan,signature:preview.signature}});d.close();await load({refreshSummary:true});report(`Đã áp dụng ${data.count} thay đổi.`,false,true);}catch(error){content.append(el('p',error.message,'error'));}finally{apply.disabled=false;}},'primary');apply.disabled=!preview.changes.length;content.append(apply);
 }catch(error){content.textContent=error.message;}
}
let tbody,pager,stats,anonymousStats,generation=0;
function appendSentControl(ops,row){
 if(state.role==='viewer')return;
 const control=button(row.sent_at?'Đã gửi ✓':'Đánh dấu đã gửi',async()=>{
  const profile=state.profile;
  control.disabled=true;
  try{
   await api('sent',{method:'POST',body:{id:row.id,version:row.version,sent:!row.sent_at}});
   if(state.profile!==profile)return;
   await load({refreshSummary:true});
   notify(row.sent_at?'Đã bỏ đánh dấu gửi thiệp.':'Đã đánh dấu gửi thiệp.');
  }catch(error){report(error.message,true);}
  finally{control.disabled=false;}
 });
 control.setAttribute('aria-pressed',String(Boolean(row.sent_at)));
 control.title=row.sent_at?`Đã đánh dấu lúc ${time(row.sent_at)}. Bấm để bỏ đánh dấu.`:'Chỉ đánh dấu sau khi bạn đã tự gửi link cho người nhận.';
 ops.append(control);
}
function renderSummary(counts){
 stats.replaceChildren();for(const [label,value,description] of [
 ['Người nhận',counts.total,'Tổng số mã người nhận, gồm cả link đã vô hiệu hóa.'],
 ['Đã gửi',counts.sent,'Số người nhận được admin đánh dấu đã tự gửi link; không tự tăng khi copy link hoặc khách mở thiệp.'],
 ['Chưa gửi',counts.unsent,'Số người nhận chưa được admin đánh dấu đã gửi, gồm cả link vô hiệu hóa.'],
 ['Chưa có tương tác',Math.max(0,counts.total-counts.opened),'Chưa ghi nhận hoạt động trên link; không có nghĩa khách chưa nhận hoặc đọc tin nhắn.'],
 ['Đã tương tác',counts.opened,'Số mã link đã ghi nhận hoạt động. Xem nhiều lượt vẫn chỉ tính một lần cho mỗi mã.'],
 ['Đã mở thiệp',counts.invitation,'Số mã link đã mở phần thiệp mời ít nhất một lần.'],
 ['Đã hoàn tất đầu',counts.completed,'Số mã link đã đến cuối hội thoại ít nhất một lần. Xem lại không tăng số này.'],
 ['Sẽ đến',counts.yes,'Số mã link có lựa chọn tham dự gần nhất là “Sẽ đến”.'],
 ['Chưa chắc',counts.maybe,'Số mã link có lựa chọn tham dự gần nhất là “Chưa chắc”.'],
 ['Không đến',counts.no,'Số mã link có lựa chọn tham dự gần nhất là “Không đến”.']
 ]){const box=el('div',undefined,'stat');box.append(el('strong',String(value)),el('span',label),el('p',description,'stat-help'));stats.append(box);}
 anonymousStats.replaceChildren();const anonymous=counts.anonymous||{};
 for(const [key,label,help] of [['visits','Lượt default','Số phiên truy cập link mặc định đã ghi nhận.'],['invitation','Lượt mở thiệp','Số phiên đã mở phần thiệp mời.'],['completed','Lượt hoàn tất','Số phiên đi từ đầu đến cuối hội thoại và đã mở thiệp.'],['yes','Chọn sẽ đến','Lựa chọn gần nhất trong từng phiên.'],['maybe','Chọn chưa chắc','Lựa chọn gần nhất trong từng phiên.'],['no','Chọn không đến','Lựa chọn gần nhất trong từng phiên.']]){const box=el('div',undefined,'stat');box.append(el('strong',String(anonymous[key]??0)),el('span',label),el('p',help,'stat-help'));anonymousStats.append(box);}
}
async function loadSummary(){
 const ticket=++summaryGeneration,profile=state.profile;
 summaryController?.abort();const controller=new AbortController();summaryController=controller;
 stats.setAttribute('aria-busy','true');anonymousStats.setAttribute('aria-busy','true');
 if(!stats.children.length)stats.textContent='Đang tải thống kê…';
 try {
  const counts=await api('summary',{signal:controller.signal,profile});
  if(ticket!==summaryGeneration||profile!==state.profile)return false;
  renderSummary(counts);return true;
 }catch(error){
  if(controller.signal.aborted||ticket!==summaryGeneration||profile!==state.profile)return false;
  stats.replaceChildren(el('p','Không tải được thống kê. Danh sách vẫn có thể sử dụng.','error'),button('Thử lại thống kê',()=>void loadSummary()));
  anonymousStats.replaceChildren();notify(error.message,true);return false;
 }finally{if(ticket===summaryGeneration&&profile===state.profile){stats.removeAttribute('aria-busy');anonymousStats.removeAttribute('aria-busy');}}
}
async function loadRecipients(){
 const ticket=++generation,profile=state.profile;
 listController?.abort();const controller=new AbortController();listController=controller;
 report('Đang tải danh sách…');
 tbody.replaceChildren();pager.replaceChildren();
 try {
  const params={page:state.page,search:state.search,kind:state.kind,active:state.active,stage:state.stage,attendance:state.attendance,sent:state.sent,source:state.source,combined:true};
  const key=JSON.stringify([profile,params]),cached=recipientCache.get(key);
  const data=cached&&Date.now()-cached.at<30000?cached.data:await api('recipients',{signal:controller.signal,profile,params});
  if(ticket!==generation||profile!==state.profile)return false;
  if(data.combined!==true)throw Error('Máy chủ admin đang chạy phiên bản cũ. Hãy khởi động lại máy chủ rồi tải lại trang.');
  if(!cached||data!==cached.data){recipientCache.set(key,{at:Date.now(),data});if(recipientCache.size>20)recipientCache.delete(recipientCache.keys().next().value);}
  state.role=data.role;
 tbody.replaceChildren();for(const row of data.rows){
 if(row.source==='default'){
  const relations={anh:'Anh',chi:'Chị',em:'Em',ban:'Bạn',thay:'Thầy'},groups={anh:'senior',chi:'senior',thay:'senior',em:'junior',ban:'friend'};
  const tr=el('tr'),name=el('td'),ops=el('td');name.append(el('strong',row.viewer_name||'—'),el('small',`Tự khai · ${relations[row.viewer_relation]||row.viewer_relation}`));
  ops.append(button('Lịch sử',()=>sessionDetail(row.id,'default')));
  tr.append(name,el('td',groups[row.viewer_relation]||'—'),el('td','Link mặc định'),el('td',row.completed?'Đã hoàn tất':row.invitation_opened?'Đã mở thiệp':'Đang xem'),el('td',row.latest_attendance_choice||'—'),el('td',time(row.last_seen_at)),ops);tbody.append(tr);continue;
 }
 const p=progress(row),tr=el('tr'),name=el('td');name.append(el('strong',row.name),el('small',row.code));const tag=el('td');tag.append(el('span',row.active?'Hoạt động':'Vô hiệu hóa',`tag ${row.active?'':'muted'}`));const ops=el('td');ops.append(button('Lịch sử',()=>detail(row)),button('Copy link',async()=>{try{await navigator.clipboard.writeText(link(row));report(`Đã copy link của ${row.name}.`,false,true);}catch{const d=modal('Không thể tự copy link');d.append(el('p','Chọn và sao chép đường dẫn bên dưới:'));const input=el('input');input.value=link(row);input.readOnly=true;input.setAttribute('aria-label','Link người nhận');d.append(input);input.focus();input.select();notify('Trình duyệt không cho phép copy tự động. Hãy sao chép link trong hộp thoại.',true);}}));if(state.role!=='viewer')ops.append(button('Sửa',()=>editRecipient(row)));
 appendSentControl(ops,row);tag.append(el('small',row.sent_at?'\u0110\u00e3 g\u1eedi':'Ch\u01b0a g\u1eedi'));tr.append(name,el('td',row.dialogue_type),tag,el('td',p.first_completed_at?'Đã hoàn tất':p.first_invitation_opened_at?'Đã mở thiệp':p.first_opened_at?'Đang xem':'Chưa có tương tác'),el('td',p.latest_attendance_choice||'—'),el('td',time(p.last_seen_at)),ops);tbody.append(tr);}
 if(!data.rows.length){const tr=el('tr'),td=el('td','Không có người nhận phù hợp.','empty');td.colSpan=7;tr.append(td);tbody.append(tr);}
 pager.replaceChildren();const previous=button('Trước',()=>{state.page--;void load();}),next=button('Sau',()=>{state.page++;void load();});previous.disabled=state.page===0;next.disabled=(state.page+1)*50>=data.count;pager.append(previous,el('span',`${data.count} kết quả · Trang ${state.page+1}`),next);report(`Cập nhật lúc ${time(new Date())}. Các mốc mở thiệp/hoàn tất có thể chồng nhau.`);
  return true;
 }catch(error){if(!controller.signal.aborted&&ticket===generation&&profile===state.profile)report(error.message,true);return false;}
}
async function load({announce=false,refreshSummary=false}={}){
 if(refreshSummary)recipientCache.clear();
 const profile=state.profile;
 const results=await Promise.all([loadRecipients(),refreshSummary?loadSummary():Promise.resolve(true)]);
 if(announce&&profile===state.profile&&results.every(Boolean))notify('Đã tải lại dữ liệu.');
}

async function dashboard({me:provided}={}){
 cancelLoads();const ticket=dashboardGeneration;
 const me=provided||await api('me');if(ticket!==dashboardGeneration)return;
 accountInfo=me;state.memberships=me.memberships;
 if(activeAccount!==me.email) {state.profile=me.memberships[0].profile_id;activeAccount=me.email;state.page=0;}
 if(!me.memberships.some(m=>m.profile_id===state.profile))state.profile=me.memberships[0].profile_id;
 app.replaceChildren();app.removeAttribute('aria-busy');const bar=el('header',undefined,'bar'),heading=el('div');heading.append(el('h1','Graduation · Quản trị'),el('p','Người nhận & hoạt động trên link'));const controls=el('div',undefined,'actions');
 const profile=select('Website','profile',me.memberships.map(m=>[m.profile_id,m.profile_id==='huy'?'Hy':'Lina']),state.profile);profile.querySelector('select').onchange=async e=>{state.profile=e.target.value;try{localStorage.setItem('grad-admin-profile',state.profile);}catch{}state.page=0;await dashboard({me:accountInfo});};
 controls.append(profile,button('Tải lại',async function(){this.disabled=true;this.setAttribute('aria-busy','true');try{await load({announce:true,refreshSummary:true});}finally{this.disabled=false;this.removeAttribute('aria-busy');}}),button('Đăng xuất',async()=>{try{await api('logout',{method:'POST',body:{}});login();notify('Đã đăng xuất.');}catch(error){report(error.message,true);}}));bar.append(heading,controls);app.append(bar);
 if(!me.trackingEnabled)app.append(el('p','Ghi nhận tương tác đang tắt. Quản lý người nhận vẫn hoạt động; số liệu chỉ phản ánh các lần đã ghi trước đó.','notice'));
 stats=el('section',undefined,'stats');stats.setAttribute('aria-label','Tổng quan');app.append(stats,el('p','Các số trên tính theo mã người nhận của toàn bộ website đang chọn, không theo bộ lọc bên dưới. Các mốc tương tác, mở thiệp và hoàn tất có thể chồng nhau nên không cộng lại. Lựa chọn tham dự là câu trả lời gần nhất trên link, không xác nhận khách thực tế có mặt; link có thể được chuyển tiếp.','stats-help'));
 anonymousStats=el('section',undefined,'stats');anonymousStats.setAttribute('aria-label','Thống kê link mặc định');app.append(el('h2','Link mặc định · Thống kê lượt xem trong 90 ngày'),anonymousStats,el('p','Tính riêng theo phiên của website đang chọn; không cộng vào người nhận hoặc khách sẽ đến phía trên. Tải lại cùng tab tiếp tục phiên; Home tạo phiên mới, tab mới hoặc phiên hết hạn có thể được tính thêm. Đây không phải số người duy nhất. Tên và xưng hô của khách link mặc định trong bảng do người xem tự khai; không thu IP. Câu tự nhập cũng được lưu 90 ngày.','stats-help'));
 const panel=el('section',undefined,'panel'),filters=el('form',undefined,'filters');const search=field('Tìm tên','search',state.search);search.querySelector('input').required=false;
 const kind=select('Nhóm','kind',[['','Tất cả'],['friend','Bạn bè'],['senior','Senior'],['junior','Junior']],state.kind),active=select('Trạng thái','active',[['','Tất cả'],['true','Hoạt động'],['false','Vô hiệu hóa']],state.active),stage=select('Tiến trình','stage',[['','Tất cả'],['unopened','Chưa tương tác'],['opened','Đã tương tác'],['invitation','Đã mở thiệp'],['completed','Đã hoàn tất']],state.stage);
 const attendance=select('Tham dự','attendance',[['','Tất cả'],['yes','Sẽ đến'],['maybe','Chưa chắc'],['no','Không đến']],state.attendance);
 const sent=select('Gửi thiệp','sent',[['','Tất cả'],['true','Đã gửi'],['false','Chưa gửi']],state.sent);
 const source=select('Loại link','source',[['','Tất cả'],['recipient','Cá nhân'],['default','Mặc định']],state.source);
 const filter=el('button','Lọc');filter.type='submit';filters.append(search,source,kind,active,stage,attendance,sent,filter);const applyFilters=()=>{clearTimeout(filterTimer);Object.assign(state,Object.fromEntries(new FormData(filters)),{page:0});void load();};
 filters.onsubmit=e=>{e.preventDefault();applyFilters();};
 filters.addEventListener('change',e=>{if(e.target.matches('select'))applyFilters();});
 const searchInput=search.querySelector('input');
 searchInput.addEventListener('input',()=>{clearTimeout(filterTimer);generation++;listController?.abort();report('Đang chờ tìm tên…');filterTimer=setTimeout(applyFilters,300);});
 const actions=el('div',undefined,'actions');actions.append(button('Lời chúc',wishesAdmin));const role=me.memberships.find(m=>m.profile_id===state.profile)?.role;
 if(role!=='viewer'){
  actions.append(button('Thêm người nhận',()=>editRecipient(null),'primary'));
  const upload=el('input');upload.type='file';upload.accept='.json,application/json';upload.hidden=true;upload.onchange=()=>{if(upload.files[0])void importRecipients(upload.files[0]);upload.value='';};actions.append(button('Import JSON từ Excel',()=>upload.click()),upload);
 }
 actions.append(button('Nhật ký admin',auditAdmin));
 if(role==='owner')actions.append(button('Quyền admin',()=>{const d=modal('Phân quyền tài khoản đã có trong Auth'),form=el('form');form.append(field('User UUID từ Supabase Auth','userId'),select('Quyền trong website này','role',[['viewer','Chỉ xem'],['editor','Quản lý người nhận'],['owner','Chủ sở hữu'],['none','Thu hồi quyền']],'viewer'));const save=el('button','Cập nhật quyền','primary');save.type='submit';const msg=el('p','', 'status');form.append(save,msg);form.onsubmit=async e=>{e.preventDefault();save.disabled=true;try{await api('membership',{method:'POST',body:Object.fromEntries(new FormData(form))});d.close();await dashboard();}catch(error){msg.textContent=error.message;}finally{save.disabled=false;}};d.append(form);}));
 const table=el('table'),head=el('thead'),tr=el('tr');for(const title of ['Tên / mã','Nhóm','Link','Tiến trình','Lựa chọn','Gần nhất','Thao tác'])tr.append(el('th',title));head.append(tr);tbody=el('tbody');table.append(head,tbody);const scroll=el('div',undefined,'table-scroll');scroll.append(table);pager=el('div',undefined,'pager');status=el('p','', 'status');status.setAttribute('role','status');panel.append(filters,el('hr'),actions,el('p','Lượt link mặc định hiện trước, mỗi dòng là một lượt xem. Bộ lọc trạng thái và gửi thiệp chỉ áp dụng cho link cá nhân.','stats-help'),scroll,pager,status);app.append(panel);await load({refreshSummary:true});
}
try{await dashboard();}catch{login();}
