'use strict';
(() => {
  const $=id=>document.getElementById(id);
  let story=new inkjs.Story(window.DERRY_STORY), cachedText=[], cachedItem='', cachedScene='entry';
  const save=()=>{try{sessionStorage.setItem('derry-story-v3',JSON.stringify({ink:story.state.ToJson(),text:cachedText,item:cachedItem,scene:cachedScene}));}catch{}};
  // Restore story choices, never infer an engine result from saved presentation.
  try { const saved=sessionStorage.getItem('derry-story-v3');if(saved){const snapshot=JSON.parse(saved);story.state.LoadJson(snapshot.ink);cachedText=snapshot.text||[];cachedItem=snapshot.item||'';cachedScene=snapshot.scene||'entry';if(story.variablesState.$('cards_entered')&&!story.variablesState.$('cards_result')){story.variablesState.$('cards_result','left');story.ChoosePathString('cards_return');}else if(story.variablesState.$('encounter')&&!story.variablesState.$('result')){story.variablesState.$('result','left');story.ChoosePathString('return_scene');}}} catch {story=new inkjs.Story(window.DERRY_STORY);}

  // Original prop-only blocking sketches; not character likenesses or final art.
  const sketches={
    entry:['A shuttered shop window reflects a balloon and an arrow.','<rect x="36" y="24" width="248" height="124" fill="#253737" stroke="#998b77"/><path d="M36 66H284M36 106H284M160 24V148" stroke="#998b77"/><ellipse cx="212" cy="67" rx="18" ry="26" fill="#a95158"/><path d="M212 93v25M63 112h52l-10-9m10 9l-10 9" stroke="#d7bd8a" fill="none" stroke-width="3"/>'],
    street:['Two route marks: an arrow beneath an arch, and a balloon reflection.','<path d="M30 150V82Q80 22 130 82V150M190 150V82Q240 22 290 82V150" fill="#263435" stroke="#a29a83" stroke-width="3"/><path d="M53 106h54l-12-10m12 10l-12 10" stroke="#e2c087" stroke-width="4" fill="none"/><ellipse cx="240" cy="95" rx="17" ry="27" fill="#a95158"/>'],
    false_lead:['An arch ends at a wall; a red balloon reflection hangs in the empty space.','<path d="M70 153V85Q160 5 250 85V153" fill="#343638" stroke="#a29a83" stroke-width="4"/><path d="M70 105H250M70 133H250M130 105V133M190 105V133" stroke="#66605a"/><ellipse cx="160" cy="80" rx="21" ry="32" fill="#a95158"/><path d="M160 112q-8 20 0 35" stroke="#d8bcb0" fill="none"/>'],
    below:['A candle beside two marks and an open journal.','<path d="M24 145H296" stroke="#a29a83"/><rect x="48" y="83" width="40" height="60" rx="5" fill="#d8c9aa"/><path d="M68 81Q47 62 68 38Q92 65 68 81" fill="#e8ac63"/><path d="M119 110L180 100L242 112V144L180 132L119 144Z" fill="#c8b69a" stroke="#d7bd8a"/><path d="M180 100v32" stroke="#57433f"/><ellipse cx="246" cy="54" rx="12" ry="18" fill="#a95158"/>'],
    deduction:['A journal compares two route marks.','<rect x="26" y="30" width="268" height="120" rx="7" fill="#cbb99d"/><path d="M160 30V150M50 107V85Q92 44 134 85V107" stroke="#52463f" stroke-width="3" fill="none"/><path d="M62 98h55l-12-9m12 9l-12 9" stroke="#52463f" stroke-width="3" fill="none"/><ellipse cx="224" cy="85" rx="22" ry="32" fill="#a95158"/>'],
    discovery:['The open passage reveals a table; the way back remains open.','<path d="M44 150V77Q160 0 276 77V150" fill="#3b4941" stroke="#a29a83" stroke-width="4"/><ellipse cx="160" cy="114" rx="66" ry="18" fill="#c8b69a"/><path d="M105 114V153M215 114V153" stroke="#c8b69a" stroke-width="5"/>'],
    table:['An empty chair beside a chessboard and an open passage.','<path d="M25 150V80Q63 28 101 80V150" fill="#3b4941" stroke="#a29a83"/><rect x="121" y="45" width="140" height="104" rx="3" fill="#d7c3a3"/><g fill="#504a45"><rect x="121" y="45" width="35" height="26"/><rect x="191" y="45" width="35" height="26"/><rect x="156" y="71" width="35" height="26"/><rect x="226" y="71" width="35" height="26"/><rect x="121" y="97" width="35" height="26"/><rect x="191" y="97" width="35" height="26"/><rect x="156" y="123" width="35" height="26"/><rect x="226" y="123" width="35" height="26"/></g>'],
    return_scene:['Two face-down card hands sit on a table.','<ellipse cx="160" cy="110" rx="130" ry="42" fill="#473e3b"/><g fill="#a95158" stroke="#e1c99e"><rect x="75" y="43" width="53" height="79" rx="4" transform="rotate(-12 100 82)"/><rect x="190" y="43" width="53" height="79" rx="4" transform="rotate(12 216 82)"/></g>'],
    cards_return:['Cards have been set aside; no game result determines the exit.','<rect x="56" y="55" width="66" height="88" rx="4" fill="#a95158" stroke="#e1c99e"/><path d="M188 150V76Q235 24 282 76V150" fill="#3b4941" stroke="#a29a83" stroke-width="3"/>'],
    ending:['Streetlight shines on the rainy street and an open route home.','<path d="M0 145L160 75L320 145" fill="#394440"/><path d="M241 150V29H206" stroke="#c7b28a" stroke-width="5" fill="none"/><path d="M206 31L174 121H253Z" fill="#d8bc7d" opacity=".25"/><circle cx="206" cy="32" r="10" fill="#e8c785"/>'],
    objects:['A sticker, candle and journal rest together.','<rect x="29" y="75" width="61" height="58" rx="5" fill="#cbb99d"/><path d="M43 104h31l-8-8m8 8l-8 8" stroke="#51403f" stroke-width="3" fill="none"/><rect x="120" y="79" width="42" height="54" rx="5" fill="#d8c9aa"/><path d="M141 77Q125 59 141 42Q157 59 141 77" fill="#e8ac63"/><rect x="204" y="54" width="80" height="79" rx="5" fill="#514056" stroke="#d7bd8a"/>'],
    journal_entry:['An open journal awaits a recorded clue.','<rect x="37" y="25" width="246" height="130" rx="8" fill="#cbb99d"/><path d="M160 25V155M60 62H139M60 83H139M60 104H139M180 62H260M180 83H260M180 104H260" stroke="#74635b" fill="none" stroke-width="2"/>'],
    journal_return:['The journal is open for reflection after the investigation.','<rect x="37" y="25" width="246" height="130" rx="8" fill="#cbb99d"/><path d="M160 25V155M60 62H139M60 83H139M60 104H139M180 62H260M180 83H260" stroke="#74635b" fill="none" stroke-width="2"/><path d="M182 118l9 9 23-26" fill="none" stroke="#4a6b58" stroke-width="4"/>']
  };
  function showScene(key){
    const panel=$('scene-art'),sketch=sketches[key];panel.replaceChildren();panel.hidden=!sketch;if(!sketch)return;
    const img=document.createElement('img');img.alt=sketch[0];img.width=320;img.height=180;
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#171d1d"/>'+sketch[1]+'</svg>');
    const cap=document.createElement('figcaption');cap.textContent='Scene illustration · schematic props and setting; not final character art.';
    panel.append(img,cap);
  }
  function showChoices(){
    const host=$('story-choices'),choices=story.currentChoices;
    const make=choice=>{const b=document.createElement('button');b.type='button';b.textContent=choice.text;b.addEventListener('click',()=>{story.ChooseChoiceIndex(choice.index);render();});return b;};
    const secondary=c=>/^(Return|Leave|End the night|Inspect the hoodie|Inspect the sticker again|Inspect the candle again|Inspect the Final Thoughts journal again|Close the journal|Decline the card)/i.test(c.text);
    const candidates=choices.filter(c=>!secondary(c));const primary=(candidates.length?candidates:choices.slice(0,1)).slice(0,3);
    primary.forEach(c=>host.append(make(c)));
    const other=choices.filter(c=>!primary.includes(c));if(other.length){const detail=document.createElement('details'),summary=document.createElement('summary'),group=document.createElement('div');summary.textContent='Other inspections, return or leave ('+other.length+')';group.className='secondary-choices';other.forEach(c=>group.append(make(c)));detail.append(summary,group);host.append(detail);}
  }
  function showItem(key){
    const panel=$('item-preview'),product=window.STORY_PRODUCTS[key];panel.replaceChildren();panel.hidden=!product;if(!product)return;
    const title=document.createElement('h3');title.textContent=product.title;
    const image=document.createElement('img');image.src=product.image;image.alt=product.title+' — shop product photograph';image.loading='lazy';
    const fallback=document.createElement('p');fallback.textContent='Product image unavailable. You can still inspect the item and visit the shop.';fallback.hidden=true;
    image.addEventListener('error',()=>{image.hidden=true;fallback.hidden=false;});
    const link=document.createElement('a');link.href=product.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='View in shop ↗';
    const note=document.createElement('p');note.textContent='Opens the shop in a new tab. Purchase is optional.';
    panel.append(title,image,fallback,link,note);
  }
  function render(){
    $('story-text').replaceChildren();$('story-choices').replaceChildren();
    let launch=false, launchCards=false;const paragraphs=[];let item='';
    while(story.canContinue){const text=story.Continue().trim();if(text){const p=document.createElement('p');p.textContent=text;paragraphs.push(text);$('story-text').append(p);}for(const tag of story.currentTags){if(tag.startsWith('item:'))item=tag.slice(5);if(tag.startsWith('scene:'))cachedScene=tag.slice(6);}if(story.currentTags.includes('encounter:chess'))launch=true;if(story.currentTags.includes('encounter:cards'))launchCards=true;}
    if(!paragraphs.length)for(const text of cachedText){const p=document.createElement('p');p.textContent=text;$('story-text').append(p);}
    else {cachedText=paragraphs;cachedItem=item;}
    showItem(cachedItem);
    showScene(cachedScene);showChoices();
    $('chapter-status').textContent=story.variablesState.$('ended')?'Chapter complete':'Chapter in progress';
    save();
    $('cards').hidden=!launchCards;
    if(launchCards){$('play').hidden=true;document.dispatchEvent(new Event('chapter-cards'));$('cards-title').focus();}
    else if(launch){$('play').hidden=false;document.dispatchEvent(new Event('chapter-chess'));$('play-title').focus();}
    else {$('play').hidden=true;$('story-heading').focus();}
  }
  window.ChapterBridge={
    completeCards(result){
      if(!story.variablesState.$('cards_entered')||story.variablesState.$('cards_result')||!['won','lost','draw','left'].includes(result))return false;
      story.variablesState.$('cards_result',result);story.ChoosePathString('cards_return');render();return true;
    },
    complete(result){
      if(!story.variablesState.$('encounter')||story.variablesState.$('result'))return false;
      if(!['won','lost','draw','bounded','left'].includes(result))return false;
      story.variablesState.$('result',result);story.ChoosePathString('return_scene');render();return true;
    }
  };
  const motion=$('symbol-motion'),mark=document.querySelector('.chapter-symbol'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function motionState(){motion.disabled=reduced.matches;$('symbol-motion-status').textContent=reduced.matches?'Symbol stays still because Reduce Motion is enabled.':'';}
  motion.addEventListener('click',()=>{const paused=motion.getAttribute('aria-pressed')!=='true';motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'Resume symbol animation':'Pause symbol animation';mark.classList.toggle('motion-paused',paused);});reduced.addEventListener('change',motionState);motionState();
  $('chapter-replay').addEventListener('click',()=>{story=new inkjs.Story(window.DERRY_STORY);cachedScene='entry';cachedText=[];cachedItem='';render();});
  render();
})();
