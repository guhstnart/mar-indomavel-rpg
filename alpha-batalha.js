/* Aviso cinematográfico e preferências individuais de música de combate. */
(function () {
  "use strict";
  var app=document.getElementById("sheet-app");
  var playerId=app&&app.dataset.playerId;
  if(!playerId){var title=(document.title||"").toLocaleLowerCase("pt-BR");playerId=title.includes("soul henri")?"soul-henri":title.includes("akira")?"akira":"alpha";}
  var SETTINGS_KEY="mi-battle-audio-settings-v1:"+playerId;
  var preferences={muted:false,volume:.62};
  try{
    var saved=JSON.parse(localStorage.getItem(SETTINGS_KEY)||"null");
    if(saved&&typeof saved==="object"){preferences.muted=!!saved.muted;if(Number.isFinite(Number(saved.volume)))preferences.volume=Math.max(0,Math.min(1,Number(saved.volume)));}
  }catch(e){}
  var audio=new Audio("big-enemy-encounter.mp3");audio.preload="auto";audio.loop=false;
  var lastId="",activeTimer=null,overlay=null,settingsDialog=null,muteInput=null,volumeInput=null,volumeOutput=null;
  var pendingPlayback=false,audioFinished=false,battleActive=false;
  try{lastId=sessionStorage.getItem("mi-battle-intro-last")||"";}catch(e){}
  function savePreferences(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(preferences));}catch(e){}}
  function applyPreferences(){
    audio.volume=preferences.volume;audio.muted=preferences.muted;
    if(muteInput)muteInput.checked=preferences.muted;
    if(volumeInput)volumeInput.value=String(Math.round(preferences.volume*100));
    if(volumeOutput)volumeOutput.value=Math.round(preferences.volume*100)+"%";
  }
  function setHint(message){if(!overlay)return;var hint=overlay.querySelector(".mi-battle-intro-hint");if(hint)hint.textContent=message;}
  function updateDismissHint(message){if(!overlay)return;setHint(message||"A música terminou. Toque em qualquer lugar para fechar.");overlay.classList.add("can-dismiss");}
  function finishIntro(){
    if(!overlay||overlay.hidden||!audioFinished)return;
    clearTimeout(activeTimer);battleActive=false;pendingPlayback=false;audio.pause();
    overlay.classList.remove("is-visible");overlay.classList.add("is-leaving");
    setTimeout(function(){overlay.hidden=true;overlay.classList.remove("is-leaving","can-dismiss");},650);
  }
  function startBattleAudio(){
    if(!battleActive||audioFinished||!pendingPlayback)return;
    applyPreferences();
    try{
      audio.currentTime=0;
      var request=audio.play();
      if(!request||typeof request.then!=="function"){pendingPlayback=false;setHint(preferences.muted?"Música silenciada nas configurações.":"Música de combate em reprodução.");return;}
      request.then(function(){
        pendingPlayback=false;clearTimeout(activeTimer);
        setHint(preferences.muted?"Música silenciada nas configurações. A animação pode ser fechada ao terminar a faixa.":"A música de combate está tocando.");
      }).catch(function(){
        pendingPlayback=true;setHint("O navegador bloqueou a reprodução automática. Interaja com a ficha para iniciar a música.");
        clearTimeout(activeTimer);
        activeTimer=setTimeout(function(){
          if(!pendingPlayback||!battleActive)return;
          pendingPlayback=false;audioFinished=true;updateDismissHint("A música não pôde ser iniciada. Toque em qualquer lugar para fechar.");
        },45000);
      });
    }catch(e){pendingPlayback=true;setHint("O áudio não pôde ser iniciado. Interaja com a ficha para tentar novamente.");}
  }
  function retryBlockedPlayback(){if(pendingPlayback&&battleActive&&!audioFinished)startBattleAudio();}
  document.addEventListener("pointerdown",retryBlockedPlayback,true);
  document.addEventListener("keydown",retryBlockedPlayback,true);
  audio.addEventListener("ended",function(){
    pendingPlayback=false;audioFinished=true;updateDismissHint();clearTimeout(activeTimer);activeTimer=setTimeout(finishIntro,9000);
  });
  audio.addEventListener("error",function(){
    pendingPlayback=false;audioFinished=true;updateDismissHint("A faixa não pôde ser carregada. Toque em qualquer lugar para fechar.");
  });
  function installAudioSettings(){
    if(settingsDialog)return;
    var actions=document.querySelector(".header-actions");if(!actions)return;
    var trigger=document.createElement("button");
    trigger.type="button";trigger.className="btn btn-secondary mi-battle-audio-settings-trigger";
    trigger.textContent="⚙";trigger.title="Configurações da música de combate";
    trigger.setAttribute("aria-label","Configurações da música de combate");trigger.setAttribute("aria-haspopup","dialog");
    settingsDialog=document.createElement("dialog");settingsDialog.id="mi-battle-audio-settings";
    settingsDialog.className="mi-battle-audio-settings";settingsDialog.setAttribute("aria-labelledby","mi-battle-audio-settings-title");
    settingsDialog.innerHTML=
      '<form method="dialog" class="mi-battle-audio-settings-form">'+
        '<header class="mi-battle-audio-settings-head"><div><span class="mi-battle-audio-settings-kicker">PREFERÊNCIAS DO JOGADOR</span><h2 id="mi-battle-audio-settings-title">Música de combate</h2></div><button type="submit" class="mi-battle-audio-settings-close" aria-label="Fechar configurações">×</button></header>'+
        '<label class="mi-battle-audio-mute-row"><input type="checkbox" id="mi-battle-audio-muted"><span><strong>Silenciar música de combate</strong><small>Desativa somente a trilha de batalha desta ficha.</small></span></label>'+
        '<label class="mi-battle-audio-volume-label" for="mi-battle-audio-volume"><span>Volume da música</span><output id="mi-battle-audio-volume-value">62%</output></label>'+
        '<input type="range" id="mi-battle-audio-volume" min="0" max="100" step="1" value="62">'+
        '<p class="mi-battle-audio-settings-note">Esta preferência é salva separadamente para este personagem neste dispositivo.</p>'+
        '<footer><button type="submit" class="mi-battle-audio-settings-done">Concluído</button></footer></form>';
    document.body.append(settingsDialog);
    muteInput=settingsDialog.querySelector("#mi-battle-audio-muted");
    volumeInput=settingsDialog.querySelector("#mi-battle-audio-volume");
    volumeOutput=settingsDialog.querySelector("#mi-battle-audio-volume-value");applyPreferences();
    function changed(){
      preferences.muted=!!muteInput.checked;preferences.volume=Math.max(0,Math.min(1,Number(volumeInput.value)/100));
      applyPreferences();savePreferences();retryBlockedPlayback();
    }
    muteInput.addEventListener("change",changed);volumeInput.addEventListener("input",changed);
    trigger.addEventListener("click",function(){
      applyPreferences();if(typeof settingsDialog.showModal==="function")settingsDialog.showModal();else settingsDialog.setAttribute("open","");
    });
    settingsDialog.addEventListener("click",function(event){if(event.target===settingsDialog)settingsDialog.close();});
    var status=actions.querySelector("#save-status");
    if(status&&status.nextSibling)actions.insertBefore(trigger,status.nextSibling);else actions.insertBefore(trigger,actions.firstChild);
  }
  function buildOverlay(){
    if(overlay)return overlay;
    overlay=document.createElement("div");overlay.className="mi-battle-intro";overlay.hidden=true;
    overlay.innerHTML=
      '<div class="mi-battle-intro-shade"></div><div class="mi-battle-intro-frame" role="status" aria-live="assertive">'+
      '<span class="mi-battle-intro-overline">MAR INDÔMITÁVEL RPG</span><span class="mi-battle-intro-emblem" aria-hidden="true">⚔</span>'+
      '<strong class="mi-battle-intro-title">BATALHA</strong><span class="mi-battle-intro-subtitle">O COMBATE COMEÇOU</span>'+
      '<span class="mi-battle-intro-rule"></span><span class="mi-battle-intro-hint">Prepare-se para lutar</span></div>';
    document.body.append(overlay);
    overlay.addEventListener("click",function(){if(audioFinished)finishIntro();});
    return overlay;
  }
  function announce(event){
    var id=event&&String(event.id||"");if(!id||id===lastId)return;
    lastId=id;try{sessionStorage.setItem("mi-battle-intro-last",id);}catch(e){}
    var node=buildOverlay();audio.pause();audio.currentTime=0;
    pendingPlayback=true;audioFinished=false;battleActive=true;
    node.hidden=false;node.classList.remove("is-visible","is-leaving","can-dismiss");
    setHint("Prepare-se para lutar");void node.offsetWidth;node.classList.add("is-visible");
    clearTimeout(activeTimer);startBattleAudio();
  }
  installAudioSettings();applyPreferences();window.MI_ANNOUNCE_BATTLE=announce;
  var style=document.createElement("style");style.id="mi-battle-intro-styles";
  style.textContent="\n.mi-battle-audio-settings-trigger{display:inline-grid!important;place-items:center!important;width:38px;min-width:38px;height:38px;padding:0!important;border:1px solid #a7834b88!important;border-radius:9px!important;background:linear-gradient(145deg,#183448,#102333)!important;color:#f0d28d!important;font-size:20px!important;line-height:1!important;box-shadow:0 3px 10px #0003}\n.mi-battle-audio-settings-trigger:hover{background:#24475d!important;border-color:#dfbd77!important}\n.mi-battle-audio-settings-trigger:focus-visible{outline:2px solid #f0d28d;outline-offset:2px}\n.mi-battle-audio-settings[open]{position:fixed!important;top:72px!important;right:16px!important;left:auto!important;bottom:auto!important;margin:0!important;width:min(390px,calc(100vw - 24px))!important;max-width:390px!important;max-height:calc(100vh - 88px)!important;overflow:auto!important;padding:0!important;border:1px solid #a7834b!important;border-radius:15px!important;background:linear-gradient(150deg,#17394f,#102638 72%,#0b1d2b)!important;color:#edf4f6!important;box-shadow:0 22px 70px #000c!important}\n.mi-battle-audio-settings::backdrop{background:#0208128c;backdrop-filter:blur(3px)}\n.mi-battle-audio-settings-form{display:grid;gap:17px;margin:0;padding:0}\n.mi-battle-audio-settings-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:17px 18px 14px;border-bottom:1px solid #ffffff19;background:#193b50}\n.mi-battle-audio-settings-head>div{display:grid;gap:4px}\n.mi-battle-audio-settings-kicker{color:#d1b574;font-size:9px;font-weight:850;letter-spacing:.13em}\n.mi-battle-audio-settings-head h2{margin:0;color:#f2d896;font:22px/1.2 Georgia,serif}\n.mi-battle-audio-settings-close{width:32px;height:32px;min-width:32px;padding:0;border:1px solid #ffffff30;border-radius:8px;background:#102b3d;color:#e7eff1;font-size:22px;line-height:1}\n.mi-battle-audio-mute-row{display:flex;align-items:center;gap:11px;margin:0 18px;padding:12px;border:1px solid #ffffff20;border-radius:10px;background:#0b1d2ba8;cursor:pointer}\n.mi-battle-audio-mute-row input{width:19px;height:19px;flex:0 0 19px;accent-color:#bf4154}\n.mi-battle-audio-mute-row span{display:grid;gap:3px}\n.mi-battle-audio-mute-row strong{font-size:13px;color:#f0e7de}\n.mi-battle-audio-mute-row small{font-size:11px;color:#aebfc8;line-height:1.4}\n.mi-battle-audio-volume-label{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:0 18px -10px;color:#e0e9ec;font-size:12px;font-weight:750}\n.mi-battle-audio-volume-label output{color:#f1d58f;font-variant-numeric:tabular-nums}\n#mi-battle-audio-volume{width:calc(100% - 36px);margin:0 18px;accent-color:#c04a5a;cursor:pointer}\n.mi-battle-audio-settings-note{margin:-5px 18px 0;color:#9eb3bd;font-size:10px;line-height:1.5}\n.mi-battle-audio-settings-form footer{display:flex;justify-content:flex-end;padding:12px 18px 17px;border-top:1px solid #ffffff18}\n.mi-battle-audio-settings-done{min-height:38px;padding:8px 15px;border:1px solid #c15a66;border-radius:8px;background:linear-gradient(135deg,#922c3c,#6c202d);color:#fff0ed;font-size:12px;font-weight:750}\n.mi-battle-audio-settings :is(button,input):focus-visible{outline:2px solid #f0d28d;outline-offset:2px}\n.mi-battle-intro[hidden]{display:none!important}\n.mi-battle-intro{position:fixed;inset:0;z-index:10050;display:grid;place-items:center;overflow:hidden;background:#020810ef;cursor:default}\n.mi-battle-intro-shade{position:absolute;inset:0;background:radial-gradient(ellipse at center,#21435a66 0%,#091522e8 60%,#03070d 100%);opacity:0}\n.mi-battle-intro-frame{position:relative;display:grid;justify-items:center;gap:12px;width:min(780px,94vw);padding:35px 22px 31px;border-top:2px solid #d5b56d;border-bottom:2px solid #bd3448;text-align:center;opacity:0;transform:scale(1.12) translateY(18px)}\n.mi-battle-intro-frame:before,.mi-battle-intro-frame:after{content:\"\";position:absolute;top:50%;width:24vw;height:1px;background:linear-gradient(90deg,transparent,#d5b56d);opacity:.8}\n.mi-battle-intro-frame:before{right:100%;transform:translateY(-50%)}\n.mi-battle-intro-frame:after{left:100%;transform:translateY(-50%) rotate(180deg)}\n.mi-battle-intro-overline{color:#d9bd7d;font:800 11px/1.2 system-ui,sans-serif;letter-spacing:.38em}\n.mi-battle-intro-emblem{display:grid;place-items:center;width:56px;height:56px;border:1px solid #b99150;border-radius:50%;background:#182f40;color:#f0d28d;font-size:26px;box-shadow:0 0 34px #bb344866}\n.mi-battle-intro-title{font:clamp(48px,10vw,90px)/.95 Georgia,serif;font-weight:900;letter-spacing:.12em;color:#fff1dd;text-shadow:0 4px 0 #6f1c2b,0 0 34px #db3e53aa}\n.mi-battle-intro-subtitle{color:#f1c7c3;font:800 clamp(12px,2vw,16px)/1.4 system-ui,sans-serif;letter-spacing:.28em}\n.mi-battle-intro-rule{display:block;width:min(320px,70vw);height:2px;background:linear-gradient(90deg,transparent,#d8b76c 24%,#d84a5b 76%,transparent);box-shadow:0 0 18px #d4475b88}\n.mi-battle-intro-hint{color:#bccbd2;font:500 13px/1.4 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}\n.mi-battle-intro.can-dismiss{cursor:pointer}\n.mi-battle-intro.can-dismiss .mi-battle-intro-hint{color:#f0d28d;text-shadow:0 0 12px #d5b56d55}\n.mi-battle-intro.is-visible .mi-battle-intro-shade{animation:miBattleShadeIn .45s ease-out forwards}\n.mi-battle-intro.is-visible .mi-battle-intro-frame{animation:miBattleFrameIn .55s cubic-bezier(.16,.84,.24,1) .08s forwards}\n.mi-battle-intro.is-visible .mi-battle-intro-emblem{animation:miBattleEmblem .7s ease-out .25s both}\n.mi-battle-intro.is-visible .mi-battle-intro-title{animation:miBattleTitle .65s cubic-bezier(.12,.8,.2,1) .24s both}\n.mi-battle-intro.is-leaving{animation:miBattleOut .6s ease-in forwards}\n@keyframes miBattleShadeIn{to{opacity:1}}\n@keyframes miBattleFrameIn{to{opacity:1;transform:scale(1) translateY(0)}}\n@keyframes miBattleEmblem{0%{opacity:0;transform:rotate(-90deg) scale(.4)}70%{transform:rotate(12deg) scale(1.1)}100%{opacity:1;transform:rotate(0) scale(1)}}\n@keyframes miBattleTitle{0%{opacity:0;transform:translateY(28px) scale(.9);letter-spacing:.34em}100%{opacity:1;transform:translateY(0) scale(1);letter-spacing:.12em}}\n@keyframes miBattleOut{to{opacity:0;visibility:hidden}}\n@media(max-width:560px){\n .mi-battle-audio-settings[open]{top:64px!important;right:8px!important;width:calc(100vw - 16px)!important;max-height:calc(100vh - 76px)!important}\n .mi-battle-audio-settings-head{padding:14px}\n .mi-battle-intro-frame{padding:28px 14px}\n .mi-battle-intro-overline{font-size:9px;letter-spacing:.25em}\n .mi-battle-intro-subtitle{letter-spacing:.16em}\n .mi-battle-intro-hint{font-size:11px}\n .mi-battle-audio-settings-trigger{width:36px;min-width:36px;height:36px}\n}\n@media(prefers-reduced-motion:reduce){\n .mi-battle-intro *{animation:none!important;transition:none!important}\n .mi-battle-intro.is-visible .mi-battle-intro-shade{opacity:1}\n .mi-battle-intro.is-visible .mi-battle-intro-frame{opacity:1;transform:none}\n}";
  document.head.append(style);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",installAudioSettings,{once:true});
})();