'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),bridge=require('../browser/encounter.js');
function storage(kind){let value=JSON.stringify({ink:'unchanged',pending:{kind,token:'abc'}});return {getItem:()=>value,setItem:(_,next)=>{value=next;}};}
for(const kind of ['chess','cards'])test(kind+' result belongs only to the matching encounter',()=>{const s=storage(kind);assert.equal(bridge.valid(bridge.read(s),kind,'abc'),true);assert.equal(bridge.record(s,kind,'wrong','won'),false);assert.equal(bridge.record(s,kind,'abc','bogus'),false);assert.equal(bridge.record(s,kind,'abc','lost'),true);assert.equal(bridge.resolved(bridge.read(s),kind),'lost');assert.equal(bridge.read(s).ink,'unchanged');assert.equal(bridge.record(s,kind,'abc','won'),false);});
test('abandonment never fabricates an engine outcome',()=>{const s=storage('chess');assert.equal(bridge.resolved(bridge.read(s),'chess'),'left');assert.equal(bridge.resolved(bridge.read(s),'cards'),'left');assert.equal(bridge.record(s,'cards','abc','bounded'),false);});
test('storage failure does not authorize a return',()=>{const s=storage('chess');s.setItem=()=>{throw Error('blocked');};assert.equal(bridge.record(s,'chess','abc','won'),false);});

test('dedicated routes load their own scripts, not the story or other game',()=>{
 const fs=require('node:fs');
 const index=fs.readFileSync('browser/index.html','utf8');
 assert.ok(!index.includes('id="play"')&&!index.includes('id="cards"'));
 for(const [kind,script,other] of [['chess','app.js','cards.js'],['cards','cards.js','app.js']]){
   const route='float-'+kind+'.html',page=fs.readFileSync('browser/'+route,'utf8');
   assert.ok(index.includes('./'+route));assert.ok(page.includes('data-game="'+kind+'"'));
   assert.ok(page.includes('./encounter.js?')&&page.includes('./game.js?')&&page.includes('./'+script+'?'));
   assert.ok(!page.includes('./chapter.js?')&&!page.includes('./'+other+'?'));
   assert.ok(fs.readFileSync('scripts/build.js','utf8').includes(route));
   assert.ok(fs.readFileSync('scripts/preview.js','utf8').includes(route));
 }
});

test('chess rules belong on the dedicated game page only',()=>{
 const fs=require('node:fs');
 const story=fs.readFileSync('browser/index.html','utf8');
 const chess=fs.readFileSync('browser/float-chess.html','utf8');
 assert.ok(!story.includes('id="help"'));
 assert.ok(!story.includes('href="#help"'));
 assert.ok(!story.includes('Feeding Frenzy'));
 assert.ok(chess.includes('id="help"')&&chess.includes('Feeding Frenzy'));
 assert.ok(chess.includes('Input &amp; rules'));
 assert.ok(story.includes('02 / OPTIONAL PORTFOLIO EXERCISE'));
});
