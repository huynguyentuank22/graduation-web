import http from 'node:http';
import { readProfileData } from '../server/profile.js';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import handler from '../api/dialogue/route.js';
import contextHandler from '../api/invitation-context.js';
import adminHandler from '../api/admin.js';
import interactionHandler from '../api/interaction.js';
import wishesHandler from '../api/wishes.js';
const root=process.cwd();
const port=Number(process.env.PORT||8000);
if(!Number.isInteger(port)||port<1||port>65535) throw new Error('PORT must be an integer from 1 to 65535');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.woff2':'font/woff2'};
http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(['/api/admin','/api/interaction','/api/wishes'].includes(url.pathname)) {
    let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>64000){res.writeHead(413);res.end();return;}}
    req.body=body;res.status=n=>{res.statusCode=n;return res;};res.json=data=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data));};
    await (url.pathname==='/api/admin'?adminHandler:url.pathname==='/api/wishes'?wishesHandler:interactionHandler)(req,res);return;
  }
  if(url.pathname==='/api/invitation-context') {
    res.status=n=>{res.statusCode=n;return res;};res.json=data=>{res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data));};
    contextHandler(req,res);return;
  }
  if(url.pathname==='/api/dialogue/route') {
    let body='';
    for await(const chunk of req) {body+=chunk;if(Buffer.byteLength(body)>4096){res.writeHead(413);res.end();return;}}
    req.body=body; res.status=n=>{res.statusCode=n;return res;};res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data));};
    try {await handler(req,res);}catch{res.status(500).json({error:'request'});}return;
  }
  if (url.pathname.startsWith('/src/data/')) {
    try {res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(readProfileData(url.pathname.slice('/src/data/'.length))));} catch {res.writeHead(404);res.end();}return;
  }
  const file=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':['/admin','/admin/'].includes(url.pathname)?'/admin.html':url.pathname));
  if(!file.startsWith(root+path.sep)||/(^|[/\\])\./.test(path.relative(root,file))||!['index.html','admin.html','src','public'].includes(path.relative(root,file).split(path.sep)[0])){res.writeHead(404);res.end();return;}
  try {const data=await readFile(file);res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(data);}catch{res.writeHead(404);res.end();}
}).listen(port,'127.0.0.1',()=>console.log(`Local site: http://127.0.0.1:${port}`));
