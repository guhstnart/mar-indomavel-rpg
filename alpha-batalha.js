/* Aviso cinematográfico de início de batalha nas fichas. */
(function(){
"use strict";
var lastId="";try{lastId=sessionStorage.getItem("mi-battle-intro-last")||"";}catch(e){}
var audio=new Audio("big-enemy-encounter.mp3");audio.preload="auto";audio.volume=.62;audio.loop=false;
var activeTimer=null,overlay=null,audioFinished=false;
function updateDismissHint(){
 if(!overlay)return;
 var hint=overlay.querySelector(".mi-battle-intro-hint");
 if(hint)hint.textContent="Toque em qualquer lugar para fechar";
 overlay.classList.add("can-dismiss");
}
function finishIntro(){
 if(!overlay||overlay.hidden)return;
 clearTimeout(activeTimer);audio.pause();
 overlay.classList.remove("is-visible");overlay.classList.add("is-leaving");
 setTimeout(function(){overlay.hidden=true;overlay.classList.remove("is-leaving","can-dismiss");},650);
}
audio.addEventListener("ended",function(){
 audioFinished=true;updateDismissHint();
 clearTimeout(activeTimer);
 activeTimer=setTimeout(finishIntro,9000);
});
function build(){
 if(overlay)return overlay;
 overlay=document.createElement("div");overlay.className="mi-battle-intro";overlay.hidden=true;
 overlay.innerHTML='<div class="mi-battle-intro-shade"></div><div class="mi-battle-intro-frame" role="status" aria-live="assertive"><span class="mi-battle-intro-overline">MAR INDÔMITÁVEL RPG</span><span class="mi-battle-intro-emblem" aria-hidden="true">⚔</span><strong class="mi-battle-intro-title">BATALHA</strong><span class="mi-battle-intro-subtitle">O COMBATE COMEÇOU</span><span class="mi-battle-intro-rule"></span><span class="mi-battle-intro-hint">Prepare-se para lutar</span><button type="button" class="mi-battle-intro-audio" hidden>▶ Tocar trilha de batalha</button></div>';
 document.body.append(overlay);
 overlay.addEventListener("click",function(event){
  if(!audioFinished||event.target.closest(".mi-battle-intro-audio"))return;
  finishIntro();
 });
 overlay.querySelector(".mi-battle-intro-audio").addEventListener("click",function(event){
  event.stopPropagation();audioFinished=false;overlay.classList.remove("can-dismiss");
  var hint=overlay.querySelector(".mi-battle-intro-hint");if(hint)hint.textContent="A batalha começou";
  audio.currentTime=0;
  audio.play().then(function(){overlay.querySelector(".mi-battle-intro-audio").hidden=true;}).catch(function(){audioFinished=true;updateDismissHint();});
 });
 return overlay;
}
function announce(event){
 var id=event&&String(event.id||"");if(!id||id===lastId)return;
 lastId=id;try{sessionStorage.setItem("mi-battle-intro-last",id);}catch(e){}
 var node=build(),button=node.querySelector(".mi-battle-intro-audio"),hint=node.querySelector(".mi-battle-intro-hint");
 audioFinished=false;node.hidden=false;node.classList.remove("is-visible","is-leaving","can-dismiss");
 if(hint)hint.textContent="Prepare-se para lutar";
 void node.offsetWidth;node.classList.add("is-visible");
 audio.pause();audio.currentTime=0;audio.play().then(function(){button.hidden=true;}).catch(function(){
  button.hidden=false;audioFinished=true;
  if(hint)hint.textContent="Áudio bloqueado. Toque para fechar ou tente tocar a trilha.";
  updateDismissHint();
 });
 clearTimeout(activeTimer);
 activeTimer=setTimeout(function(){finishIntro();},30000);
}
window.MI_ANNOUNCE_BATTLE=announce;
var style=document.createElement("style");style.id="mi-battle-intro-styles";style.textContent="\n.mi-battle-intro[hidden]{display:none!important}.mi-battle-intro{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;overflow:hidden;background:#020810ef}\n.mi-battle-intro-shade{position:absolute;inset:0;background:radial-gradient(ellipse at center,#21435a66 0%,#091522e8 60%,#03070d 100%);opacity:0}\n.mi-battle-intro-frame{position:relative;display:grid;justify-items:center;gap:12px;width:min(780px,94vw);padding:35px 22px 31px;border-top:2px solid #d5b56d;border-bottom:2px solid #bd3448;text-align:center;opacity:0;transform:scale(1.12) translateY(18px)}\n.mi-battle-intro-frame:before,.mi-battle-intro-frame:after{content:\"\";position:absolute;top:50%;width:24vw;height:1px;background:linear-gradient(90deg,transparent,#d5b56d);opacity:.8}\n.mi-battle-intro-frame:before{right:100%;transform:translateY(-50%)}.mi-battle-intro-frame:after{left:100%;transform:translateY(-50%) rotate(180deg)}\n.mi-battle-intro-overline{color:#d9bd7d;font:800 11px/1.2 system-ui,sans-serif;letter-spacing:.38em}\n.mi-battle-intro-emblem{display:grid;place-items:center;width:56px;height:56px;border:1px solid #b99150;border-radius:50%;background:#182f40;color:#f0d28d;font-size:26px;box-shadow:0 0 34px #bb344866}\n.mi-battle-intro-title{font:clamp(48px,10vw,90px)/.95 Georgia,serif;font-weight:900;letter-spacing:.12em;color:#fff1dd;text-shadow:0 4px 0 #6f1c2b,0 0 34px #db3e53aa}\n.mi-battle-intro-subtitle{color:#f1c7c3;font:800 clamp(12px,2vw,16px)/1.4 system-ui,sans-serif;letter-spacing:.28em}\n.mi-battle-intro-rule{display:block;width:min(320px,70vw);height:2px;background:linear-gradient(90deg,transparent,#d8b76c 24%,#d84a5b 76%,transparent);box-shadow:0 0 18px #d4475b88}\n.mi-battle-intro-hint{color:#bccbd2;font:500 13px/1.4 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}\n.mi-battle-intro.can-dismiss{cursor:pointer}.mi-battle-intro.can-dismiss .mi-battle-intro-hint{color:#f0d28d;text-shadow:0 0 12px #d5b56d55}.mi-battle-intro-audio{min-height:38px;margin-top:6px;padding:8px 14px;border:1px solid #d7b56c;border-radius:8px;background:#162e3d;color:#f8e4b4;font-size:12px;font-weight:750}\n.mi-battle-intro.is-visible .mi-battle-intro-shade{animation:miBattleShadeIn .45s ease-out forwards}.mi-battle-intro.is-visible .mi-battle-intro-frame{animation:miBattleFrameIn .55s cubic-bezier(.16,.84,.24,1) .08s forwards}\n.mi-battle-intro.is-visible .mi-battle-intro-emblem{animation:miBattleEmblem .7s ease-out .25s both}.mi-battle-intro.is-visible .mi-battle-intro-title{animation:miBattleTitle .65s cubic-bezier(.12,.8,.2,1) .24s both}\n.mi-battle-intro.is-leaving{animation:miBattleOut .6s ease-in forwards}\n@keyframes miBattleShadeIn{to{opacity:1}}@keyframes miBattleFrameIn{to{opacity:1;transform:scale(1) translateY(0)}}\n@keyframes miBattleEmblem{0%{opacity:0;transform:rotate(-90deg) scale(.4)}70%{transform:rotate(12deg) scale(1.1)}100%{opacity:1;transform:rotate(0) scale(1)}}\n@keyframes miBattleTitle{0%{opacity:0;transform:translateY(28px) scale(.9);letter-spacing:.34em}100%{opacity:1;transform:translateY(0) scale(1);letter-spacing:.12em}}\n@keyframes miBattleOut{to{opacity:0;visibility:hidden}}\n@media(max-width:560px){.mi-battle-intro-frame{padding:28px 14px}.mi-battle-intro-overline{font-size:9px;letter-spacing:.25em}.mi-battle-intro-subtitle{letter-spacing:.16em}.mi-battle-intro-hint{font-size:11px}}\n@media(prefers-reduced-motion:reduce){.mi-battle-intro *{animation:none!important;transition:none!important}.mi-battle-intro.is-visible .mi-battle-intro-shade{opacity:1}.mi-battle-intro.is-visible .mi-battle-intro-frame{opacity:1;transform:none}}\n";document.head.append(style);
})();