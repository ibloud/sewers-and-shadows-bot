'use strict';
(()=>{
 const page=window.EncounterPage;if(!page?.ready)return;
 const $=id=>document.getElementById(id);let match=null,selected='',busy=false;
 const cardName=card=>card.replace('♠',' of spades').replace('♥',' of hearts').replace('♦',' of diamonds').replace('♣',' of clubs');
 function addArt(host,source){if(!source)return;const img=document.createElement('img');img.className='card-illustration';img.alt='';img.decoding='async';img.addEventListener('error',()=>img.remove(),{once:true});img.src=source;host.append(img);}
 function addFace(host,card){const source=window.FloatCardsArt?.path(card);const fallback=()=>{if(host.classList.contains('card-fallback'))return;host.classList.add('card-fallback');const label=document.createElement('span');label.className='card-rank-label';label.textContent=card;host.append(label);};if(!source){fallback();return;}const img=document.createElement('img');img.className='card-illustration';img.alt='';img.decoding='async';img.addEventListener('error',()=>{img.remove();fallback();},{once:true});host.append(img);img.src=source;}
 const outcome=()=>match.game.status==='won-w'?'won':match.game.status==='won-b'?'lost':match.game.status==='draw'?'draw':'left';
 function updateSelection(){ $('card-choice').value=selected;$('card-confirm').disabled=busy||match.closed||!selected;for(const b of $('card-hand').children)b.setAttribute('aria-pressed',String(b.dataset.card===selected)); }
 function returnStory(){if(!page.complete(outcome()))$('cards-status').textContent='Unable to save the encounter result. Retry Return to story.'; }
 function render(){
  $('card-choice').replaceChildren();const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='Choose a card';$('card-choice').append(placeholder);
  for(const card of match.game.handFor('w')){const o=document.createElement('option');o.value=card;o.textContent=card.replace('♠',' of spades').replace('♥',' of hearts').replace('♦',' of diamonds').replace('♣',' of clubs');$('card-choice').append(o);}
  $('card-choice').value=selected;$('card-choice').disabled=busy||match.closed;$('card-confirm').disabled=busy||match.closed||!selected;$('card-leave').disabled=busy||(!page.story&&match.closed);$('card-restart').disabled=busy;
  $('card-return').hidden=!page.story||!match.closed;
  $('card-hand').replaceChildren();for(const card of match.game.handFor('w')){const b=document.createElement('button');b.type='button';b.className='card-face'+(/[♥♦]/.test(card)?' red-suit':'');b.dataset.card=card;addFace(b,card);b.setAttribute('aria-label',cardName(card));b.disabled=busy||match.closed;b.addEventListener('click',()=>{selected=card;updateSelection();});$('card-hand').append(b);}updateSelection();
  $('cards-status').textContent=`Violet: ${match.game.rp.w} RP. Pennywise: ${match.game.rp.b} RP. `+(match.closed?`Finished: ${match.game.status==='won-w'?'Violet wins':match.game.status==='won-b'?'Pennywise wins':match.game.status==='draw'?'draw':'left — no winner'}. ${page.story?'Return to the story.':'Restart practice to play again.'}`:`Round ${match.round}. Pennywise’s card is committed and hidden.`);
  const opponent=$('opponent-commitment');opponent.replaceChildren();opponent.hidden=match.closed;if(!match.closed){addArt(opponent,window.FloatCardsArt?.back);const label=document.createElement('span');label.textContent='Opponent card committed · hidden';opponent.append(label);}
  const reveal=$('card-last-reveal');reveal.replaceChildren();reveal.hidden=!match.log.length;if(match.log.length){const latest=match.log[match.log.length-1];for(const [who,card] of [['Violet',latest.a],['Pennywise',latest.b]]){const figure=document.createElement('figure');figure.className='card-reveal-face';addArt(figure,window.FloatCardsArt?.path(card));const caption=document.createElement('figcaption');caption.textContent=who+' · '+cardName(card);figure.append(caption);reveal.append(figure);}}
  $('card-log').replaceChildren();for(const r of match.log){const li=document.createElement('li');li.textContent=`Round ${r.round}: Violet ${r.a}; Pennywise ${r.b}. ${r.winner==='w'?'Violet wins the round':r.winner==='b'?'Pennywise wins the round':'Tie — no damage'}. RP after reveal: Violet ${r.rp.w}, Pennywise ${r.rp.b}.`;$('card-log').append(li);}
 }
 function restart(){match=new window.FloatCardsPreview.CardsMatch();selected='';busy=false;render();}
 $('card-leave').textContent=page.story?'Return to story':'End match';$('card-restart').hidden=page.story;$('card-restart').addEventListener('click',restart);restart();
 $('card-choice').addEventListener('change',()=>{selected=match.game.handFor('w').includes($('card-choice').value)?$('card-choice').value:'';updateSelection();});
 $('card-confirm').addEventListener('click',()=>{
  if(busy||!selected||match.closed)return;const card=selected,round=match.round;busy=true;render();
  requestAnimationFrame(()=>{const result=match.play(card,round);selected='';busy=false;render();if(!result.ok)$('cards-status').textContent=result.reason;(match.closed?(page.story?$('card-return'):$('card-restart')):$('card-choice')).focus();});
 });
 $('card-leave').addEventListener('click',()=>{if(busy)return;if(!match.closed)match.leave();render();if(page.story)returnStory();});
 $('card-return').addEventListener('click',()=>{if(match.closed&&page.story)returnStory();});
})();
