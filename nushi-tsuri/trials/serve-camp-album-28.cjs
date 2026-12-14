'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{build}=require('./build-camp-album-28.cjs');
const root=path.resolve(__dirname,'..'),{html,rest}=build(root);
const mime={'.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.json':'application/json'};
const server=http.createServer((req,res)=>{try{
 const url=new URL(req.url,'http://127.0.0.1');
 const send=(body,type)=>{res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});res.end(body);};
 if(url.pathname==='/seed-only')return send('<!doctype html><title>Trial fixture</title>','text/html; charset=utf-8');
 if(url.pathname==='/nushi-tsuri/camp-album-28-preview.html')return send(html,'text/html; charset=utf-8');
 if(url.pathname==='/nushi-tsuri/timed-rest.js')return send(rest,mime['.js']);
 if(!url.pathname.startsWith('/nushi-tsuri/'))throw Error('route');
 const f=path.resolve(root,decodeURIComponent(url.pathname.slice('/nushi-tsuri/'.length))),ext=path.extname(f);
 if(!f.startsWith(root+path.sep)||!mime[ext]||path.basename(f)==='sw.js'||!fs.statSync(f).isFile())throw Error('route');
 res.writeHead(200,{'Content-Type':mime[ext],'Cache-Control':'no-store'});fs.createReadStream(f).pipe(res);
 }catch(_){res.writeHead(404);res.end();}});
module.exports=server;
if(require.main===module)server.listen(Number(process.env.PORT)||0,'127.0.0.1',()=>console.log('Local isolated trial: http://127.0.0.1:'+server.address().port+'/nushi-tsuri/camp-album-28-preview.html'));
