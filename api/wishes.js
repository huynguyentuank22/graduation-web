import { endpoint, sameOrigin, fail, profileId } from '../server/http.js';
import { supabaseClient } from '../server/supabase.js';
import { wishesEnabled,wishBody,wishHash,wishSource,wishPage,pageWishes,wishRpc } from '../server/wishes.js';
import { recipientContext } from '../server/recipients.js';
import { defaultVisitorContext,recipientCodePattern } from '../src/dialogue/personalization.js';

export default endpoint(async(req,res)=>{
  if(!wishesEnabled())fail(503,'Guestbook unavailable');
  const url=new URL(req.url,'http://local'),profile=profileId(),db=supabaseClient();
  if(!['huy','lina'].includes(profile))fail(503,'Invalid profile');
  if(req.method==='GET'){
    const page=wishPage(url);
    await wishRpc(db,'invitation_wish_limit',{p_profile:profile,p_source:wishSource(req),p_bucket:'read'});
    const rows=await wishRpc(db,'invitation_wish_list',{p_profile:profile,p_limit:page.limit+1,p_time:page.time,p_id:page.id});
    return res.json(pageWishes(rows,page.limit));
  }
  if(!['POST','PATCH'].includes(req.method))fail(405,'Method not allowed');
  sameOrigin(req);
  if(url.searchParams.has('action')&&url.searchParams.get('action')!=='mine')fail(400,'Unknown action');
  const action=req.method==='PATCH'?'edit':url.searchParams.get('action')==='mine'?'mine':'create';
  const body=wishBody(req,action),args={p_profile:profile,p_hash:wishHash(body.editToken),p_source:wishSource(req)};
  if(action==='mine')return res.json(await wishRpc(db,'invitation_wish_mine',{...args,p_id:body.id}));
  Object.assign(args,{p_message:body.message,p_anonymous:body.anonymous,p_name:body.displayName,p_color:body.color});
  if(action==='create'){
    let sender=null;
    if(body.sender!==undefined){
      const s=body.sender;if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).some(k=>!['code','name','relation'].includes(k))||typeof s.code!=='string'||s.code.length>100||!recipientCodePattern.test(s.code))fail(400,'Invalid sender');
      if(s.code==='default'){
        let context;try{context=defaultVisitorContext(profile,{name:s.name,relation:s.relation});}catch{fail(400,'Invalid sender');}
        if(!context.viewerName)fail(400,'Invalid sender');sender={source:'default',name:context.viewerName,relation:context.viewerRelation};
      }else{
        const context=await recipientContext(`?to=${encodeURIComponent(s.code)}`,profile,db);
        if(context.recipientKey==='default')fail(400,'Invalid sender');
        sender={source:'recipient',name:context.tokens.name,recipientCode:context.recipientKey,relation:context.tokens.address};
      }
    }
    return res.json(await wishRpc(db,sender?'invitation_wish_create_with_sender':'invitation_wish_create',{...args,p_nonce:body.clientNonce,...(sender?{p_sender:sender}:{})}));
  }
  return res.json(await wishRpc(db,'invitation_wish_edit',{...args,p_id:body.id,p_version:body.version}));
});
