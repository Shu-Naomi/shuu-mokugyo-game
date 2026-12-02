const currentScripts = require('./fixtures/current-game-scripts.cjs');
// Run after merging: compare the deployed runtime with this exact checkout.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),base='https://shu-naomi.github.io/shuu-mokugyo-game/nushi-tsuri/';
const files=['index.html','offshore-island.js','pet-notebook.js',currentScripts.file('aquarium-mutations'),currentScripts.file('pet-life-ui'),'pet-life.css','sw.js',currentScripts.file('pet-life'),currentScripts.file('aquarium-life'),currentScripts.file('fish-art'),'save-slots.js','compact-ui.js','assets/aquarium-funa-gold-v251-8.png','assets/aquarium-koi-gold-v252-9.png','assets/aquarium-namazu-albino-v252-12.png','assets/aquarium-medaka-gold-v252-13.png','assets/aquarium-unagi-albino-v252-14.png','assets/aquarium-dojo-albino-v252-15.png','assets/aquarium-madai-blue-v252-21.png','assets/aquarium-kamatsuka-albino-v252-22.png','assets/aquarium-raigyo-albino-v252-23.png','assets/aquarium-tanago-gold-v252-24.png','assets/fish-oomejirozame-252-111.webp','assets/fish-oomejirozame-orange-252-111.webp'];
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
(async()=>{
 const expected=new Map(files.map(file=>[file,sha(fs.readFileSync(path.join(root,file)))])),pending=new Set(files),matched=[];
 const deadline=Date.now()+6*60*1000;
 while(pending.size&&Date.now()<deadline){
  for(const file of [...pending])try{
   const url=new URL(file,base);url.searchParams.set('mutation-source',process.env.GITHUB_SHA||expected.get(file));
   const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(15000)});
   if(response.ok&&sha(Buffer.from(await response.arrayBuffer()))===expected.get(file)){
    pending.delete(file);matched.push({file,sha256:expected.get(file)});console.log('PUBLIC_SOURCE_MATCH '+file+' '+expected.get(file));
   }
  }catch(error){console.log('PUBLIC_SOURCE_WAIT '+file+' '+error.name);}
  if(pending.size)await new Promise(resolve=>setTimeout(resolve,10000));
 }
 const directory=path.join(__dirname,'aquarium-mutation-evidence');fs.mkdirSync(directory,{recursive:true});
 fs.writeFileSync(path.join(directory,'public-source.json'),JSON.stringify({commit:process.env.GITHUB_SHA,matched,pending:[...pending]},null,2));
 assert.equal(pending.size,0,'published files did not yet match: '+[...pending].join(', '));console.log('AQUARIUM_MUTATION_PUBLIC_SOURCE_PASS '+matched.length);
})().catch(error=>{console.error(error);process.exitCode=1;});
