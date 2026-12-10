'use strict';
(() => {
  const page=window.EncounterPage;if(!page?.ready)return;
  const { Match, legalActions, narrate, BUILD, moveKey } = window.FloatPreview;
  const match = new Match();
  const $ = id => document.getElementById(id);
  const names = { K:'king', Q:'queen', R:'rook', B:'bishop', N:'knight', P:'pawn' };
  // Original vector silhouettes: no icon font, external artwork, or network request.
  const piecePaths = {
    P:['M24 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z','M20 18h8l2 11 6 6v6H12v-6l6-6Z'],
    R:['M10 6h7v7h5V6h5v7h5V6h7v13l-7 5v9l5 3v5H11v-5l5-3v-9l-6-5Z'],
    N:['M10 41v-7l6-9 7-8-6 2-7 7-5-4 3-11 9-5 5 5 4-4 2 9c5 8 1 16-1 20l3 5Z'],
    B:['M24 4c-3 7-12 12-12 21 0 5 4 8 8 9l-7 3v4h22v-4l-7-3c4-1 8-4 8-9 0-6-4-11-8-15l-7 10','M20 34h8'],
    Q:['M7 13l7 5 3-10 7 10 7-10 3 10 7-5-6 17-3 5 5 3v3H11v-3l5-3-3-5Z','M14 30h20','M5 9a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM15 5a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM29 5a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM39 9a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z'],
    K:['M24 3v13M18 9h12','M24 19c-4-7-14-8-15 1-1 5 4 10 7 14l-5 4v3h26v-3l-5-4c3-4 8-9 7-14-1-9-11-8-15-1Z','M16 34h16']
  };
  function pieceIcon(p) {
    const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 48 48');
    svg.setAttribute('class','chess-piece '+(p.color==='w'?'piece-white':'piece-black'));
    svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
    for(const d of piecePaths[p.type]||[]){
      const path=document.createElementNS(ns,'path');path.setAttribute('d',d);svg.append(path);
    }
    return svg;
  }
  const abilities = {mirrorShift:'Mirror Shift',floatJump:'Float Jump',sewerSlide:'Sewer Slide',redBalloon:'Red Balloon',castleK:'Castle kingside',castleQ:'Castle queenside'};
  let source = '', selection = null, actions = [], replay = 'live', busy = false, finalOutcome=null;
  const describe = m => `${m.from} → ${m.to}${m.special ? ' · '+abilities[m.special] : ''}${m.promotion ? ' · promote to '+names[m.promotion] : ''}`;
  const announce = text => { $('status').textContent = text; };
  function option(parent, value, label) { const o = document.createElement('option'); o.value=value; o.textContent=label; parent.append(o); }
  function fillChoices() {
    const all = legalActions(match.game);
    $('from').replaceChildren(); option($('from'), '', 'Choose a white piece');
    for (const square of [...new Set(all.map(m=>m.from))]) {
      const p = match.game.toJSON().squares[square]; option($('from'),square,`${square} · white ${names[p.type]}`);
    }
    $('from').value=source;
    actions = source ? all.filter(m=>m.from===source) : [];
    $('action').replaceChildren(); option($('action'), '', source ? 'Choose a destination' : 'Choose a piece first');
    actions.forEach(m => option($('action'), moveKey(m), describe(m)));
    $('action').value=selection ? moveKey(selection) : '';
    const locked = match.completed || replay !== 'live' || busy;
    $('from').disabled=locked; $('action').disabled=locked || !source;
    $('confirm').disabled=locked || !selection;
    $('restart').disabled=busy; $('replay').disabled=busy; $('live').disabled=busy;
    $('finish').disabled=busy||(!page.story&&match.completed);
    $('cancel').disabled=locked;
    $('resign').disabled=locked;
    $('selection').textContent=selection ? `Ready: ${describe(selection)}. Confirm or cancel.` : source ? `${source} selected. Choose a destination and ability.` : 'No move selected.';
  }
  function drawBoard() {
    const snapshot = replay === 'live' ? match.game.toJSON() : match.snapshots[Number(replay)];
    $('board').replaceChildren();
    for (let rank=8;rank>=1;rank--) for (let c=0;c<8;c++) {
      const square='abcdefgh'[c]+rank, p=snapshot.squares[square];
      const b=document.createElement('button'); b.type='button'; b.dataset.square=square;
      const available = replay==='live' && actions.some(m=>m.to===square);
      b.className='square'+((rank+c)%2===0 ? ' light':'')+(square===source&&replay==='live'?' selected':'')+(available?' available':'');
      b.setAttribute('aria-label', `${square}, ${p ? (p.color==='w'?'white ':'black ')+names[p.type] : 'empty'}${available?', available destination':''}`);
      b.setAttribute('aria-pressed',String(square===source && replay==='live'));
      const coords=document.createElement('span');coords.className='coordinate';coords.textContent=square;
      coords.setAttribute('aria-hidden','true');
      const piece=document.createElement('span');piece.className='piece-slot';piece.setAttribute('aria-hidden','true');
      if(p)piece.append(pieceIcon(p));
      if(available){const marker=document.createElement('span');marker.className='destination-marker';marker.textContent='•';piece.append(marker);}
      b.append(coords,piece);
      // Keep read-only snapshots inspectable by keyboard.
      b.addEventListener('click',()=>boardChoice(square)); $('board').append(b);
    }
  }
  function render() {
    fillChoices(); drawBoard();
    $('history').replaceChildren();
    if (!match.history.length) {const li=document.createElement('li');li.textContent='No turns yet. Choose a legal move to begin.';$('history').append(li);}
    match.history.forEach(h=>{const li=document.createElement('li');li.textContent=`Turn ${h.turn}: you ${describe(h.human)}; Pennywise ${describe(h.opponent)}. ${narrate(h.events)} Status: ${h.status}.`;$('history').append(li);});
    $('replay').replaceChildren();option($('replay'),'live','Live position');
    match.snapshots.forEach((s,i)=>option($('replay'),String(i),i===0?'Starting position':`After turn ${i} · ${s.status}`));$('replay').value=replay;
    if (!$('summary-panel').hidden) $('summary').value=JSON.stringify(match.summary(),null,2);
  }
  function boardChoice(square) {
    if (replay!=='live'||match.completed||busy) {announce('This board is for inspection. Return to live play or restart.');return;}
    const moves=actions.filter(m=>m.to===square);
    if (moves.length) { selection=moves[0]; render();$('action').focus();announce(`Selected ${describe(selection)}.${moves.length>1?' Other abilities are available in the destination menu.':''} Confirm or cancel.`);return; }
    const p=match.game.toJSON().squares[square];
    if (p?.color==='w') {source=square;selection=null;render();$('board').querySelector('[data-square="'+square+'"]').focus({preventScroll:true});announce(`${square} selected. ${actions.length} legal actions. Choose a destination.`);}
    else {announce('No legal action selected. Choose a white piece or a highlighted destination. The board is unchanged.');}
  }
  function clear(message) {source='';selection=null;render();announce(message);}
  $('from').addEventListener('change',()=>{source=$('from').value;selection=null;render();announce(source?`${source} selected. Choose a destination.`:'Selection cleared.');});
  $('action').addEventListener('change',()=>{selection=actions.find(m=>moveKey(m)===$('action').value)||null;fillChoices();drawBoard();announce(selection?`Selected ${describe(selection)}. Confirm or cancel.`:'Choose a destination.');});
  $('cancel').addEventListener('click',()=>{if(busy)return;clear('Selection cancelled. No move submitted.');$('from').focus();});
  document.addEventListener('keydown',e=>{if(!busy&&e.key==='Escape'&&(source||selection)){clear('Selection cancelled. No move submitted.');$('from').focus();}});
  $('confirm').addEventListener('click',()=>{
    if(!selection||busy)return;
    const submitted={...selection};busy=true;fillChoices();announce('Resolving both committed moves…');
    // Yield once so the resolution state can be rendered. No timed input.
    requestAnimationFrame(()=>{
      const result=match.play(submitted);busy=false;
      if(!result.ok){render();announce(result.reason);return;}
      try {$('narration').textContent=narrate(result.events);}catch{$('narration').textContent='Narration unavailable. Inspect the event history.';}
      if(match.completed||(page.story&&match.history.length>=3)){finalOutcome=match.game.status==='won-w'?'won':match.game.status==='won-b'?'lost':match.game.status==='draw'?'draw':'bounded';match.finish();render();if(page.story){if(!page.complete(finalOutcome))announce('Unable to save the encounter result. Select Return to story to retry.');}else announce('Match complete: '+match.game.status+'. Replay or restart.');return;}
      clear(`Turn resolved. ${match.completed?'Match complete: '+match.game.status+'. Replay or restart.':'Turn '+match.game.turn+'. Choose your next move.'}`);
      $('from').focus();
    });
  });
  $('resign').addEventListener('click',()=>{
    if(busy||match.completed||replay!=='live')return;
    if(!window.confirm('Resign this match? Your opponent wins.'))return;
    const result=match.resign();
    if(!result.ok)return;
    finalOutcome='lost';
    clear('You resigned. Black wins. The king is expendable. Your right to walk away is not.');
    if(page.story){if(!page.complete(finalOutcome))announce('Resignation recorded locally. Select Return to story to retry the encounter result.');return;}
    $('game-history').open=true;$('summary-button').focus();
  });
  $('restart').addEventListener('click',()=>{match.restart();finalOutcome=null;replay='live';$('summary-panel').hidden=true;$('narration').textContent='Scripted narration appears after resolution.';clear('New match. Turn 1. Choose a white piece.');$('from').focus();});
  $('finish').addEventListener('click',()=>{if(busy)return;match.finish();if(page.story){if(!page.complete(finalOutcome||'left')){render();announce('Unable to save the encounter result. Retry Return to story.');}return;}clear('Match ended by you. No winner declared. Replay the snapshots or restart.');$('game-history').open=true;$('replay').focus();});
  $('replay').addEventListener('change',()=>{replay=$('replay').value;source='';selection=null;render();announce(replay==='live'?'Live position. '+(match.completed?'Match complete.':'Choose your move.'):`Inspecting ${$('replay').selectedOptions[0].textContent}. Live match unchanged.`);});
  $('live').addEventListener('click',()=>{replay='live';render();announce('Live position. '+(match.completed?'Match complete. Replay or restart.':'Choose your move.'));$('from').focus();});
  $('summary-button').addEventListener('click',()=>{$('summary-panel').hidden=false;$('summary').value=JSON.stringify(match.summary(),null,2);$('summary').focus();});
  const body=`Build: ${BUILD}\nBrowser / OS:\nInput method (keyboard, pointer, assistive device):\nSteps to reproduce:\nExpected behavior:\nActual behavior:\nEvidence (remove private information):\n`;
  $('finding').href='https://github.com/ibloud/sewers-and-shadows-bot/issues/new?title='+encodeURIComponent('Float Chess finding')+'&body='+encodeURIComponent(body);
  $('finish').textContent=page.story?'Return to story':'End match';
  for(const view of ['2d','3d'])$('view-'+view).addEventListener('click',()=>{ $('board').classList.toggle('fixed-3d',view==='3d');for(const v of ['2d','3d'])$('view-'+v).setAttribute('aria-pressed',String(view===v));});
  $('build').textContent=BUILD;render();announce('Turn 1. Violet versus Pennywise. Choose a white piece.');
})();
