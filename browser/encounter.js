'use strict';
// Local, tab-scoped transfer only. No new game rules or remote persistence.
(function(root){
 const KEY='derry-story-v3';
 const outcomes={chess:['won','lost','draw','bounded','left'],cards:['won','lost','draw','left']};
 function read(storage){try{return JSON.parse(storage.getItem(KEY)||'null');}catch{return null;}}
 function valid(snapshot,kind,token){const p=snapshot&&snapshot.pending;return !!(p&&outcomes[kind]&&p.kind===kind&&p.token===token&&typeof token==='string'&&token.length>0&&!p.result);}
 function resolved(snapshot,kind){const p=snapshot&&snapshot.pending;return p&&p.kind===kind&&outcomes[kind].includes(p.result)?p.result:'left';}
 function record(storage,kind,token,result){
  const s=read(storage);if(!valid(s,kind,token)||!outcomes[kind].includes(result))return false;
  try{s.pending.result=result;storage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}
 }
 const api={KEY,read,valid,resolved,record};
 if(typeof module==='object'&&module.exports){module.exports=api;return;}
 root.EncounterTransfer=api;
 const kind=document.body.dataset.game;if(!kind)return;
 const params=new URLSearchParams(location.search),token=params.get('encounter');
 let storage=null;try{storage=sessionStorage;}catch{}
 const pending=params.has('encounter'),active=pending&&valid(read(storage),kind,token);
 const $=id=>document.getElementById(id);
 if(pending&&!active){$('game-unavailable').hidden=false;$('game-error').textContent='This encounter is no longer active in this tab. Return to the chapter or start a separate practice match.';root.EncounterPage={ready:false};return;}
 $('game-shell').hidden=false;$('practice-back').hidden=active;
 $('game-mode').textContent=active?'DERRY · STORY ENCOUNTER':'STANDALONE PRACTICE';
 $('mode-note').textContent=active?(kind==='chess'?'Three resolved turns, an engine result, or leave. Three turns is not a win.':'Complete the hand or leave at any time.')+' Refreshing restarts the game.':'Play independently of the story. No story progress is changed.';
 function complete(result){if(!active)return false;if(!record(storage,kind,token,result))return false;location.replace('./index.html#chapter');return true;}
 root.EncounterPage={ready:true,story:active,complete};
 if(active)document.querySelector('.wordmark').addEventListener('click',e=>{e.preventDefault();$(kind==='chess'?'finish':'card-leave').click();});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
})(typeof window!=='undefined'?window:globalThis);
