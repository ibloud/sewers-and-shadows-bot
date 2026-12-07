'use strict';
(function(root){
 const suits={'♠':'S','♥':'H','♦':'D','♣':'C'};
 const ranks=new Set(['A','2','3','4','5','6','7','8','9','10','J','Q','K']);
 function id(card){if(typeof card!=='string')return null;const suit=suits[card.slice(-1)],rank=card.slice(0,-1);return suit&&ranks.has(rank)?rank+suit:null;}
 function path(card){const key=id(card);return key?'./card-art/'+key+'.webp':null;}
 const api={id,path,back:'./card-art/back.webp'};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.FloatCardsArt=api;
})(typeof window!=='undefined'?window:globalThis);
