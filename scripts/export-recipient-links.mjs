import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readRecipientRegistry, resolveRecipient } from '../server/recipient-context.js';

export function recipientLinks(registry, bases) {
  const rows=[];
  for(const [profile,base] of Object.entries(bases)) {
    if(!['huy','lina'].includes(profile)) throw Error('Unknown profile');
    const url=new URL(base);
    if(url.protocol!=='https:' || url.username || url.password || url.search || url.hash) throw Error('Use a confirmed HTTPS profile base URL without query or hash');
    const recipients=registry?.profiles?.[profile];
    if(!recipients || !Object.keys(recipients).length) throw Error('Recipient registry is missing for selected profile');
    for(const [code,person] of Object.entries(recipients)) {
      const link=new URL(url); link.searchParams.set('to',code);
      const resolved=resolveRecipient(link.search,profile,()=>registry);
      if(resolved.recipientKey!==code) throw Error('A recipient row cannot be resolved; no links exported');
      rows.push({profile,code,name:person.name,dialogueType:person.dialogueType,url:link.href});
    }
  }
  if(!rows.length) throw Error('Supply at least one confirmed profile domain');
  return rows;
}

export function linksCsv(rows) {
  const cell=value=>{
    let text=String(value);
    if(/^[\s]*[=+\-@]/.test(text)) text="'"+text;
    return `"${text.replaceAll('"','""')}"`;
  };
  return '\uFEFF'+[['profile','code','name','dialogueType','url'],...rows.map(r=>[r.profile,r.code,r.name,r.dialogueType,r.url])].map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2),bases={};
  for(let i=0;i<args.length;i+=2) {
    if(!['--huy-base','--lina-base'].includes(args[i]) || !args[i+1]) throw Error('Usage: --huy-base https://confirmed-domain --lina-base https://confirmed-domain');
    bases[args[i].slice(2,-5)]=args[i+1];
  }
  const rows=recipientLinks(readRecipientRegistry(),bases);
  const directory=new URL('../private/',import.meta.url); await mkdir(directory,{recursive:true});
  for(const profile of Object.keys(bases)) {
    const selected=rows.filter(row=>row.profile===profile);
    await writeFile(new URL(`recipient-links-${profile}.json`,directory),JSON.stringify(selected,null,2)+'\n');
    await writeFile(new URL(`recipient-links-${profile}.csv`,directory),linksCsv(selected));
  }
  console.log(`Exported ${rows.length} private links. No messages sent.`);
}
