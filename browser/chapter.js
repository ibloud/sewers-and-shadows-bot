'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const motion=$('symbol-motion'),mark=document.querySelector('.chapter-symbol'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function motionState(){motion.disabled=reduced.matches;$('symbol-motion-status').textContent=reduced.matches?'Symbol stays still because Reduce Motion is enabled.':motion.getAttribute('aria-pressed')==='true'?'Symbol animation paused.':'Symbol animation active.';}
  motion.addEventListener('click',()=>{const paused=motion.getAttribute('aria-pressed')!=='true';motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'Resume symbol animation':'Pause symbol animation';mark.classList.toggle('motion-paused',paused);motionState();});if(reduced.addEventListener)reduced.addEventListener('change',motionState);else if(reduced.addListener)reduced.addListener(motionState);motionState();
  let story=new inkjs.Story(window.DERRY_STORY), cachedText=[], cachedItem='', cachedScene='entry';
  const save=()=>{try{sessionStorage.setItem('derry-story-v3',JSON.stringify({ink:story.state.ToJson(),text:cachedText,item:cachedItem,scene:cachedScene}));}catch{}};
  // Restore story choices, never infer an engine result from saved presentation.
  try { const saved=sessionStorage.getItem('derry-story-v3');if(saved){const snapshot=JSON.parse(saved);story.state.LoadJson(snapshot.ink);cachedText=snapshot.text||[];cachedItem=snapshot.item||'';cachedScene=snapshot.scene||'entry';if(story.variablesState.$('cards_entered')&&!story.variablesState.$('cards_result')){story.variablesState.$('cards_result','left');story.ChoosePathString('cards_return');}else if(story.variablesState.$('encounter')&&!story.variablesState.$('result')){story.variablesState.$('result','left');story.ChoosePathString('return_scene');}}} catch {story=new inkjs.Story(window.DERRY_STORY);}

  function showChoices(){
    const host=$('story-choices'),choices=story.currentChoices;
    const make=choice=>{const b=document.createElement('button');b.type='button';b.textContent=choice.text;b.addEventListener('click',()=>{story.ChooseChoiceIndex(choice.index);render();});return b;};
    const secondary=c=>/^(Return|Leave|End the night|Inspect the hoodie|Inspect the sticker again|Inspect the candle again|Inspect the Final Thoughts journal again|Close the journal|Decline the card)/i.test(c.text);
    const candidates=choices.filter(c=>!secondary(c));const primary=(candidates.length?candidates:choices.slice(0,1)).slice(0,3);
    primary.forEach(c=>host.append(make(c)));
    const exits=choices.filter(c=>!primary.includes(c)&&/^(Leave|End the night|Decline both|Close the chapter)/i.test(c.text));
    const other=choices.filter(c=>!primary.includes(c)&&!exits.includes(c));if(other.length){const detail=document.createElement('details'),summary=document.createElement('summary'),group=document.createElement('div');summary.textContent='Other inspections, return or leave ('+other.length+')';group.className='secondary-choices';other.forEach(c=>group.append(make(c)));detail.append(summary,group);host.append(detail);}
    if(exits.length){const group=document.createElement('div');group.className='secondary-choices chapter-exits';group.setAttribute('aria-label','Ways to leave');exits.forEach(c=>group.append(make(c)));host.append(group);}
  }
  // Reviewed manga art is atmospheric, never a substitute for written clues.
  const sceneArtwork = {
    entry: ['derry-arrival.webp','Violet in her dark theatrical costume on a rain-soaked street.'],
    street: ['derry-arrival.webp','Violet in her dark theatrical costume on a rain-soaked street.'],
    false_lead: ['derry-arrival.webp','Violet on the rain-soaked street, still considering the signs.'],
    discovery: ['derry-deduction.webp','Violet approaches a stone arch and stairway holding a candle.'],
    ending: ['derry-ending.webp','Violet looks toward the illuminated stairs and the open street.']
  };
  function showSceneArt(scene){
    const figure=$('chapter-art'),art=sceneArtwork[scene];figure.replaceChildren();figure.hidden=!art;if(!art)return;
    const img=document.createElement('img');img.src='./story-art/'+art[0];img.alt=art[1];img.decoding='async';
    const cap=document.createElement('figcaption');cap.textContent='Manga concept illustration — the written story controls all clues and outcomes.';
    img.addEventListener('error',()=>{figure.hidden=true;});figure.append(img,cap);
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
  function focusScene(id){const heading=$(id);heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'auto'});}
  function render(advance=true){
    $('story-text').replaceChildren();$('story-choices').replaceChildren();
    let launch=false, launchCards=false;const paragraphs=[];let item='';
    while(story.canContinue){const text=story.Continue().trim();if(text){const p=document.createElement('p');p.textContent=text;paragraphs.push(text);$('story-text').append(p);}for(const tag of story.currentTags){if(tag.startsWith('item:'))item=tag.slice(5);if(tag.startsWith('scene:'))cachedScene=tag.slice(6);}if(story.currentTags.includes('encounter:chess'))launch=true;if(story.currentTags.includes('encounter:cards'))launchCards=true;}
    if(!paragraphs.length)for(const text of cachedText){const p=document.createElement('p');p.textContent=text;$('story-text').append(p);}
    else {cachedText=paragraphs;cachedItem=item;}
    showSceneArt(cachedScene);
    showItem(cachedItem);
    const hasMedia=!$('chapter-art').hidden||!$('item-preview').hidden;
    $('chapter-media').hidden=!hasMedia;
    $('chapter').classList.toggle('has-scene-media',hasMedia);
    showChoices();
    $('chapter-status').textContent=story.variablesState.$('ended')?'Chapter complete':'Chapter in progress';
    save();
    $('cards').hidden=!launchCards;
    if(launchCards){$('play').hidden=true;document.dispatchEvent(new Event('chapter-cards'));if(advance)focusScene('cards-title');}
    else if(launch){$('play').hidden=false;document.dispatchEvent(new Event('chapter-chess'));if(advance)focusScene('play-title');}
    else {$('play').hidden=true;if(advance)focusScene('story-heading');}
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

  $('chapter-replay').addEventListener('click',()=>{story=new inkjs.Story(window.DERRY_STORY);cachedScene='entry';cachedText=[];cachedItem='';render();});
  render(false);
})();
