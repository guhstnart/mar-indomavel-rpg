/* Combate da Mesa do Mestre */
(function(){
"use strict";
var KEY="mi_mestre_combate_v1", fichas=window.MI_PLAYER_DATA||[], state=load()||{ativo:false,rodada:1,atual:0,seq:0,participantes:[],snapshot:null,ordemManual:false};
state.ordemManual=!!state.ordemManual;
var $=function(id){return document.getElementById(id);};
var n=function(v){var x=Number(v);return Number.isFinite(x)?x:0;};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){return null;}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){alert("Não foi possível salvar o combate neste navegador.");}}
function desValue(attrs){if(!attrs)return 10;var keys=Object.keys(attrs),key=keys.find(function(k){return /^(des|dex|agi|destreza|agilidade|agility|dexterity)$/i.test(k);});if(!key)return 10;var v=attrs[key];return n(v&&typeof v==="object"?(v.base!=null?v.base:(v.valor!=null?v.valor:v.value)):v)||10;}
function mod(v){return Math.floor((n(v)-10)/2);}
function player(id){var live=window.MI_PLAYER_DATA||fichas||[];return live.find(function(f){return String(f.id)===String(id);})||fichas.find(function(f){return String(f.id)===String(id);});}
function btn(label,fn,cls){var b=document.createElement("button");b.type="button";b.textContent=label;b.className=cls||"";b.addEventListener("click",fn);return b;}
function participants(){return state.participantes||[];}
function ordered(){var list=participants().slice();return state.ordemManual?list:list.sort(function(a,b){return b.iniciativa-a.iniciativa||b.des-a.des||a.seq-b.seq;});}
function participantNpc(p){return p&&p.tipo==="npc"?npcs.find(function(x){return x.id===p.id;}):null;}
function playerAccent(id){return (window.MI_PLAYER_COLORS&&window.MI_PLAYER_COLORS[id])||"#d5a65d";}
function identityMarker(p){
 var marker=document.createElement("span");marker.className="battle-row-identity";
 if(p.tipo==="player"){marker.classList.add("player");marker.title="Jogador";var image=document.createElement("img");image.src="SimboloRpg2.png";image.alt="Jogador";marker.append(image);}
 else{var npc=participantNpc(p),relation=npc&&npc.relacao||"neutro";
  if(relation==="aliado"){marker.classList.add("ally");marker.title="NPC aliado";marker.innerHTML='<svg viewBox="0 0 32 32" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="10" r="4.2" fill="currentColor" fill-opacity=".16"/><circle cx="23" cy="12" r="3.2" fill="currentColor" fill-opacity=".12"/><path d="M3.5 27c.4-5.1 3-8 7.5-8s7.1 2.9 7.5 8M18 20c4.9-2.2 9.3.5 10.1 5.7"/></svg>';}
  else if(relation==="inimigo"){marker.classList.add("enemy");marker.title="NPC inimigo · espadas cruzadas";marker.innerHTML='<svg viewBox="0 0 32 32" width="25" height="25" fill="none" aria-hidden="true"><path d="M4 2.5 8.7 4 26.5 21.8 22.7 25.6 5 7.8 4 2.5Z" fill="#c92f48" stroke="#ff7d8d" stroke-width="1.1" stroke-linejoin="round"/><path d="m28 2.5-4.7 1.5L5.5 21.8l3.8 3.8L27 7.8l1-5.3Z" fill="#c92f48" stroke="#ff7d8d" stroke-width="1.1" stroke-linejoin="round"/><path d="m20.4 20.3 7.1 7.1m-3.4-9.9 4.7 4.7M11.6 20.3l-7.1 7.1m3.4-9.9-4.7 4.7" stroke="#ffb5bf" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="m14 14 4 4" stroke="#7b1428" stroke-width="1.4" stroke-linecap="round"/></svg>';}
  else{marker.classList.add("neutral");marker.title="NPC neutro";marker.innerHTML='<svg viewBox="0 0 32 32" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="16" cy="10" r="5" fill="currentColor" fill-opacity=".15"/><path d="M5 28c.5-6.3 4.4-9.5 11-9.5S26.5 21.7 27 28"/></svg>';}
 }
 return marker;
}

function miniResourceBars(p){
 var source=p.tipo==="npc"?(participantNpc(p)||p):(player(p.id)||p);
 if(!source)return null;
 var wrap=document.createElement("span");
 wrap.className="battle-mini-vitals";
 wrap.style.cssText="display:flex;flex-direction:column;gap:4px;width:116px;max-width:100%;min-width:74px;margin-top:4px;flex:0 1 116px;align-self:flex-start;";
 [{key:"hp",label:"Vida",currentKeys:["hpAtual"],maxKeys:["hpMax"],color:"#e34c5d"},{key:"st",label:"Estamina",currentKeys:["stAtual"],maxKeys:["stMax"],color:"#d9ad57"}].forEach(function(spec){
  function read(keys){
   for(var i=0;i<keys.length;i++){
    var value=source[keys[i]];
    if((value===undefined||value===null||value==="")&&p!==source)value=p[keys[i]];
    if(value!==undefined&&value!==null&&value!==""){
     var parsed=Number(value);if(Number.isFinite(parsed))return parsed;
    }
   }
   return null;
  }
  var current=read(spec.currentKeys),maximum=read(spec.maxKeys);
  if(current===null||maximum===null||maximum<=0)return;
  current=Math.max(0,Math.min(maximum,current));
  var item=document.createElement("span");
  item.className="battle-mini-vital "+spec.key;
  item.style.cssText="display:block;width:100%;height:6px;min-height:6px;overflow:hidden;border-radius:99px;background:rgba(255,255,255,.13);";
  var track=document.createElement("span");
  track.style.cssText="display:block;width:100%;height:6px;min-height:6px;overflow:hidden;border-radius:99px;background:rgba(255,255,255,.13);";
  var fill=document.createElement("span");
  fill.style.cssText="display:block;height:100%;width:"+Math.max(0,Math.min(100,current/maximum*100))+"%;min-width:0;border-radius:99px;background:"+spec.color+";box-shadow:0 0 5px "+spec.color+"88;";
  track.appendChild(fill);item.appendChild(track);
  item.title=spec.label+": "+current+" / "+maximum;
  item.setAttribute("role","img");
  item.setAttribute("aria-label",p.nome+" · "+spec.label+": "+current+" de "+maximum);
  wrap.appendChild(item);
 });
 return wrap.childElementCount?wrap:null;
}
function showConditionDetails(p,condition){
 var d=modal(esc(condition.nome||"Condição"),"Detalhes do efeito ativo em "+esc(p.nome)+".");d.classList.add("battle-condition-modal");
 var content=document.createElement("div");content.className="battle-condition-detail";
 function field(title,value){if(!value)return;var item=el("section","","battle-condition-detail-item");item.append(el("strong",title),el("p",value));content.append(item);}
 field("Alvo",condition.alvo==="fen"?"Fen":"Personagem");
 field("Efeito",condition.efeito||condition.nota||"Nenhum efeito adicional registrado.");
 field("Como curar",condition.cura||"Remover manualmente quando a condição terminar.");
 field("Observações",condition.desc||"Nenhuma observação.");
 field("Duração",p.tipo==="player"?(Number(condition.turnos)>0?condition.turnos+" turno(s) restante(s)":"Até curar"):(Number(condition.duracao)>0?condition.duracao+" turno(s) restante(s)":"Até curar"));
 var origin=el("p",condition.origem==="jogador"?"Aplicada pelo jogador.":condition.origem==="mestre"?"Aplicada pelo Mestre.":"Condição ativa.","battle-condition-origin");
 var actions=document.createElement("div");actions.className="battle-modal-actions";
 actions.append(btn("Fechar",function(){d.close();}),btn("Gerenciar condições",function(){d.close();setTimeout(function(){manageEffects(p);},60);},"forte"));
 d.append(content,origin,actions);
}
var css=document.createElement("style");
css.textContent=".battle-panel{margin-top:14px;padding:16px;border:1px solid #b58c4d77;border-radius:14px;background:linear-gradient(145deg,#211519,#110d0f);box-shadow:0 10px 28px #0004}.battle-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.battle-head h2{font:22px Georgia,serif;color:#f1dfbd;margin:0}.battle-muted{font-size:12px;color:#b9a7a9;line-height:1.45}.battle-tools,.battle-actions{display:flex;gap:7px;flex-wrap:wrap}.battle-list,.battle-picker{display:grid;gap:7px;margin-top:12px}.battle-row{display:grid;grid-template-columns:40px minmax(0,1fr) auto auto;align-items:center;gap:10px;padding:10px 12px;background:#0b080a88;border:1px solid #ffffff16;border-radius:10px}.battle-row-controls{display:flex;align-items:center;gap:4px}.battle-row-controls button{min-width:28px;width:28px;height:28px;padding:0;display:grid;place-items:center;font-size:13px;color:#e6c77e;background:#2a2022;border-color:#9c794d66}.battle-row-controls button:last-child{color:#ff9a9e;background:#3a2024;border-color:#9c3c4666}.battle-row-controls button:disabled{opacity:.25;cursor:not-allowed}.battle-row-controls button:not(:disabled):hover{border-color:#e0b35a;background:#493039}.battle-row.current{border-color:#d5a65d;box-shadow:inset 3px 0 #d5a65d,0 0 18px #d5a65d18;background:linear-gradient(90deg,#59303966,#100b0d)}.battle-order{font:18px Georgia,serif;color:#d7b36e;text-align:center}.battle-name{font-weight:700;overflow-wrap:anywhere}.battle-detail{display:block;font-size:11px;color:#b9a7a9;margin-top:3px}.battle-total{font:bold 22px Georgia,serif;color:#f1e2c5;text-align:right}.battle-empty{padding:20px;text-align:center;color:#b9a7a9;border:1px dashed #ffffff22;border-radius:10px;margin-top:12px}.battle-modal{width:min(720px,95vw);max-height:88vh;overflow:auto;background:#151012;color:#f1e9e4;border:1px solid #d5a65d;border-radius:14px}.battle-modal h3{font:21px Georgia,serif;color:#e7c77f;margin:0 0 5px}.battle-pick{display:grid;grid-template-columns:22px minmax(0,1fr) 105px;gap:9px;align-items:center;padding:9px;background:#0d090b;border:1px solid #ffffff16;border-radius:9px}.battle-pick input[type=checkbox]{width:17px;height:17px;accent-color:#b83a45}.battle-pick input[type=number],.battle-search{width:100%;min-width:0;background:#21191c;color:#f4ece9;border:1px solid #ffffff25;border-radius:7px;padding:8px}.battle-modal-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:14px}.battle-round{font:30px Georgia,serif;color:#e4c17b}.battle-current-bar{display:grid;grid-template-columns:minmax(0,1fr) minmax(130px,.65fr) auto;align-items:center;gap:14px;background:linear-gradient(110deg,#351e23,#211519);border:1px solid #a83c48;border-radius:10px;padding:14px;margin-top:12px}.battle-current-info,.battle-next-info{display:grid;gap:4px;min-width:0}.battle-current-bar strong{font:20px Georgia,serif;overflow-wrap:anywhere}.battle-current-label{font-size:9px;color:#f2d18a;letter-spacing:.08em;text-transform:uppercase}.battle-next-info{padding-left:14px;border-left:1px solid #ffffff20}.battle-next-info span{font-size:9px;color:#b9a7a9;letter-spacing:.08em}.battle-next-info strong{font:15px Georgia,serif;color:#e6c77e}.battle-row{grid-template-columns:34px minmax(0,1fr) minmax(80px,auto) auto auto}.battle-row-effects{display:flex;align-items:center;justify-content:flex-start;gap:4px;flex-wrap:wrap;min-width:0}.battle-effect-tag{font-size:10px;color:#f1c6a1;background:#71313a44;border:1px solid #a94c5866;border-radius:20px;padding:3px 7px;white-space:nowrap}.battle-effect-button{padding:5px 8px;font-size:10px;min-height:27px;color:#e5c77e;background:#21191c;border-color:#a7834b55;white-space:nowrap}.battle-effects-list{display:grid;gap:7px;margin:12px 0}.battle-effect-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 11px;background:#0d090b;border:1px solid #ffffff18;border-radius:9px}.battle-effect-copy{display:grid;gap:3px}.battle-effect-copy small{font-size:11px;color:#b9a7a9}.battle-effect-form{display:grid;grid-template-columns:1.2fr .65fr;gap:9px;margin-top:12px}.battle-effect-form label{display:grid;gap:5px;font-size:11px;color:#c9b8b8}.battle-effect-form input,.battle-effect-form select{width:100%;min-width:0;background:#21191c;color:#f4ece9;border:1px solid #ffffff25;border-radius:7px;padding:9px;font:inherit}.battle-effect-note{grid-column:1/-1}.battle-tag{font-size:10px;border:1px solid #a7834b66;color:#e3c47f;padding:3px 7px;border-radius:20px}.npc-reserve-search{display:grid;grid-template-columns:1.5fr repeat(3,minmax(100px,1fr));gap:7px;padding:10px;border-bottom:1px solid #ffffff12}.npc-reserve-search input,.npc-reserve-search select{min-width:0;width:100%;background:#21191c;color:#f4ece9;border:1px solid #ffffff22;border-radius:7px;padding:8px;font:12px system-ui}.npc-order-tools{display:inline-flex;gap:4px;margin-left:auto}.npc-order-tools button{padding:3px 7px;min-height:26px;font-size:11px;background:#2b2022;border-color:#a7834b55}.npc-list-state.in-combat{color:#f2d18a;border-color:#b58c4d;background:#a7834b22}.battle-npc-section{margin-top:16px;padding-top:14px;border-top:1px solid #b58c4d44}.battle-npc-heading{font:19px Georgia,serif;color:#e8cc91;margin:0 0 11px}.battle-fast-resources{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.battle-resource-action{display:grid;grid-template-columns:1fr auto;gap:6px;align-items:center;padding:8px;background:#09070855;border:1px solid #ffffff16;border-radius:8px}.battle-resource-action>span{font-size:11px;color:#d9c6a1;font-weight:700}.battle-resource-action input{width:62px;min-width:0;padding:5px;text-align:center;font-size:12px}.battle-resource-buttons{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:6px}.battle-resource-buttons button{padding:6px 8px;font-size:11px;min-height:30px}.battle-resource-buttons button:first-child{border-color:#a83c48;background:#382126}.battle-resource-buttons button:last-child{border-color:#558968;background:#203329}@media(max-width:620px){.battle-fast-resources{grid-template-columns:1fr}.battle-resource-action{grid-template-columns:1fr 76px}.battle-resource-buttons button{min-height:34px}}@media(max-width:620px){.battle-panel{padding:12px}.battle-current-bar{grid-template-columns:1fr auto;gap:10px}.battle-next-info{grid-column:1/-1;grid-row:2;border-left:0;border-top:1px solid #ffffff20;padding:9px 0 0}.battle-current-bar .battle-actions{grid-column:1/-1}.battle-row{grid-template-columns:26px minmax(0,1fr) auto;padding:9px}.battle-row-effects{grid-column:2/-1;grid-row:2}.battle-row-controls{grid-column:2/-1;grid-row:3;justify-content:flex-end;gap:2px}.battle-row-controls button{min-width:25px;width:25px;height:29px}.battle-total{font-size:19px}.battle-pick{grid-template-columns:20px minmax(0,1fr) 84px}.npc-reserve-search{grid-template-columns:1fr 1fr}.npc-reserve-search input:first-child{grid-column:1/-1}}";
css.textContent+=String.raw`.mi-master-toast{position:fixed;right:18px;bottom:18px;z-index:9999;max-width:min(420px,calc(100vw - 28px));padding:11px 15px;border:1px solid #bd965a;border-radius:10px;background:#21171a;color:#f6ebdc;box-shadow:0 8px 28px #0009;font:13px/1.4 system-ui,sans-serif;opacity:0;transform:translateY(8px);pointer-events:none;transition:opacity .18s,transform .18s}.mi-master-toast.visible{opacity:1;transform:translateY(0)}.mi-master-toast[data-tone=info]{border-color:#8d7b58}.battle-resource-stack{display:grid;gap:9px}.battle-resource{padding:10px;background:#09070866;border:1px solid #ffffff18;border-radius:10px;display:grid;gap:8px}.battle-resource-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px}.battle-resource-head strong{color:#f0d9d3}.battle-resource-total{font-variant-numeric:tabular-nums;font-weight:700;color:#f7eee8}.battle-resource-track{height:9px;border-radius:20px;background:#ffffff16;overflow:hidden}.battle-resource-track i{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#a32a37,#ef6670);transition:width .2s}.battle-resource.is-stamina .battle-resource-track i{background:linear-gradient(90deg,#9c7435,#e6c16c)}.battle-resource-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.battle-resource-fields label{display:grid;gap:4px;font-size:10px;color:#c9b7b2}.battle-resource-fields input{width:100%;min-width:0;padding:7px 8px;border-radius:7px;background:#21191c;color:#f4ece9;border:1px solid #ffffff25;font:13px system-ui;text-align:center}.battle-resource-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.battle-resource-actions button{min-height:36px;padding:7px 9px;font-size:12px;font-weight:650}.battle-resource-negative{background:#382126;border-color:#a83c48}.battle-resource-positive{background:#203329;border-color:#558968}.npc-attributes div{font-size:10px}.npc-attributes b{font-size:17px}.npc-attribute-bonus{font-size:11px}@media(max-width:420px){.battle-resource{padding:9px}.battle-resource-fields{gap:6px}.battle-resource-fields label{font-size:10px}.battle-resource-actions button{min-height:39px}.mi-master-toast{right:10px;bottom:10px}}`; 
document.head.append(css);
css.textContent+=String.raw`
/* Refinamento visual da Mesa */
.battle-list{gap:9px}
.battle-list-columns{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(var(--battle-list-rows),minmax(0,auto));align-items:start}
.battle-row{grid-template-columns:27px 30px minmax(0,1fr) minmax(0,auto) auto auto;gap:7px;padding:9px 10px;border-left:3px solid var(--battle-accent,#8e7371);min-width:0}
.battle-row.type-npc.relation-aliado{--battle-accent:#59b783;background:linear-gradient(100deg,#18312677,#100b0d)}
.battle-row.type-npc.relation-inimigo{--battle-accent:#d42d43;background:linear-gradient(100deg,#40151f88,#100b0d)}
.battle-row.type-npc.relation-neutro{--battle-accent:#aa956f}
.battle-row.current{border-color:var(--battle-accent,#d5a65d);box-shadow:inset 3px 0 var(--battle-accent,#d5a65d),0 0 14px color-mix(in srgb,var(--battle-accent,#d5a65d) 16%,transparent);background:linear-gradient(95deg,color-mix(in srgb,var(--battle-accent,#d5a65d) 18%,transparent),#100b0d)}
.battle-row-identity{width:28px;height:28px;display:grid;place-items:center;overflow:hidden;border-radius:8px;flex:0 0 28px;background:#171114;border:1px solid #ffffff22}
.battle-row-identity img{width:100%;height:100%;object-fit:contain;padding:1px}
.battle-row-identity.player{background:#120e10;border-color:#b58c4d99}
.battle-row-identity.ally{color:#85d6a5;background:#12271e;border-color:#4c9c70}
.battle-row-identity.enemy{color:#ff6477;background:#310d16;border-color:#cf3047;box-shadow:0 0 10px #a817302e}
.battle-row-identity.neutral{color:#d7c29a;background:#29231a;border-color:#9d8555}
.battle-name-cell{display:flex;align-items:center;gap:8px;min-width:0}
.battle-name-copy{min-width:0;flex:1}
.battle-name{font-size:13px;line-height:1.25;overflow-wrap:anywhere}
.battle-row.type-player .battle-name{font-weight:800;text-shadow:0 0 10px color-mix(in srgb,var(--battle-accent) 45%,transparent)}
.battle-row.type-npc.relation-inimigo .battle-name{color:#ff9ba7}
.battle-row.type-npc.relation-aliado .battle-name{color:#a1e4bb}
.battle-row-effects{max-width:100%;gap:4px}
.battle-effect-tag{cursor:pointer;transition:background .15s,border-color .15s,transform .15s}
.battle-effect-tag:hover{background:#9a3c4d77;border-color:#d27a83;transform:translateY(-1px)}
.battle-effect-tag:focus-visible{outline:2px solid #e4bd70;outline-offset:2px}
.battle-effect-tag.condition-clickable{font:10px system-ui,sans-serif}
.battle-total{font-size:20px;min-width:22px}
.battle-row-controls{gap:3px}
.battle-row-controls button{min-width:25px;width:25px;height:27px}
.battle-resource{padding:9px;gap:7px}
.battle-resource-fields{display:grid;grid-template-columns:minmax(58px,.85fr) minmax(62px,1fr) 32px 32px;align-items:end;gap:5px}
.battle-resource-fields label{font-size:9px;gap:3px;min-width:0;white-space:nowrap}
.battle-resource-fields input{height:31px;padding:5px 4px;font-size:11px}
.battle-resource-fields button{width:32px;min-width:32px;height:31px;min-height:31px;padding:0;display:grid;place-items:center;border-radius:7px;font-size:16px;font-weight:800}
.battle-resource-fields .battle-resource-negative{background:#3a2026;border:1px solid #a83c48;color:#ffb5bc}
.battle-resource-fields .battle-resource-positive{background:#20352b;border:1px solid #558968;color:#a8e0b8}
.battle-resource-fields button:hover{filter:brightness(1.18)}
.battle-resource-actions{display:none}
.battle-condition-detail{display:grid;gap:8px;margin:12px 0}
.battle-condition-detail-item{padding:9px 11px;background:#0d090b;border:1px solid #ffffff17;border-radius:8px}
.battle-condition-detail-item strong{display:block;color:#e6c77e;font-size:10px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}
.battle-condition-detail-item p{margin:0;color:#efe5df;font-size:12px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.battle-condition-origin{font-size:10px;color:#b9a7a9}
@media(min-width:1100px){.battle-list-columns .battle-row{min-height:58px}}
@media(max-width:1099px){.battle-list-columns{grid-auto-flow:row;grid-template-columns:minmax(0,1fr);grid-template-rows:none}}
@media(max-width:620px){
 .battle-row{grid-template-columns:24px 26px minmax(0,1fr) auto;padding:8px;gap:6px}
 .battle-row-identity{width:25px;height:25px;flex-basis:25px}
 .battle-name-cell{grid-column:3;grid-row:1}
 .battle-row-effects{grid-column:2/-1;grid-row:2;max-width:none}
 .battle-row-controls{grid-column:2/-1;grid-row:3;justify-content:flex-end}
 .battle-total{grid-column:4;grid-row:1;font-size:18px}
 .battle-resource{padding:8px}
 .battle-resource-fields{grid-template-columns:minmax(48px,.8fr) minmax(52px,1fr) 30px 30px;gap:4px}
 .battle-resource-fields button{width:30px;min-width:30px;height:30px;min-height:30px}
}
@media(max-width:360px){.battle-resource-fields{grid-template-columns:minmax(44px,.8fr) minmax(48px,1fr) 28px 28px;gap:3px}.battle-resource-fields button{width:28px;min-width:28px}}
`;
css.textContent+=String.raw`
.battle-condition-modal{width:min(540px,93vw);max-height:86vh;padding:15px 16px;background:linear-gradient(145deg,#171214,#100d0f);border-color:#a7834b;border-radius:12px;box-shadow:0 18px 60px #000b}
.battle-condition-modal h3{font:19px Georgia,serif;margin:0 0 3px;color:#e8ca8a}
.battle-condition-modal>p{font-size:11px;line-height:1.35;margin:0 0 10px;color:#b9a7a9}
.battle-condition-modal .battle-effects-list{display:grid;gap:5px;max-height:145px;overflow:auto;margin:8px 0;padding:1px}
.battle-condition-modal .battle-effect-item{padding:7px 9px;border-radius:7px;min-height:36px}
.battle-condition-modal .battle-effect-copy{gap:2px}.battle-condition-modal .battle-effect-copy strong{font-size:12px}.battle-condition-modal .battle-effect-copy small{font-size:10px}
.battle-condition-modal .battle-effect-item button{padding:5px 8px;font-size:10px;min-height:27px}
.battle-condition-modal .battle-effect-form{grid-template-columns:minmax(0,1.2fr) 92px;gap:7px;margin-top:9px}
.battle-condition-modal .battle-effect-form .battle-preset-field,.battle-condition-modal .battle-effect-form .battle-effect-note,.battle-condition-modal .battle-effect-form .battle-effect-wide{grid-column:1/-1}
.battle-condition-modal .battle-effect-form textarea,.battle-condition-modal .battle-effect-form select{width:100%;min-width:0;min-height:34px;padding:7px 8px;border-radius:7px;background:#21191c;color:#f4ece9;border:1px solid #ffffff25;font:12px system-ui}
.battle-condition-modal .battle-effect-form textarea{min-height:44px;resize:vertical}
.battle-condition-modal .battle-effect-form label{gap:3px;font-size:10px}
.battle-condition-modal .battle-effect-form input{padding:7px 8px;min-height:34px;font-size:12px}
.battle-condition-modal .battle-effect-note{grid-column:auto}
.battle-condition-modal .battle-modal-actions{margin-top:10px;gap:6px}
.battle-condition-modal .battle-modal-actions button{min-height:33px;padding:6px 11px;font-size:11px}
@media(max-width:520px){.battle-condition-modal{padding:13px}.battle-condition-modal .battle-effect-form{grid-template-columns:minmax(0,1fr) 82px}.battle-condition-modal .battle-effect-note{grid-column:1/-1}.battle-condition-modal .battle-modal-actions{justify-content:stretch}.battle-condition-modal .battle-modal-actions button{flex:1}}
`;
var stage=document.querySelector(".npc-stage"),panel=document.createElement("section");
panel.className="battle-panel";panel.id="battle-panel";
panel.innerHTML='<div class="battle-head"><div><span class="rotulo">Ordem de combate</span><h2>⚔ Combate</h2><p class="battle-muted" id="battle-status">Prepare uma batalha selecionando os participantes.</p></div><div class="battle-tools" id="battle-tools"></div></div><div id="battle-body"></div>';
if(stage)stage.append(panel);
var tools=$("battle-tools"),body=$("battle-body");
function modal(title,subtitle){var d=document.createElement("dialog");d.className="battle-modal";d.innerHTML="<h3>"+title+"</h3><p class='battle-muted'>"+subtitle+"</p>";document.body.append(d);d.addEventListener("close",function(){d.remove();});d.showModal();return d;}

function notifyMaster(message,tone){
 var toast=$("mi-master-toast");
 if(!toast){toast=document.createElement("div");toast.id="mi-master-toast";toast.className="mi-master-toast";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");document.body.append(toast);}
 toast.textContent=message;toast.dataset.tone=tone||"success";toast.classList.add("visible");
 clearTimeout(window.__miMasterToastTimer);window.__miMasterToastTimer=setTimeout(function(){toast.classList.remove("visible");},3000);
}
window.mostrarAvisoMesa=notifyMaster;
function saveCombatNpcResource(npcId,key,value,message){
 var npc=npcPorId(npcId);if(!npc)return false;
 if(String(value).trim()===""){notifyMaster("Informe um valor válido para "+(key==="hpAtual"?"vida":"estamina")+".","info");return false;}
 var maxKey=key==="hpAtual"?"hpMax":"stMax",max=n(npc[maxKey]),old=n(npc[key]);
 var next=Math.max(0,Math.min(max,Math.round(n(value))));
 if(next===old){notifyMaster(message||"O recurso não sofreu alteração.","info");return false;}
 npc[key]=next;if(salvarNpcs()===false){npc[key]=old;return false;}
 render();notifyMaster((message||"Recurso atualizado.")+" "+npc.nome+": "+next+"/"+max+".");return true;
}
function combatResourceQuick(n,key,label){
 var hp=key==="hpAtual",maxKey=hp?"hpMax":"stMax";
 var current=Math.max(0,Number(n[key])||0),max=Math.max(1,Number(n[maxKey])||0);
 var box=el("section","","npc-card-quick-vital "+(hp?"hp":"st"));
 var head=el("div","","npc-card-quick-vital-head");
 head.append(el("span",label,"npc-card-quick-label"),el("strong",current+" / "+max,"npc-card-quick-total"));
 var track=el("div","","npc-card-quick-track"),fill=el("i");fill.style.width=(Math.max(0,Math.min(100,current/max*100)))+"%";track.append(fill);
 var controls=el("div","","npc-card-quick-controls"),quantity=document.createElement("input");
 quantity.type="number";quantity.min="1";quantity.step="1";quantity.value="1";quantity.inputMode="numeric";
 quantity.setAttribute("aria-label","Quantidade para ajustar "+label+" de "+n.nome);quantity.title="Quantidade a alterar";
 function adjust(direction){
  var live=npcPorId(n.id);if(!live)return;
  var q=Math.floor(Number(quantity.value));if(!Number.isFinite(q)||q<1){quantity.focus();notifyMaster("Informe uma quantidade maior que zero.","info");return;}
  var before=Math.max(0,Number(live[key])||0),limit=Math.max(0,Number(live[maxKey])||0);
  var after=direction<0?Math.max(0,before-q):Math.min(limit,before+q);
  if(after===before){notifyMaster(direction<0?label+" já está zerado.":label+" já está no máximo.","info");return;}
  saveCombatNpcResource(n.id,key,after,(hp?(direction<0?"Dano":"Cura"):(direction<0?"Estamina gasta":"Estamina recuperada"))+" ("+Math.abs(after-before)+").");
 }
 var minus=btn("−",function(){adjust(-1);},"npc-card-quick-minus");
 minus.title=hp?"Aplicar dano":"Gastar estamina";minus.setAttribute("aria-label",minus.title+" em "+n.nome);
 var plus=btn("+",function(){adjust(1);},"npc-card-quick-plus");
 plus.title=hp?"Curar vida":"Recuperar estamina";plus.setAttribute("aria-label",plus.title+" em "+n.nome);
 controls.append(minus,quantity,plus);box.append(head,track,controls);return box;
}
function combatResource(n,key,label){
 var toNumber=function(value){var parsed=Number(value);return Number.isFinite(parsed)?parsed:0;};
 var hp=key==="hpAtual",maxKey=hp?"hpMax":"stMax",max=Math.max(1,toNumber(n[maxKey])),current=Math.max(0,Math.min(max,toNumber(n[key])));
 var box=document.createElement("section");box.className="battle-resource "+(hp?"is-health":"is-stamina");
 var head=document.createElement("div");head.className="battle-resource-head";
 var title=document.createElement("strong");title.textContent=label;
 var total=document.createElement("span");total.className="battle-resource-total";total.textContent=current+" / "+max;head.append(title,total);
 var track=document.createElement("div");track.className="battle-resource-track";var fill=document.createElement("i");fill.style.width=(current/max*100)+"%";track.append(fill);
 var fields=document.createElement("div");fields.className="battle-resource-fields";
 var currentLabel=document.createElement("label");currentLabel.textContent="Atual";
 var currentInput=document.createElement("input");currentInput.type="number";currentInput.min="0";currentInput.max=String(max);currentInput.step="1";currentInput.value=String(current);currentInput.setAttribute("aria-label",label+" atual de "+n.nome);currentLabel.append(currentInput);
 var amountLabel=document.createElement("label");amountLabel.textContent="Qtd.";
 var amount=document.createElement("input");amount.type="number";amount.min="1";amount.step="1";amount.placeholder="Qtd.";amount.inputMode="numeric";amount.setAttribute("aria-label",hp?"Quantidade de dano ou cura para "+n.nome:"Quantidade de estamina para "+n.nome);amountLabel.append(amount);
 currentInput.addEventListener("change",function(){saveCombatNpcResource(n.id,key,currentInput.value,label+" alterado manualmente.");});
 function apply(direction){
  var quantity=Math.floor(Number(amount.value));if(!Number.isFinite(quantity)||quantity<1){amount.focus();notifyMaster("Informe uma quantidade maior que zero.","info");return;}
  var live=npcPorId(n.id);if(!live)return;var before=toNumber(live[key]),limit=toNumber(live[maxKey]);
  var after=direction<0?Math.max(0,before-quantity):Math.min(limit,before+quantity),actual=Math.abs(after-before);
  if(!actual){notifyMaster(direction<0?label+" já está zerado.":label+" já está no máximo.","info");return;}
  var verb=hp?(direction<0?"Dano":"Cura"):(direction<0?"Estamina gasta":"Estamina recuperada");saveCombatNpcResource(n.id,key,after,verb+" ("+actual+").");
 }
 var minus=btn("−",function(){apply(-1);},"battle-resource-negative");minus.title=hp?"Aplicar dano":"Gastar estamina";minus.setAttribute("aria-label",minus.title+" em "+n.nome);
 var plus=btn("+",function(){apply(1);},"battle-resource-positive");plus.title=hp?"Aplicar cura":"Recuperar estamina";plus.setAttribute("aria-label",plus.title+" em "+n.nome);
 fields.append(currentLabel,amountLabel,minus,plus);
 box.append(head,track,fields);return box;
}
function renderCombatNpcCards(host){
 if(!host)return;
 var active=participants().filter(function(p){return p.tipo==="npc";}).map(function(p){return npcs.find(function(n){return n.id===p.id;});}).filter(Boolean);
 host.replaceChildren();
 if(!active.length){host.append(el("p","Nenhum NPC participa deste combate.","npc-empty"));return;}
 active.forEach(function(n){
  var card=el("article","","npc-combat-card relation-"+(n.relacao||"neutro"));
  var relationAccent=({aliado:"#59b783",inimigo:"#d42d43",neutro:"#aa956f"})[n.relacao]||"#aa956f";card.style.setProperty("--npc-accent",relationAccent);
  var top=el("div","","npc-card-head"),avatar=el("div","","npc-avatar");
  if(n.avatarData){var img=el("img");img.src=n.avatarData;img.alt="Retrato de "+n.nome;avatar.append(img);}else avatar.append(n.natureza==="criatura"?"🐉":n.natureza==="humanoide"?"♟":"?");
  var identity=el("div","","npc-card-head-main"),badges=el("div","","npc-card-badges"),nameLine=el("div","","npc-card-name-line");
  nameLine.append(identityMarker({id:n.id,tipo:"npc",nome:n.nome}));nameLine.append(el("h3",n.nome,"npc-card-name"));
  identity.append(nameLine,el("div",[n.especie,n.funcao].filter(Boolean).join(" · ")||"NPC","npc-meta"));
  if(n.origem||n.cidade)identity.append(el("div",[n.origem?"Origem: "+n.origem:"",n.cidade?"Local: "+n.cidade:""].filter(Boolean).join(" · "),"npc-meta"));
  badges.append(el("span",({aliado:"Aliado",inimigo:"Inimigo",neutro:"Neutro"})[n.relacao]||"Neutro","npc-relation "+(n.relacao||"neutro")));
  badges.append(el("span",({humanoide:"Humanoide",criatura:"Criatura","nao-definido":"Não definida"})[n.natureza]||"Não definida","npc-nature-pill"));
  var ca=el("div","","npc-ca");ca.append("CA",el("b",String(n.ca??"—")));top.append(avatar,identity,badges,ca);
  var quickVitals=el("div","","npc-card-quick-vitals");
  quickVitals.append(combatResourceQuick(n,"hpAtual","❤ Vida"),combatResourceQuick(n,"stAtual","⚡ Estamina"));
  var attrs=el("div","","npc-attributes");
  var attributeNames={forca:"Força",agilidade:"Agilidade",vigor:"Vigor",intelecto:"Intelecto",percepcao:"Percepção",presenca:"Presença"};
  npcAttrKeys.forEach(function(k){
   var item=el("div","","npc-attribute-cell");item.title=attributeNames[k];
   item.append(el("span",npcAttrLabels[k],"npc-attribute-label"),el("b",String(n.atributos?.[k]??10)),el("small",formatarBonus(bonusAtributo(n.atributos?.[k]??10)),"npc-attribute-bonus"));attrs.append(item);
  });
  var attributeSection=el("section","","npc-card-section npc-card-attribute-section");
  attributeSection.append(el("div","Atributos e bônus","npc-card-section-title"),attrs);
  var skillList=Array.isArray(n.habilidades)?n.habilidades:[];
  var skills=el("details","","npc-skills-view"),summary=el("summary","","npc-skills-summary");
  summary.append(el("span","Habilidades e técnicas"),el("span",String(skillList.length),"npc-skills-count"));skills.append(summary);
  if(skillList.length)skillList.forEach(function(skill){
   var description=skill.descricao||skill.description||"";
   var item=el(description?"details":"div","","npc-skill-view-item"),head=el(description?"summary":"div","","npc-skill-view-head");
   head.append(el("strong",skill.nome||skill.name||"Habilidade"),el("span",skill.tipo||"Especial","npc-meta"));item.append(head);
   var tags=el("div","","npc-skill-tags");
   if(skill.custo)tags.append(el("span",skill.custo,"tag"));if(skill.formula)tags.append(el("span",skill.formula,"tag"));
   if(tags.childElementCount)item.append(tags);
   if(description)item.append(el("p",description,"npc-skill-description"));
   skills.append(item);
  });
  else skills.append(el("p","Nenhuma habilidade cadastrada.","npc-help"));
  var actions=el("div","","npc-card-actions");actions.append(botaoNpc("Editar ficha",function(){abrirEditorNpc(n.id);}),botaoNpc("＋ Habilidade",function(){abrirEditorNpc(n.id);abrirEditorSkill();}));
  var expandedIds=window.__miNpcBattleCardExpandedIds||(window.__miNpcBattleCardExpandedIds=new Set());
  var details=el("details","","npc-card-details");
  var detailsSummary=el("summary","","npc-card-details-summary");
  var detailsLabel=el("span",expandedIds.has(String(n.id))?"Ocultar detalhes do NPC":"Ver detalhes do NPC","npc-card-expand-label");
  var quickPreview=el("span",skillList.length+" habilidade(s) · atributos e ficha completa","npc-card-expand-preview");
  var expandIcon=el("span","⌄","npc-card-expand-icon");
  detailsSummary.append(detailsLabel,quickPreview,expandIcon);
  var detailsBody=el("div","","npc-card-details-body");
  function setNpcCardExpanded(open){
   details.open=!!open;
   if(open)expandedIds.add(String(n.id));else expandedIds.delete(String(n.id));
   detailsLabel.textContent=open?"Ocultar detalhes do NPC":"Ver detalhes do NPC";
   detailsSummary.setAttribute("aria-label",(open?"Recolher":"Expandir")+" recursos, atributos e habilidades de "+n.nome);
   detailsSummary.setAttribute("aria-expanded",String(!!open));
  }
  details.open=expandedIds.has(String(n.id));
  detailsSummary.setAttribute("aria-label",(details.open?"Recolher":"Expandir")+" recursos, atributos e habilidades de "+n.nome);
  detailsSummary.setAttribute("aria-expanded",String(details.open));
  detailsSummary.addEventListener("click",function(event){
   event.preventDefault();
   setNpcCardExpanded(!details.open);
  });
  var collapseRow=el("div","","npc-card-collapse-row");
  collapseRow.append(btn("− Recolher ficha",function(){setNpcCardExpanded(false);},"npc-card-collapse-button"));
  detailsBody.append(collapseRow,attributeSection,skills,actions);
  details.append(detailsSummary,detailsBody);
  details.addEventListener("toggle",function(){setNpcCardExpanded(details.open);});
  card.append(top,quickVitals,details);host.append(card);
 });
}

function updatePlayerConditions(id,transform){
 if(!window.firebase||!firebase.apps||!firebase.apps.length)return Promise.reject(new Error("Firebase não está disponível."));
 var ref=firebase.firestore().collection("fichas").doc(id);
 return firebase.firestore().runTransaction(async function(tx){
  var snap=await tx.get(ref);if(!snap.exists)throw new Error("A ficha de "+id+" não foi encontrada.");
  var data=snap.data()||{},raw=data.json, ficha=typeof raw==="string"?JSON.parse(raw||"null"):raw;
  if(!ficha||typeof ficha!=="object")throw new Error("A ficha de "+id+" não contém dados válidos.");
  var atual=Array.isArray(ficha.condicoes)?ficha.condicoes:[];
  ficha.condicoes=transform(atual);
  tx.set(ref,{json:JSON.stringify(ficha),versao:Number(data.versao||0)+1,atualizado:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
  return ficha.condicoes;
 });
}
function conditionPresetOptions(select){
 var placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Condição personalizada";select.append(placeholder);
 (window.MI_CONDITION_PRESETS||[]).forEach(function(preset){var option=document.createElement("option");option.value=preset.id;option.textContent=preset.nome;select.append(option);});
}
function presetById(id){return (window.MI_CONDITION_PRESETS||[]).find(function(preset){return preset.id===id;})||null;}
function managePlayerConditions(p){
 var d=modal("Condições · "+esc(p.nome),"Escolha uma predefinição. A condição será compartilhada com a ficha do jogador.");
 d.classList.add("battle-condition-modal");
 var list=document.createElement("div");list.className="battle-effects-list";d.append(list);
 function paint(items){
  p.condicoes=Array.isArray(items)?items:[];
  list.replaceChildren();
  if(!p.condicoes.length){list.append(el("p","Nenhuma condição ativa.","battle-muted"));return;}
  p.condicoes.forEach(function(condition,index){
   var item=el("div","","battle-effect-item"),copy=el("div","","battle-effect-copy");
   var duration=Number(condition.turnos)>0?condition.turnos+" turno(s) restante(s)":"Até curar";
   copy.append(el("strong",(condition.alvo==="fen"?"Fen · ":"")+(condition.nome||"Condição")),el("small",duration));
   if(condition.efeito)copy.append(el("small","Efeito: "+condition.efeito));
   if(condition.cura)copy.append(el("small","Cura: "+condition.cura));
   if(condition.desc)copy.append(el("small","Obs.: "+condition.desc));
   item.append(copy,btn("Remover",async function(){
    try{var updated=await updatePlayerConditions(p.id,function(items){return items.filter(function(x,i){if(condition.id)return x.id!==condition.id;return !(i===index&&x.nome===condition.nome);});});paint(updated);render();notifyMaster("Condição removida da ficha de "+p.nome+".");}
    catch(error){notifyMaster("Não foi possível remover a condição: "+error.message,"info");}
   }));list.append(item);
  });
 }
 paint(p.condicoes||player(p.id)?.condicoes||[]);
 var form=document.createElement("div");form.className="battle-effect-form";
 var targetSelect=null;
 if(p.id==="soul-henri"){
  var targetLabel=document.createElement("label");targetLabel.className="battle-preset-field";targetLabel.textContent="Aplicar em";
  targetSelect=document.createElement("select");targetSelect.innerHTML='<option value="personagem">Soul Henri</option><option value="fen">Fen</option>';targetLabel.append(targetSelect);form.append(targetLabel);
 }
 var presetLabel=document.createElement("label");presetLabel.className="battle-preset-field";presetLabel.textContent="Predefinição";
 var presetSelect=document.createElement("select");conditionPresetOptions(presetSelect);presetLabel.append(presetSelect);
 var nameLabel=document.createElement("label");nameLabel.textContent="Nome";var name=document.createElement("input");name.placeholder="Nome da condição";name.maxLength=60;nameLabel.append(name);
 var turnsLabel=document.createElement("label");turnsLabel.textContent="Turnos";var rounds=document.createElement("input");rounds.type="number";rounds.min="0";rounds.max="99";rounds.value="0";turnsLabel.append(rounds);
 var effectLabel=document.createElement("label");effectLabel.className="battle-effect-wide";effectLabel.textContent="Efeito";var effect=document.createElement("textarea");effect.maxLength=300;effect.placeholder="Descreva o efeito";effectLabel.append(effect);
 var cureLabel=document.createElement("label");cureLabel.className="battle-effect-wide";cureLabel.textContent="Cura";var cure=document.createElement("textarea");cure.maxLength=180;cure.placeholder="Como remover ou encerrar";cureLabel.append(cure);
 var noteLabel=document.createElement("label");noteLabel.className="battle-effect-note";noteLabel.textContent="Observação (opcional)";var note=document.createElement("input");note.placeholder="Detalhes adicionais";note.maxLength=240;noteLabel.append(note);
 form.append(presetLabel,nameLabel,turnsLabel,effectLabel,cureLabel,noteLabel);
 presetSelect.addEventListener("change",function(){var preset=presetById(presetSelect.value);name.value=preset?preset.nome:"";rounds.value=String(preset?preset.duracaoPadrao:0);effect.value=preset?preset.efeito:"";cure.value=preset?preset.cura:"";});
 var actions=document.createElement("div");actions.className="battle-modal-actions";
 actions.append(btn("Fechar",function(){d.close();}),btn("＋ Aplicar condição",async function(){
  var value=name.value.trim();if(!value){name.focus();return;}
  var turns=Math.max(0,Math.min(99,Math.round(Number(rounds.value)||0))),preset=presetById(presetSelect.value);
  var added={id:"cond-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),presetId:preset?.id||null,alvo:targetSelect?targetSelect.value:"personagem",nome:value,turnos:turns,efeito:effect.value.trim(),cura:cure.value.trim(),desc:note.value.trim(),cor:"#bd5964",origem:"mestre",criadaEm:Date.now()};
  try{var updated=await updatePlayerConditions(p.id,function(items){return items.concat([added]);});paint(updated);presetSelect.value="";name.value="";rounds.value="0";effect.value="";cure.value="";note.value="";render();notifyMaster(value+" aplicado a "+p.nome+".");}
  catch(error){notifyMaster("Não foi possível aplicar a condição: "+error.message,"info");}
 },"forte"));
 d.append(form,actions);
}
window.abrirDetalheCondicaoMestre=function(id,condition){var f=player(id),p={id:id,nome:f&&f.name||id,tipo:"player"};showConditionDetails(p,condition||{});};
function manageNpcEffects(p){
 var d=modal("Condições · "+esc(p.nome),"Escolha uma predefinição ou crie um efeito personalizado para este NPC.");d.classList.add("battle-condition-modal");
 var list=document.createElement("div");list.className="battle-effects-list";d.append(list);
 function paint(){list.replaceChildren();var effects=Array.isArray(p.efeitos)?p.efeitos:[];if(!effects.length)list.append(el("p","Nenhum efeito ativo.","battle-muted"));effects.forEach(function(item,index){var row=el("div","","battle-effect-item"),copy=el("div","","battle-effect-copy");copy.append(el("strong",item.nome),el("small",Number(item.duracao)>0?item.duracao+" turno(s) restante(s)":"Até curar"));if(item.efeito)copy.append(el("small","Efeito: "+item.efeito));if(item.cura)copy.append(el("small","Cura: "+item.cura));if(item.nota)copy.append(el("small","Obs.: "+item.nota));row.append(copy,btn("Remover",function(){var removed=p.efeitos.splice(index,1)[0];save();paint();render();notifyMaster((removed&&removed.nome||"Condição")+" removida de "+p.nome+".");}));list.append(row);});}
 paint();
 var form=document.createElement("div");form.className="battle-effect-form";
 var presetLabel=document.createElement("label");presetLabel.className="battle-preset-field";presetLabel.textContent="Predefinição";var presetSelect=document.createElement("select");conditionPresetOptions(presetSelect);presetLabel.append(presetSelect);
 var nameLabel=document.createElement("label");nameLabel.textContent="Nome";var name=document.createElement("input");name.placeholder="Nome do efeito";name.maxLength=60;nameLabel.append(name);
 var turnsLabel=document.createElement("label");turnsLabel.textContent="Turnos";var turns=document.createElement("input");turns.type="number";turns.min="0";turns.max="99";turns.value="0";turnsLabel.append(turns);
 var effectLabel=document.createElement("label");effectLabel.className="battle-effect-wide";effectLabel.textContent="Efeito";var effect=document.createElement("textarea");effect.maxLength=300;effect.placeholder="Descreva o efeito";effectLabel.append(effect);
 var cureLabel=document.createElement("label");cureLabel.className="battle-effect-wide";cureLabel.textContent="Cura";var cure=document.createElement("textarea");cure.maxLength=180;cure.placeholder="Como remover ou encerrar";cureLabel.append(cure);
 var noteLabel=document.createElement("label");noteLabel.className="battle-effect-note";noteLabel.textContent="Observação (opcional)";var note=document.createElement("input");note.placeholder="Detalhes adicionais";note.maxLength=240;noteLabel.append(note);
 form.append(presetLabel,nameLabel,turnsLabel,effectLabel,cureLabel,noteLabel);
 presetSelect.addEventListener("change",function(){var preset=presetById(presetSelect.value);name.value=preset?preset.nome:"";turns.value=String(preset?preset.duracaoPadrao:0);effect.value=preset?preset.efeito:"";cure.value=preset?preset.cura:"";});
 var actions=document.createElement("div");actions.className="battle-modal-actions";actions.append(btn("Fechar",function(){d.close();}),btn("＋ Aplicar condição",function(){var value=name.value.trim();if(!value){name.focus();return;}if(!Array.isArray(p.efeitos))p.efeitos=[];var preset=presetById(presetSelect.value);p.efeitos.push({presetId:preset?.id||null,nome:value,duracao:Math.max(0,Math.min(99,Math.round(Number(turns.value)||0))),efeito:effect.value.trim(),cura:cure.value.trim(),nota:note.value.trim()});save();paint();render();notifyMaster(value+" aplicado a "+p.nome+".");},"forte"));d.append(form,actions);
}
function manageEffects(p){if(p.tipo==="player")managePlayerConditions(p);else manageNpcEffects(p);}
var publishedTurnById={};
function syncTurnToSheets(){
 if(!window.firebase||!firebase.apps||!firebase.apps.length)return;
 var list=state.ativo?ordered():[],current=state.ativo?list[state.atual]:null,nextUp=state.ativo&&list.length?list[(state.atual+1)%list.length]:null;
 var payload={ativo:!!state.ativo,rodada:state.ativo?state.rodada:0,atualId:current&&current.tipo==="player"?current.id:null,atualNome:current?current.nome:"",atualTipo:current?current.tipo:"",proximoId:nextUp&&nextUp.tipo==="player"?nextUp.id:null,proximoNome:nextUp?nextUp.nome:"",jogadoresNaBatalha:participants().filter(function(p){return p.tipo==="player";}).map(function(p){return p.id;})};
 var signature=JSON.stringify(payload),allIds=(window.MI_PLAYER_DATA||[]).map(function(f){return f.id;}).concat(payload.jogadoresNaBatalha);
 Array.from(new Set(allIds.filter(Boolean))).forEach(function(id){
  if(publishedTurnById[id]===signature)return;
  publishedTurnById[id]=signature;
  firebase.firestore().collection("fichas").doc(id).set({mestreTurno:payload},{merge:true}).catch(function(error){delete publishedTurnById[id];console.warn("Não foi possível sincronizar o turno de "+id,error);notifyMaster("Não foi possível atualizar o turno na ficha de "+id+".","info");});
 });
}
function render(){
 var headerCombatButton=$("btn-start-combat");
 if(headerCombatButton){headerCombatButton.textContent=state.ativo?"⚔ Ver combate":"⚔ Iniciar combate";headerCombatButton.classList.toggle("is-active",!!state.ativo);headerCombatButton.title=state.ativo?"Ir para o combate em andamento":"Preparar e iniciar um combate";headerCombatButton.setAttribute("aria-label",headerCombatButton.title);}
 if(!body)return;syncTurnToSheets();tools.replaceChildren();
 if(!state.ativo){tools.append(btn("＋ Preparar combate",startSetup,"forte"));body.innerHTML='<div class="battle-empty"><strong>O campo de batalha está vazio.</strong><br>Selecione jogadores já cadastrados e NPCs. Os NPCs rolam iniciativa em lote.</div>';$("battle-status").textContent="Pronto para iniciar uma nova batalha.";return;}
 var list=ordered();if(state.atual>=list.length)state.atual=0;
 tools.append(btn("＋ Adicionar participante",lateSetup),btn("Encerrar combate",endBattle));
 var current=list[state.atual],nextUp=list.length?list[(state.atual+1)%list.length]:null,bar=document.createElement("div");bar.className="battle-current-bar";
 var info=document.createElement("div");info.className="battle-current-info";
 var activeLabel=el("span","É A VEZ DE","battle-current-label");
 var activeKind=el("span",current?(current.tipo==="npc"?"NPC":"JOGADOR"):"SEM PARTICIPANTE","battle-current-kind");
 if(current)activeKind.classList.add(current.tipo==="npc"?"npc":"player");
 var activeName=el("strong",current?current.nome:"—","battle-current-name");
 var activeDetail=el("span",current?"Iniciativa "+current.iniciativa:"Nenhum participante ativo","battle-detail");
 info.append(activeLabel,activeKind,activeName,activeDetail);
 var nextInfo=document.createElement("div");nextInfo.className="battle-next-info";
 var nextLabel=el("span","PRÓXIMO","battle-next-label");
 var nextName=el("strong",nextUp?nextUp.nome:"Sem próximo participante","battle-next-name");
 var nextDetail=el("small",nextUp?(nextUp.tipo==="npc"?"NPC":"Jogador")+" · Iniciativa "+nextUp.iniciativa:"Aguardando participante","battle-next-detail");
 nextInfo.append(nextLabel,nextName,nextDetail);
 var actions=document.createElement("div");actions.className="battle-actions";actions.append(btn("↶ Voltar",previous),btn("Próximo turno →",next,"forte"));bar.append(info,nextInfo,actions);body.replaceChildren(bar);
 $("battle-status").innerHTML='Rodada <strong class="battle-round">'+state.rodada+'</strong> · '+list.length+' participante(s)';
 var rows=document.createElement("div");rows.className="battle-list";if(list.length>=4){rows.classList.add("battle-list-columns");rows.style.setProperty("--battle-list-rows",String(Math.ceil(list.length/2)));}
 list.forEach(function(p,i){
  var row=document.createElement("div");row.className="battle-row"+(i===state.atual?" current":"");row.dataset.participantType=p.tipo;row.setAttribute("aria-current",i===state.atual?"step":"false");
  var order=document.createElement("div");order.className="battle-order";order.textContent=String(i+1).padStart(2,"0");
  var name=document.createElement("div");name.className="battle-name-cell";
  var identity=identityMarker(p),nameCopy=el("div","","battle-name-copy");
  var playerColor=p.tipo==="player"?playerAccent(p.id):"";
  var nameTitle=el("div",p.nome+(i===state.atual?" · Agora":""),"battle-name");
  if(playerColor){nameTitle.style.color=playerColor;row.style.setProperty("--battle-accent",playerColor);}
  var details=el("span",p.tipo==="npc"?"NPC · 1d20: "+p.natural+" "+(p.bonus>=0?"+":"")+p.bonus+" DES":"Jogador · iniciativa informada","battle-detail");
  nameCopy.append(nameTitle,details);var miniVitals=miniResourceBars(p);if(miniVitals)nameCopy.append(miniVitals);name.append(identity,nameCopy);
  if(p.tipo==="npc"){var currentNpc=participantNpc(p);row.classList.add("type-npc","relation-"+((currentNpc&&currentNpc.relacao)||"neutro"));}else row.classList.add("type-player");
  var total=document.createElement("div");total.className="battle-total";total.textContent=p.iniciativa;
  var effectWrap=document.createElement("div");effectWrap.className="battle-row-effects";
  var activeEffects=p.tipo==="player"?(Array.isArray(p.condicoes)?p.condicoes:[]):(Array.isArray(p.efeitos)?p.efeitos:[]);
  activeEffects.forEach(function(e){var duration=p.tipo==="player"?Number(e.turnos):Number(e.duracao),label=duration>0?duration+"t":"∞";var tag=btn((e.alvo==="fen"?"Fen · ":"")+e.nome+" · "+label,function(){showConditionDetails(p,e);},"battle-effect-tag condition-clickable");tag.title="Ver detalhes de "+e.nome;tag.setAttribute("aria-label","Ver detalhes de "+e.nome+" em "+p.nome);effectWrap.append(tag);});
  var effectButton=btn(p.tipo==="player"?"＋ Condição":"＋ Efeito",function(){manageEffects(p);},"battle-effect-button");effectButton.setAttribute("aria-label","Gerenciar condições de "+p.nome);effectWrap.append(effectButton);
  var controls=document.createElement("div");controls.className="battle-row-controls";
  var up=btn("↑",function(){moveInitiative(p.id,p.tipo,-1);});up.title="Mover para cima";up.setAttribute("aria-label","Mover "+p.nome+" para cima");up.disabled=i===0;
  var down=btn("↓",function(){moveInitiative(p.id,p.tipo,1);});down.title="Mover para baixo";down.setAttribute("aria-label","Mover "+p.nome+" para baixo");down.disabled=i===list.length-1;
  var remove=btn("×",function(){removeParticipant(p.id,p.tipo);});remove.title="Remover da iniciativa";remove.setAttribute("aria-label","Remover "+p.nome+" do combate");
  controls.append(up,down,remove);row.append(order,name,effectWrap,total,controls);rows.append(row);
 });
 body.append(rows);
 var npcSection=document.createElement("section");npcSection.className="battle-npc-section";
 var npcHeading=el("h3","NPCs no combate","battle-npc-heading");
 var npcCards=el("div","","npc-combat-grid");npcCards.id="battle-npc-cards";
 npcSection.append(npcHeading,npcCards);body.append(npcSection);renderCombatNpcCards(npcCards);save();
}
function moveInitiative(id,type,delta){if(advancingTurn)return;var list=ordered().slice(),from=list.findIndex(function(p){return p.id===id&&p.tipo===type;}),to=from+delta;if(from<0||to<0||to>=list.length)return;var current=list[state.atual],currentKey=current?current.tipo+":"+current.id:null,moving=list[from];var tmp=list[from];list[from]=list[to];list[to]=tmp;state.participantes=list;state.ordemManual=true;var nextIndex=list.findIndex(function(p){return p.tipo+":"+p.id===currentKey;});state.atual=nextIndex<0?0:nextIndex;save();render();notifyMaster("Ordem manual atualizada: "+moving.nome+".");}
function removeParticipant(id,type){if(advancingTurn)return;var api=window.MI_COMBAT_API;if(type==="npc"&&api){api.removeNpcsFromBattle([id]);return;}var list=ordered(),current=list[state.atual],currentKey=current&&current.tipo+":"+current.id;var p=participants().find(function(x){return x.id===id&&x.tipo===type;});if(!p)return;if(type==="npc"){var x=npcs.find(function(z){return z.id===id;});if(x){var saved=state.snapshot&&state.snapshot.estados&&state.snapshot.estados[id];x.emCombate=false;x.arquivado=!!(saved&&saved.arquivado!==undefined?saved.arquivado:p.arquivadoOriginal);x.emCena=!x.arquivado&&!!(saved?saved.emCena:p.emCenaOriginal);}}state.participantes=participants().filter(function(x){return !(x.id===id&&x.tipo===type);});var sorted=ordered(),idx=sorted.findIndex(function(x){return x.tipo+":"+x.id===currentKey;});state.atual=idx<0?Math.min(state.atual,Math.max(0,sorted.length-1)):idx;if(!sorted.length)state.atual=0;save();if(typeof salvarNpcs==="function")salvarNpcs();render();refreshNpcs();notifyMaster(p.nome+" removido da iniciativa.");}
var advancingTurn=false;
async function next(){
 if(advancingTurn)return;var len=participants().length;if(!len)return;
 advancingTurn=true;
 var finishing=ordered()[state.atual];
 try{
  if(finishing&&finishing.tipo==="player"){
   var conditions=Array.isArray(finishing.condicoes)?finishing.condicoes:[];
   if(conditions.some(function(x){return Number(x.turnos)>0;})){
    finishing.condicoes=await updatePlayerConditions(finishing.id,function(items){return items.map(function(x){var turns=Number(x.turnos)||0;if(turns<=0)return x;if(turns===1)return null;return Object.assign({},x,{turnos:turns-1});}).filter(Boolean);});
   }
  }else if(finishing&&finishing.tipo==="npc"&&Array.isArray(finishing.efeitos)){
   finishing.efeitos=finishing.efeitos.map(function(x){var turns=Number(x.duracao)||0;if(turns<=0)return x;if(turns===1)return null;return Object.assign({},x,{duracao:turns-1});}).filter(Boolean);
  }
 }catch(error){notifyMaster("Não foi possível atualizar as condições de "+(finishing?finishing.nome:"participante")+": "+error.message,"info");}
 if(state.atual>=len-1){state.atual=0;state.rodada++;}else state.atual++;
 save();render();advancingTurn=false;
 var current=ordered()[state.atual];notifyMaster(current?"Vez de "+current.nome+" · rodada "+state.rodada+".":"Turno avançado.");
}
function previous(){if(advancingTurn)return;var len=participants().length;if(!len)return;if(state.atual===0){if(state.rodada>1)state.rodada--;state.atual=len-1;}else state.atual--;save();render();var current=ordered()[state.atual];notifyMaster(current?"Retorno para "+current.nome+" · rodada "+state.rodada+".":"Turno anterior.");}
function makePlayerPicker(d){
 var section=document.createElement("section");section.className="battle-pick-section battle-player-section";
 var head=document.createElement("div");head.className="battle-pick-section-head";
 var copy=document.createElement("div");copy.className="battle-pick-section-title";copy.append(el("h4","Jogadores",""),el("p","Escolha quem participa e informe a iniciativa total de cada um.",""));
 var count=el("span","0 selecionados","battle-pick-count");head.append(copy,count);
 var toolbar=document.createElement("div");toolbar.className="battle-pick-toolbar";
 var search=document.createElement("input");search.type="search";search.className="battle-search battle-picker-search";search.placeholder="Pesquisar jogador...";
 var bulk=document.createElement("div");bulk.className="battle-pick-bulk";
 var list=document.createElement("div");list.className="battle-picker battle-player-list";
 var available=fichas.filter(function(f){return !participants().some(function(p){return p.tipo==="player"&&p.id===f.id;});});
 var selected=new Set();list._selectedPlayerIds=selected;
 if(!available.length)list.append(el("p","Todos os jogadores cadastrados já estão nesta batalha.","battle-picker-empty"));
 available.forEach(function(f){
  var row=document.createElement("div");row.className="battle-pick battle-pick-player";
  var check=document.createElement("input");check.type="checkbox";check.value=f.id;check.setAttribute("aria-label","Selecionar "+(f.name||f.id));
  var checkWrap=document.createElement("label");checkWrap.className="battle-pick-check";checkWrap.title="Selecionar "+(f.name||f.id);checkWrap.append(check);
  var info=document.createElement("span");info.className="battle-pick-info";info.append(el("strong",f.name||f.id),el("small","Ficha conectada · iniciativa manual"));
  var totalWrap=document.createElement("label");totalWrap.className="battle-pick-total";totalWrap.append(el("span","Iniciativa total"));
  var value=document.createElement("input");value.type="number";value.placeholder="Total";value.dataset.playerId=f.id;value.inputMode="numeric";value.disabled=true;value.setAttribute("aria-label","Iniciativa total de "+(f.name||f.id));totalWrap.append(value);
  row.append(checkWrap,info,totalWrap);list.append(row);
  check.addEventListener("change",function(){if(check.checked)selected.add(f.id);else selected.delete(f.id);value.disabled=!check.checked;row.classList.toggle("is-selected",check.checked);count.textContent=selected.size+" de "+available.length+" selecionados";});
 });
 function visibleRows(){return Array.from(list.querySelectorAll(".battle-pick-player")).filter(function(row){return !row.hidden;});}
 bulk.append(btn("Selecionar visíveis",function(){visibleRows().forEach(function(row){var c=row.querySelector('input[type="checkbox"]');if(!c.checked){c.checked=true;c.dispatchEvent(new Event("change"));}});},"battle-quiet-action"),btn("Limpar seleção",function(){Array.from(list.querySelectorAll('input[type="checkbox"]:checked')).forEach(function(c){c.checked=false;c.dispatchEvent(new Event("change"));});},"battle-quiet-action"));
 toolbar.append(search,bulk);search.addEventListener("input",function(){var q=search.value.trim().toLocaleLowerCase("pt-BR");Array.from(list.children).forEach(function(row){row.hidden=!row.textContent.toLocaleLowerCase("pt-BR").includes(q);});});
 section.append(head,toolbar,list);d.append(section);count.textContent="0 de "+available.length+" selecionados";return list;
}
function readPlayers(list){
 var ids=list._selectedPlayerIds?Array.from(list._selectedPlayerIds):Array.from(list.querySelectorAll('input[type="checkbox"]:checked')).map(function(c){return c.value;});
 return ids.map(function(id){var f=player(id),input=list.querySelector('[data-player-id="'+CSS.escape(id)+'"]');if(!f)throw new Error("A ficha de um jogador selecionado não está mais disponível.");if(!input||input.value.trim()==="")throw new Error("Informe a iniciativa total de cada jogador selecionado.");return {id:f.id,nome:f.name||f.id,tipo:"player",iniciativa:n(input.value),des:desValue(f.attributes),condicoes:Array.isArray(f.condicoes)?f.condicoes:[],hpAtual:f.hpAtual,hpMax:f.hpMax,stAtual:f.stAtual,stMax:f.stMax,seq:++state.seq};});
}
function npcPicker(list,late,parent){
 var section=document.createElement("section");section.className="battle-pick-section battle-npc-section-picker";
 var head=document.createElement("div");head.className="battle-pick-section-head";
 var copy=document.createElement("div");copy.className="battle-pick-section-title";copy.append(el("h4","NPCs",""),el("p",late?"Adicione reforços à batalha. NPCs selecionados rolam iniciativa automaticamente.":"Escolha aliados, inimigos ou neutros. NPCs selecionados rolam iniciativa automaticamente.",""));
 var count=el("span","0 selecionados","battle-pick-count");head.append(copy,count);
 var toolbar=document.createElement("div");toolbar.className="battle-pick-toolbar battle-npc-pick-toolbar";
 var search=document.createElement("input");search.type="search";search.className="battle-search battle-picker-search";search.placeholder="Pesquisar por nome, origem ou natureza...";
 var relation=document.createElement("select");relation.className="battle-search";relation.setAttribute("aria-label","Filtrar NPCs por relação");relation.innerHTML='<option value="todos">Todas as relações</option><option value="aliado">Aliados</option><option value="inimigo">Inimigos</option><option value="neutro">Neutros</option>';
 var availability=document.createElement("select");availability.className="battle-search";availability.setAttribute("aria-label","Filtrar NPCs por disponibilidade");availability.innerHTML='<option value="todos">Em cena e guardados</option><option value="cena">Apenas em cena</option><option value="guardado">Apenas guardados</option>';
 var bulk=document.createElement("div");bulk.className="battle-pick-bulk";list.className="battle-picker battle-npc-list";
 var selected=new Set();list._selectedNpcIds=selected;var visibleNow=[];
 function draw(){
  var query=search.value.trim().toLocaleLowerCase("pt-BR"),rel=relation.value,place=availability.value;
  var available=npcs.filter(function(x){if(x.emCombate||x.arquivado)return false;var qm=!query||[x.nome,x.origem,x.cidade,x.relacao,x.natureza,x.funcao,x.especie].join(" ").toLocaleLowerCase("pt-BR").includes(query);return qm&&(rel==="todos"||x.relacao===rel)&&(place==="todos"||(place==="cena"?!!x.emCena:!x.emCena));});
  visibleNow=available;list.replaceChildren();
  available.forEach(function(x){
   var row=document.createElement("label");row.className="battle-pick battle-pick-npc"+(selected.has(x.id)?" is-selected":"");
   var check=document.createElement("input");check.type="checkbox";check.value=x.id;check.checked=selected.has(x.id);check.setAttribute("aria-label","Selecionar "+x.nome);
   var checkWrap=document.createElement("span");checkWrap.className="battle-pick-check";checkWrap.append(check);
   var avatar=document.createElement("span");avatar.className="battle-pick-avatar";
   if(x.avatarData){var img=document.createElement("img");img.src=x.avatarData;img.alt="";avatar.append(img);}else avatar.textContent=x.natureza==="criatura"?"🐉":x.natureza==="humanoide"?"♟":"✦";
   var info=document.createElement("span");info.className="battle-pick-info";info.append(el("strong",x.nome),el("small",(x.emCena?"Em cena":"Guardado")+" · DES "+desValue(x.atributos)));
   var tags=document.createElement("span");tags.className="battle-pick-tags";tags.append(el("small",({aliado:"Aliado",inimigo:"Inimigo",neutro:"Neutro"})[x.relacao]||"Neutro","battle-pick-relation "+(x.relacao||"neutro")),el("small",({humanoide:"Humanoide",criatura:"Criatura","nao-definido":"Natureza não definida"})[x.natureza]||"Natureza não definida","battle-pick-nature"));info.append(tags);
   row.append(checkWrap,avatar,info,el("span","1d20 + DES","battle-pick-formula"));list.append(row);
   check.addEventListener("change",function(){if(check.checked)selected.add(x.id);else selected.delete(x.id);row.classList.toggle("is-selected",check.checked);count.textContent=selected.size+" selecionados";});
  });
  if(!available.length)list.append(el("p",npcs.some(function(x){return !x.emCombate&&!x.arquivado;})?"Nenhum NPC corresponde aos filtros.":"Não há NPCs disponíveis para entrar nesta batalha.","battle-picker-empty"));
  count.textContent=selected.size+" selecionados";
 }
 bulk.append(btn("Selecionar visíveis",function(){visibleNow.forEach(function(x){selected.add(x.id);});draw();},"battle-quiet-action"),btn("Limpar seleção",function(){selected.clear();draw();},"battle-quiet-action"));
 toolbar.append(search,relation,availability,bulk);section.append(head,toolbar,list);parent.append(section);
 search.addEventListener("input",draw);relation.addEventListener("change",draw);availability.addEventListener("change",draw);draw();return list;
}
function readNpcs(list){
 var ids=list._selectedNpcIds?Array.from(list._selectedNpcIds):Array.from(list.querySelectorAll('input[type="checkbox"]:checked')).map(function(c){return c.value;});
 return ids.map(function(id){var x=npcs.find(function(z){return z.id===id&&!z.emCombate&&!z.arquivado;});if(!x)return null;var natural=1+Math.floor(Math.random()*20),des=desValue(x.atributos),bonus=mod(des);return {id:x.id,nome:x.nome,tipo:"npc",natural:natural,des:des,bonus:bonus,iniciativa:natural+bonus,hpAtual:x.hpAtual,hpMax:x.hpMax,stAtual:x.stAtual,stMax:x.stMax,seq:++state.seq,emCenaOriginal:!!x.emCena,arquivadoOriginal:!!x.arquivado};}).filter(Boolean);
}
function startSetup(){
 var d=modal("Preparar combate","Monte o grupo da batalha. Selecione os jogadores e informe suas iniciativas; os NPCs selecionados rolam em lote.");d.classList.add("battle-setup-modal");
 var players=makePlayerPicker(d),list=document.createElement("div");npcPicker(list,false,d);
 var actions=document.createElement("div");actions.className="battle-modal-actions battle-setup-actions";
 actions.append(btn("Cancelar",function(){d.close();}),btn("Rolar NPCs e iniciar",function(){try{var ps=readPlayers(players),ns=readNpcs(list);if(!ps.length&&!ns.length){notifyMaster("Selecione pelo menos um jogador ou NPC para iniciar.","info");return;}var snapshot={ordemOriginal:npcs.map(function(x){return x.id;}),estados:{}};ns.forEach(function(p){snapshot.estados[p.id]={emCena:p.emCenaOriginal,arquivado:p.arquivadoOriginal};var x=npcs.find(function(z){return z.id===p.id;});if(x){x.arquivado=false;x.emCombate=true;}});state={ativo:true,rodada:1,atual:0,seq:state.seq,participantes:ps.concat(ns),snapshot:snapshot,ordemManual:false};ordered();save();d.close();render();refreshNpcs();notifyMaster("Combate iniciado com "+participants().length+" participante(s).");}catch(e){notifyMaster(e.message,"info");}},"forte"));d.append(actions);
}
function lateSetup(){
 var d=modal("Adicionar participantes","Escolha quem entra na batalha. Jogadores recebem iniciativa manual; NPCs rolam em lote.");d.classList.add("battle-setup-modal","battle-late-setup-modal");
 var players=makePlayerPicker(d),list=document.createElement("div");npcPicker(list,true,d);
 var actions=document.createElement("div");actions.className="battle-modal-actions battle-setup-actions";
 actions.append(btn("Cancelar",function(){d.close();}),btn("Adicionar à fila",function(){try{var ps=readPlayers(players),ns=readNpcs(list);if(!ps.length&&!ns.length){notifyMaster("Selecione pelo menos um participante para adicionar.","info");return;}var current=ordered()[state.atual],currentKey=current&&current.tipo+":"+current.id;ns.forEach(function(p){var x=npcs.find(function(z){return z.id===p.id;});if(x){x.arquivado=false;x.emCombate=true;}if(state.snapshot)state.snapshot.estados[p.id]={emCena:p.emCenaOriginal,arquivado:p.arquivadoOriginal};});state.participantes.push.apply(state.participantes,ps.concat(ns));state.ordemManual=false;var sortedNow=ordered(),idx=sortedNow.findIndex(function(p){return p.tipo+":"+p.id===currentKey;});state.atual=idx<0?0:idx;save();d.close();render();refreshNpcs();notifyMaster("Participantes adicionados e iniciativa reordenada automaticamente.");}catch(e){notifyMaster(e.message,"info");}},"forte"));d.append(actions);
}
function refreshNpcs(){if(typeof renderNpcsCombate==="function")renderNpcsCombate();if(typeof renderNpcsGuardados==="function")renderNpcsGuardados();if(typeof listarNpcs==="function")listarNpcs();}
function endBattle(){
 if(!confirm("Encerrar o combate e restaurar os NPCs ao estado e à ordem anteriores?"))return;
 var snap=state.snapshot||{ordemOriginal:npcs.map(function(x){return x.id;}),estados:{}};
 participants().filter(function(p){return p.tipo==="npc";}).forEach(function(p){var x=npcs.find(function(z){return z.id===p.id;});if(x){x.emCombate=false;x.arquivado=!!(snap.estados[p.id]&&snap.estados[p.id].arquivado!==undefined?snap.estados[p.id].arquivado:p.arquivadoOriginal);x.emCena=!x.arquivado&&!!(snap.estados[p.id]&&snap.estados[p.id].emCena!==undefined?snap.estados[p.id].emCena:p.emCenaOriginal);}});
 var order=new Map((snap.ordemOriginal||[]).map(function(id,i){return [id,i];}));npcs.sort(function(a,b){return (order.has(a.id)?order.get(a.id):1e9)-(order.has(b.id)?order.get(b.id):1e9);});
 state={ativo:false,rodada:1,atual:0,seq:state.seq,participantes:[],snapshot:null,ordemManual:false};save();if(typeof salvarNpcs==="function")salvarNpcs();render();refreshNpcs();notifyMaster("Combate encerrado. NPCs restaurados às listas anteriores.");
}
/* Pesquisa dos NPCs guardados, com filtros independentes. */
function renderStored(){
 var host=$("npcs-guardados"),count=$("npc-reserve-count");if(!host||!count)return;
 var bar=$("npc-stored-search");
 if(!bar){bar=document.createElement("div");bar.className="npc-reserve-search";bar.id="npc-stored-search";bar.innerHTML='<input id="npc-stored-q" type="search" placeholder="Pesquisar NPC guardado..."><select id="npc-stored-rel"><option value="todos">Todas as relações</option><option value="aliado">Aliados</option><option value="inimigo">Inimigos</option><option value="neutro">Neutros</option></select><select id="npc-stored-nat"><option value="todas">Todas as naturezas</option><option value="humanoide">Humanoides</option><option value="criatura">Criaturas</option><option value="nao-definido">Não definida</option></select><input id="npc-stored-origin" type="search" placeholder="Origem / localidade">';$("npc-reserve").insertBefore(bar,host);["npc-stored-q","npc-stored-rel","npc-stored-nat","npc-stored-origin"].forEach(function(id){$(id).addEventListener("input",renderStored);});}
 var q=$("npc-stored-q").value.trim().toLocaleLowerCase("pt-BR"),rel=$("npc-stored-rel").value,nat=$("npc-stored-nat").value,origin=$("npc-stored-origin").value.trim().toLocaleLowerCase("pt-BR");
 var all=npcs.filter(function(x){return !x.arquivado&&!x.emCena&&!x.emCombate;}),items=all.filter(function(x){var searchText=[x.nome,x.origem,x.cidade,x.funcao,x.especie].join(" ").toLocaleLowerCase("pt-BR");return (!q||searchText.includes(q))&&(rel==="todos"||x.relacao===rel)&&(nat==="todas"||x.natureza===nat)&&(!origin||(x.origem+" "+(x.cidade||"")).toLocaleLowerCase("pt-BR").includes(origin));});
 count.textContent=String(all.length);host.replaceChildren();
 if(!items.length){host.append(el("p",all.length?"Nenhum NPC corresponde à pesquisa.":"Nenhum NPC guardado.","npc-help"));return;}
 items.forEach(function(x){
   var item=el("article","","npc-reserve-item"),avatar=el("div","","npc-reserve-avatar");
   if(x.avatarData){var img=el("img");img.src=x.avatarData;img.alt="Retrato de "+x.nome;avatar.append(img);}
   else avatar.textContent=x.natureza==="criatura"?"🐉":x.natureza==="humanoide"?"♟":"✦";
   var info=el("div","","npc-reserve-info");info.append(el("strong",x.nome));
   var tags=el("div","","npc-reserve-tags");
   tags.append(el("span",({aliado:"Aliado",inimigo:"Inimigo",neutro:"Neutro"})[x.relacao]||"Neutro","npc-reserve-tag relation-"+(x.relacao||"neutro")));
   tags.append(el("span",({humanoide:"Humanoide",criatura:"Criatura","nao-definido":"Natureza não definida"})[x.natureza]||"Natureza não definida","npc-reserve-tag"));
   info.append(tags);
   var profile=[x.especie,x.funcao].filter(Boolean).join(" · ");
   if(profile)info.append(el("small",profile,"npc-reserve-detail"));
   var locality=[x.origem?"Origem: "+x.origem:"",x.cidade?"Local: "+x.cidade:""].filter(Boolean).join(" · ");
   if(locality)info.append(el("small",locality,"npc-reserve-location"));
   var actions=el("div","","npc-reserve-actions"),move=el("span","","npc-order-tools");
   var up=btn("↑",function(){moveNpc(x.id,-1);});up.title="Mover NPC para cima";up.setAttribute("aria-label","Mover "+x.nome+" para cima");
   var down=btn("↓",function(){moveNpc(x.id,1);});down.title="Mover NPC para baixo";down.setAttribute("aria-label","Mover "+x.nome+" para baixo");
   move.append(up,down);
   actions.append(move,btn("Colocar em cena",function(){alterarPresencaCena(x.id,true);},"npc-scene-action"));
   item.append(avatar,info,actions);host.append(item);
  });
}
function moveNpc(id,delta){var i=npcs.findIndex(function(x){return x.id===id;}),j=i+delta;if(i<0||j<0||j>=npcs.length)return;var a=npcs[i];npcs[i]=npcs[j];npcs[j]=a;salvarNpcs();refreshNpcs();notifyMaster("Ordem dos NPCs atualizada.");}
var originalStored=renderNpcsGuardados;renderNpcsGuardados=renderStored;
/* Ordenação manual por botões discretos no gerenciador e nos cartões em cena. */
var miNpcManagerFilter="todos",miNpcManagerQuery="";
function miNpcState(npc){return npc.emCombate?"combate":npc.arquivado?"arquivado":npc.emCena?"cena":"guardado";}
function miApplyNpcManagerFilters(){
 var host=$("npc-lista"),side=host&&host.parentElement;if(!host||!side)return;
 var search=$("npc-manager-search"),query=search?search.value.trim().toLocaleLowerCase("pt-BR"):"";
 miNpcManagerQuery=query;
 Array.from(host.querySelectorAll(".npc-list-item")).forEach(function(item){
  var stateOk=miNpcManagerFilter==="todos"||item.dataset.npcState===miNpcManagerFilter;
  var text=(item.dataset.npcSearch||item.textContent||"").toLocaleLowerCase("pt-BR");
  item.hidden=!(stateOk&&(!query||text.includes(query)));
 });
 var visible=Array.from(host.querySelectorAll(".npc-list-item:not([hidden])")).length;
 var counter=$("npc-manager-visible-count");if(counter)counter.textContent=visible+" de "+npcs.length+" NPCs";
 Array.from(side.querySelectorAll("[data-npc-manager-filter]")).forEach(function(button){
  var active=button.dataset.npcManagerFilter===miNpcManagerFilter;
  button.classList.toggle("active",active);button.setAttribute("aria-pressed",active?"true":"false");
 });
}
var originalManager=listarNpcs;
listarNpcs=function(){
 originalManager();
 var host=$("npc-lista");if(!host)return;
 var side=host.parentElement;
 if(side&&!$("npc-manager-state-tools")){
  var tools=document.createElement("div");tools.className="npc-manager-state-tools";tools.id="npc-manager-state-tools";
  var search=document.createElement("input");search.id="npc-manager-search";search.type="search";search.className="battle-search npc-manager-search";search.placeholder="Pesquisar NPCs por nome, origem ou função...";
  search.value=miNpcManagerQuery;search.setAttribute("aria-label","Pesquisar NPCs no gerenciador");
  var filters=document.createElement("div");filters.className="npc-manager-state-filters";
  [["todos","Todos"],["cena","Em cena"],["combate","Em combate"],["guardado","Guardados"],["arquivado","Arquivados"]].forEach(function(entry){
   var button=btn(entry[1],function(){miNpcManagerFilter=entry[0];miApplyNpcManagerFilters();},"npc-manager-state-filter");
   button.dataset.npcManagerFilter=entry[0];filters.append(button);
  });
  var visible=el("small",npcs.length+" NPCs","npc-manager-visible-count");visible.id="npc-manager-visible-count";
  tools.append(search,filters,visible);side.insertBefore(tools,host);
  search.addEventListener("input",miApplyNpcManagerFilters);
 }
 Array.from(host.querySelectorAll(".npc-list-item")).forEach(function(item){
  var x=npcs.find(function(npc){return npc.id===item.dataset.npcId;});if(!x)return;
  var stateLabel=item.querySelector(".npc-list-state");
  if(stateLabel){var label=x.emCombate?"Em combate":x.emCena?"Em cena":x.arquivado?"Arquivado":"";stateLabel.textContent=label;stateLabel.hidden=!label;stateLabel.classList.toggle("in-combat",!!x.emCombate);stateLabel.classList.toggle("in-scene",!!x.emCena&&!x.emCombate);stateLabel.classList.toggle("is-stored",!x.emCena&&!x.emCombate&&!x.arquivado);stateLabel.classList.toggle("is-archived",!!x.arquivado);}
  var actions=item.querySelector(".npc-list-actions");
  if(actions&&!actions.querySelector(".npc-order-tools")){
   var tools=document.createElement("span");tools.className="npc-order-tools";
   var index=npcs.findIndex(function(n){return n.id===x.id;});
   var up=btn("↑",function(){moveNpc(x.id,-1);});up.disabled=index<=0;up.title="Mover NPC para cima";
   var down=btn("↓",function(){moveNpc(x.id,1);});down.disabled=index>=npcs.length-1;down.title="Mover NPC para baixo";
   tools.append(up,down);actions.append(tools);
  }
 });
 miApplyNpcManagerFilters();
};
function miRenderNpcStateOverview(){
 var host=$("npc-state-overview");if(!host)return;
 var scene=npcs.filter(function(n){return !n.emCombate&&!!n.emCena;}).length;
 var stored=npcs.filter(function(n){return !n.arquivado&&!n.emCombate&&!n.emCena;}).length;
 var combatCount=npcs.filter(function(n){return !!n.emCombate;}).length;
 var archived=npcs.filter(function(n){return !!n.arquivado;}).length;
 [["npc-state-scene-count",scene],["npc-state-stored-count",stored],["npc-state-combat-count",combatCount],["npc-state-archived-count",archived],["npc-state-total-count",npcs.length]].forEach(function(pair){var node=$(pair[0]);if(node)node.textContent=String(pair[1]);});
}
var originalScene=renderNpcsCombate;
renderNpcsCombate=function(){
 originalScene();
 var host=$("npcs-combate");
 if(host){
  var visible=filtrarNpcs();
  Array.from(host.children).forEach(function(item,i){
   var x=visible[i];if(!x)return;
   var actions=item.querySelector(".npc-card-actions");
   if(actions&&!actions.querySelector(".npc-order-tools")){
    var tools=document.createElement("span");tools.className="npc-order-tools";
    var index=npcs.findIndex(function(n){return n.id===x.id;});
    var up=btn("↑",function(){moveNpc(x.id,-1);});up.disabled=index<=0;up.title="Mover NPC para cima";
    var down=btn("↓",function(){moveNpc(x.id,1);});down.disabled=index>=npcs.length-1;down.title="Mover NPC para baixo";
    tools.append(up,down);actions.append(tools);
   }
  });
  var totalScene=npcs.filter(function(n){return !n.emCombate&&!!n.emCena;}).length;
  var visibleScene=visible.length;
  var count=$("npc-count");if(count)count.textContent=visibleScene+" de "+totalScene+" em cena";
 }
 miRenderNpcStateOverview();
 render();
};
var originalResourceUpdater=alterarRecursoNpc;alterarRecursoNpc=function(id,key,value){originalResourceUpdater(id,key,value);render();};
var originalFilter=filtrarNpcs;filtrarNpcs=function(){return originalFilter().filter(function(x){return !x.emCombate;});};
document.addEventListener("mi:fichas-atualizadas",function(){fichas=window.MI_PLAYER_DATA||[];var changed=false;participants().filter(function(p){return p.tipo==="player";}).forEach(function(p){var f=player(p.id);if(f){var next={nome:f.name||f.id,condicoes:Array.isArray(f.condicoes)?f.condicoes:[],hpAtual:f.hpAtual,hpMax:f.hpMax,stAtual:f.stAtual,stMax:f.stMax};if(p.nome!==next.nome||JSON.stringify(p.condicoes||[])!==JSON.stringify(next.condicoes)||p.hpAtual!==next.hpAtual||p.hpMax!==next.hpMax||p.stAtual!==next.stAtual||p.stMax!==next.stMax){Object.assign(p,next);changed=true;}}});if(changed){save();render();}});
window.addEventListener("mi:player-color-changed",function(event){var id=event&&event.detail&&event.detail.id;if(id){var row=document.querySelector(".battle-row[data-player-id=\""+CSS.escape(String(id))+"\"]");if(row)row.classList.add("player-color-updated");}});
window.gerenciarCondicoesMestre=function(id){var f=player(id),p=participants().find(function(x){return x.tipo==="player"&&x.id===id;})||{id:id,nome:f&&f.name||id,tipo:"player",condicoes:f&&f.condicoes||[]};managePlayerConditions(p);};
/* Correção do layout dos cartões de iniciativa: 5 elementos no DOM. */
css.textContent+=String.raw`
.battle-row{
  grid-template-columns:27px minmax(0,1fr) auto auto;
  grid-template-rows:auto auto;
  align-items:center;
  column-gap:8px;
  row-gap:5px;
}
.battle-row > .battle-order{grid-column:1;grid-row:1}
.battle-row > .battle-name-cell{grid-column:2;grid-row:1;min-width:0}
.battle-row > .battle-row-effects{grid-column:2/-1;grid-row:2;min-width:0}
.battle-row > .battle-total{grid-column:3;grid-row:1;min-width:22px}
.battle-row > .battle-row-controls{grid-column:4;grid-row:1;justify-content:flex-end}
.battle-name-copy{min-width:0;max-width:100%}
.battle-name{min-width:0;overflow-wrap:break-word;word-break:normal;line-height:1.3}
@media(max-width:620px){
  .battle-row{
    grid-template-columns:24px minmax(0,1fr) auto;
    grid-template-rows:auto auto auto;
    column-gap:7px;
    row-gap:5px;
  }
  .battle-row > .battle-order{grid-column:1;grid-row:1}
  .battle-row > .battle-name-cell{grid-column:2;grid-row:1;min-width:0}
  .battle-row > .battle-total{grid-column:3;grid-row:1}
  .battle-row > .battle-row-effects{grid-column:2/-1;grid-row:2}
  .battle-row > .battle-row-controls{grid-column:2/-1;grid-row:3;justify-content:flex-end}
  .battle-name{overflow-wrap:break-word;word-break:normal}
}
`;

/* UX de combate: histórico, desfazer turno, condições ativas,
   ações rápidas e modelos de encontros. */
var MI_HISTORY_KEY="mi_mestre_combate_historico_v1";
var miCombatHistory=[];
try{miCombatHistory=JSON.parse(localStorage.getItem(MI_HISTORY_KEY)||"[]");if(!Array.isArray(miCombatHistory))miCombatHistory=[];}catch(e){miCombatHistory=[];}
var miHistoryCapturingTurn=false,miHistoryUndoing=false,miPendingStartTick=Promise.resolve(),miLastStartTick=null;
function miClone(value){return JSON.parse(JSON.stringify(value));}
function miSaveHistory(){try{localStorage.setItem(MI_HISTORY_KEY,JSON.stringify(miCombatHistory.slice(-500)));}catch(e){}}
var miPendingInitiativeEvents=[],miFlushingInitiatives=false;
function miEnsureSession(){
 if(state.ativo&&!state.combatSession){state.combatSession="combate-"+Date.now()+"-"+Math.random().toString(36).slice(2,6);state.combatStartedAt=Date.now();save();}
 if(state.ativo&&!state.combatStartedAt){state.combatStartedAt=Date.now();save();}
 if(state.ativo&&miPendingInitiativeEvents.length&&!miFlushingInitiatives){
  miFlushingInitiatives=true;var pending=miPendingInitiativeEvents.splice(0);
  pending.forEach(function(message){miRecordEvent(message);});
  miFlushingInitiatives=false;
 }
 return state.combatSession||"";
}
function miRecordEvent(message){
 if(!state.ativo||!message)return;
 var session=miEnsureSession();
 miCombatHistory.push({id:"evt-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),session:session,round:Number(state.rodada)||1,time:Date.now(),message:String(message)});
 if(miCombatHistory.length>500)miCombatHistory=miCombatHistory.slice(-500);
 miSaveHistory();
}
var miBaseNotify=notifyMaster;
notifyMaster=function(message,tone){
 if(state.ativo&&tone!=="info"){
  miRecordEvent(message);
  if(!miHistoryCapturingTurn&&!miHistoryUndoing){
   state.lastTurnUndo=null;
   if(tools){var staleUndo=tools.querySelector(".battle-undo-turn");if(staleUndo)staleUndo.remove();}
  }
  save();
  if(body){var oldPanel=body.querySelector(".battle-history-panel");if(oldPanel)oldPanel.remove();miHistoryPanel();}
 }
 return miBaseNotify(message,tone);
};
function miHistoryPanel(){
 if(!body||!state.ativo)return;
 var session=miEnsureSession();
 var events=miCombatHistory.filter(function(entry){return entry.session===session;}).slice().reverse();
 var details=document.createElement("details");details.className="battle-history-panel";
 var summary=document.createElement("summary");
 summary.innerHTML="<span>Histórico do combate</span><small>"+events.length+" registro(s)</small>";
 details.append(summary);
 var list=document.createElement("div");list.className="battle-history-list";
 if(!events.length)list.append(el("p","As ações do combate aparecerão aqui.","battle-muted"));
 events.forEach(function(entry){
  var item=document.createElement("article");item.className="battle-history-item";
  var meta=document.createElement("div");meta.className="battle-history-meta";
  var time=new Date(entry.time).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
  meta.append(el("span","R"+entry.round),el("time",time));
  item.append(meta,el("p",entry.message));list.append(item);
 });
 details.append(list);body.append(details);
}
var miSeenRolls=[];
try{miSeenRolls=JSON.parse(localStorage.getItem("mi_mestre_combate_rolls_v1")||"[]");if(!Array.isArray(miSeenRolls))miSeenRolls=[];}catch(e){miSeenRolls=[];}
function miLogRolls(){
 if(!state.ativo||!Array.isArray(minhas)||!Array.isArray(deles))return;
 var start=Number(state.combatStartedAt)||0,added=0;
 minhas.concat(deles).forEach(function(roll){
  if(!roll||!roll.texto||Number(roll.t)<start)return;
  var key=[roll.t,roll.personagemId||"",roll.quem||"",roll.texto].join("|");
  if(miSeenRolls.includes(key))return;
  miSeenRolls.push(key);added++;
  if(state.lastTurnUndo){state.lastTurnUndo=null;if(tools){var staleUndo=tools.querySelector(".battle-undo-turn");if(staleUndo)staleUndo.remove();}save();}
  miRecordEvent("Rolagem · "+(roll.quem||"Participante")+": "+roll.texto);
 });
 if(miSeenRolls.length>1200)miSeenRolls=miSeenRolls.slice(-1200);
 if(added){
  try{localStorage.setItem("mi_mestre_combate_rolls_v1",JSON.stringify(miSeenRolls));}catch(e){}
  if(body){var prior=body.querySelector(".battle-history-panel");if(prior)prior.remove();miHistoryPanel();}
 }
}
var miBaseMural=typeof mural==="function"?mural:null;
if(miBaseMural){
 mural=function(){miBaseMural.apply(this,arguments);miLogRolls();};
}
function miFindPlayerSheet(id){
 if(!window.firebase||!firebase.apps||!firebase.apps.length)throw new Error("Firebase não está disponível.");
 return firebase.firestore().collection("fichas").doc(id);
}
function miMutatePlayerSheet(id,mutator){
 var ref=miFindPlayerSheet(id);
 return firebase.firestore().runTransaction(async function(tx){
  var snap=await tx.get(ref);if(!snap.exists)throw new Error("Ficha de "+id+" não encontrada.");
  var data=snap.data()||{},raw=data.json,ficha=typeof raw==="string"?JSON.parse(raw||"null"):raw;
  if(!ficha||typeof ficha!=="object")throw new Error("Dados inválidos na ficha de "+id+".");
  var result=mutator(ficha)||{};
  if(result.skipSave)return result;
  tx.set(ref,{json:JSON.stringify(ficha),versao:Number(data.versao||0)+1,atualizado:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
  return result;
 });
}
function miConditionKind(condition){
 var id=String(condition.presetId||"").toLowerCase(),name=String(condition.nome||"").toLocaleLowerCase("pt-BR");
 if(id==="sangramento"||name.includes("sangramento"))return "sangramento";
 if(id==="queimado"||name.includes("queimad"))return "queimado";
 if(id==="envenenado"||name.includes("envenen"))return "envenenado";
 if(id==="atordoado"||name.includes("atordo"))return "atordoado";
 if(id==="exausto"||name.includes("exaust"))return "exausto";
 return id||"custom";
}
function miRoll(sides){return 1+Math.floor(Math.random()*sides);}
function miRollDamage(kind){
 if(kind==="sangramento")return {formula:"1d4",value:miRoll(4)};
 if(kind==="queimado")return {formula:"1d6",value:miRoll(6)};
 if(kind==="envenenado")return {formula:"1d4",value:miRoll(4)};
 return null;
}
function miApplyPlayerTick(p){
 return miMutatePlayerSheet(p.id,function(ficha){
  var conditions=Array.isArray(ficha.condicoes)?ficha.condicoes:[];
  var details=[],hpBefore=Number(ficha.hpAtual)||0,stBefore=Number(ficha.stAtual)||0,fenHpBefore=ficha.fenHp;
  var hpDamage=0,fenDamage=0,poisoned=false,changed=false;
  conditions.forEach(function(condition){
   var kind=miConditionKind(condition),roll=miRollDamage(kind);
   if(kind==="envenenado"&&condition.alvo!=="fen")poisoned=true;
   if(!roll)return;
   changed=true;
   if(condition.alvo==="fen"){
    var match=String(ficha.fenHp||"").match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);
    if(match){var current=Math.max(0,Number(match[1])-roll.value),maximum=Number(match[2]);ficha.fenHp=current+"/"+maximum;fenDamage+=roll.value;}
    else details.push((condition.nome||kind)+": não foi possível interpretar a Vida do Fen.");
   }else{hpDamage+=roll.value;}
   details.push((condition.nome||kind)+": "+roll.formula+" = "+roll.value+" de dano.");
  });
  if(hpDamage)ficha.hpAtual=Math.max(0,Math.min(Number(ficha.hpMax)||hpBefore,hpBefore-hpDamage));
  if(poisoned&&ficha.stMax!=null&&ficha.stAtual!=null){
   changed=true;var cap=Math.floor((Number(ficha.stMax)||0)/2);
   ficha.stAtual=Math.min(Math.max(0,stBefore),cap);
  }
  return {type:"player",id:p.id,hpBefore:hpBefore,stBefore:stBefore,fenHpBefore:fenHpBefore,details:details,damage:hpDamage+fenDamage,poisoned:poisoned,applied:changed,skipSave:!changed};
 }).then(function(result){
  if(result&&result.poisoned)result.details.push("Envenenado: Estamina limitada à metade do máximo enquanto a condição estiver ativa.");
  return result;
 });
}
function miApplyNpcTick(p){
 var npc=npcs.find(function(item){return item.id===p.id;});if(!npc)return Promise.resolve(null);
 var effects=Array.isArray(p.efeitos)?p.efeitos:[];
 var result={type:"npc",id:p.id,hpBefore:Number(npc.hpAtual)||0,stBefore:Number(npc.stAtual)||0,details:[],damage:0,poisoned:false,applied:false};
 effects.forEach(function(condition){
  var kind=miConditionKind(condition),roll=miRollDamage(kind);
  if(kind==="envenenado")result.poisoned=true;
  if(roll){npc.hpAtual=Math.max(0,Number(npc.hpAtual||0)-roll.value);result.damage+=roll.value;result.details.push((condition.nome||kind)+": "+roll.formula+" = "+roll.value+" de dano.");}
 });
 if(result.poisoned){npc.stAtual=Math.min(Number(npc.stAtual)||0,Math.floor((Number(npc.stMax)||0)/2));result.details.push("Envenenado: Estamina limitada à metade do máximo enquanto a condição estiver ativa.");}
 if(result.damage||result.poisoned){result.applied=true;if(typeof salvarNpcs==="function")salvarNpcs();renderCombatNpcCards($("battle-npc-cards"));}
 return Promise.resolve(result);
}
function miApplyStartTurn(p,key){
 if(!state.ativo||!p)return Promise.resolve(null);
 state.tickLedger=state.tickLedger||{};
 if(state.tickLedger[key])return Promise.resolve(null);
 state.tickLedger[key]=true;save();
 var promise=p.tipo==="player"?miApplyPlayerTick(p):miApplyNpcTick(p);
 return promise.then(function(result){
  miLastStartTick=result&&result.applied?result:null;
  var currentConditions=p.tipo==="player"?(p.condicoes||[]):(p.efeitos||[]);
  var reminders=currentConditions.filter(function(c){return ["atordoado","exausto","cegueira","lento","caido-imobilizado","amedrontado","queimado"].includes(miConditionKind(c));}).map(function(c){return c.nome;});
  var messages=result&&result.details?result.details.slice():[];
  if(reminders.length)messages.push("Atenção: condições ativas — "+reminders.join(", ")+". Consulte os efeitos antes de agir.");
  if(messages.length){
   var message=p.nome+": "+messages.join(" ");
   if(messages.some(function(x){return /dano/.test(x);}))notifyMaster(message,"success");
   else{miRecordEvent(message);notifyMaster(message,"info");if(body){var prior=body.querySelector(".battle-history-panel");if(prior)prior.remove();miHistoryPanel();}}
  }
  return result;
 }).catch(function(error){
  delete state.tickLedger[key];save();
  notifyMaster("Não foi possível processar os efeitos do turno de "+p.nome+": "+error.message,"info");
  return null;
 });
}
function miRestorePlayerTick(tick){
 if(!tick||tick.type!=="player")return Promise.resolve();
 return miMutatePlayerSheet(tick.id,function(ficha){
  ficha.hpAtual=tick.hpBefore;ficha.stAtual=tick.stBefore;
  if(tick.fenHpBefore!=null)ficha.fenHp=tick.fenHpBefore;
  return true;
 });
}
function miUndoLastTurn(){
 var undo=state.lastTurnUndo;if(!undo)return;
 miHistoryUndoing=true;
 var chain=Promise.resolve();
 if(undo.finishing){
  if(undo.finishing.tipo==="player"){
   chain=chain.then(function(){return updatePlayerConditions(undo.finishing.id,function(){return miClone(undo.finishing.condicoes||[]);});});
  }else{
   var npc=participants().find(function(p){return p.tipo==="npc"&&p.id===undo.finishing.id;});
   if(npc)npc.efeitos=miClone(undo.finishing.efeitos||[]);
  }
 }
 if(undo.tick){
  chain=chain.then(function(){
   if(undo.tick.type==="player")return miRestorePlayerTick(undo.tick);
   var npc=npcs.find(function(x){return x.id===undo.tick.id;});if(npc){npc.hpAtual=undo.tick.hpBefore;npc.stAtual=undo.tick.stBefore;if(typeof salvarNpcs==="function")salvarNpcs();}
  });
 }
 chain.then(function(){
  state.rodada=undo.before.rodada;state.atual=undo.before.atual;
  state.tickLedger=miClone(undo.before.tickLedger||{});
  if(undo.finishing&&undo.finishing.tipo==="player"){
   var p=participants().find(function(x){return x.tipo==="player"&&x.id===undo.finishing.id;});
   if(p)p.condicoes=miClone(undo.finishing.condicoes||[]);
  }else if(undo.finishing){
   var np=participants().find(function(x){return x.tipo==="npc"&&x.id===undo.finishing.id;});
   if(np)np.efeitos=miClone(undo.finishing.efeitos||[]);
  }
  state.lastTurnUndo=null;save();render();
  miHistoryUndoing=false;notifyMaster("Último avanço de turno desfeito.");
 }).catch(function(error){
  miHistoryUndoing=false;notifyMaster("Não foi possível desfazer o turno: "+error.message,"info");
 });
}
var miMasterConditionWrites={},miInternalResourceWrites={};
var miConditionSignatures={},miResourceSignatures={};
var miBaseUpdatePlayerConditions=updatePlayerConditions;
updatePlayerConditions=function(id,transform){
 miMasterConditionWrites[id]=(miMasterConditionWrites[id]||0)+1;
 return miBaseUpdatePlayerConditions(id,transform).finally(function(){
  setTimeout(function(){miMasterConditionWrites[id]=Math.max(0,(miMasterConditionWrites[id]||1)-1);},4000);
 });
};
var miBaseMutatePlayerSheet=miMutatePlayerSheet;
miMutatePlayerSheet=function(id,mutator){
 miInternalResourceWrites[id]=(miInternalResourceWrites[id]||0)+1;
 return miBaseMutatePlayerSheet(id,mutator).finally(function(){
  setTimeout(function(){miInternalResourceWrites[id]=Math.max(0,(miInternalResourceWrites[id]||1)-1);},4000);
 });
};
document.addEventListener("mi:fichas-atualizadas",function(){
 if(!state.ativo)return;
 participants().filter(function(p){return p.tipo==="player";}).forEach(function(p){
  var ficha=player(p.id);if(!ficha)return;
  var messages=[];
  var conditionSignature=JSON.stringify(Array.isArray(ficha.condicoes)?ficha.condicoes:[]);
  if(!Object.prototype.hasOwnProperty.call(miConditionSignatures,p.id))miConditionSignatures[p.id]=conditionSignature;
  else if(miConditionSignatures[p.id]!==conditionSignature){
   miConditionSignatures[p.id]=conditionSignature;
   if(!miMasterConditionWrites[p.id])messages.push("Condições alteradas diretamente na ficha.");
  }
  var resources={hp:Number(ficha.hpAtual)||0,st:Number(ficha.stAtual)||0};
  var previous=miResourceSignatures[p.id];
  miResourceSignatures[p.id]=resources;
  if(previous&&!miInternalResourceWrites[p.id]){
   var hpDelta=resources.hp-previous.hp,stDelta=resources.st-previous.st;
   if(hpDelta)messages.push(hpDelta<0?"Vida reduzida em "+Math.abs(hpDelta)+" ("+resources.hp+"/"+(Number(ficha.hpMax)||"—")+").":"Vida recuperada em "+hpDelta+" ("+resources.hp+"/"+(Number(ficha.hpMax)||"—")+").");
   if(stDelta)messages.push(stDelta<0?"Estamina gasta: "+Math.abs(stDelta)+" ("+resources.st+"/"+(Number(ficha.stMax)||"—")+").":"Estamina recuperada: "+stDelta+" ("+resources.st+"/"+(Number(ficha.stMax)||"—")+").");
  }
  if(!messages.length)return;
  state.lastTurnUndo=null;save();
  if(tools){var staleUndo=tools.querySelector(".battle-undo-turn");if(staleUndo)staleUndo.remove();}
  messages.forEach(function(message){miRecordEvent(p.nome+": "+message);});
  if(body){var prior=body.querySelector(".battle-history-panel");if(prior)prior.remove();miHistoryPanel();}
 });
});
var miBaseReadPlayers=readPlayers;
readPlayers=function(list){
 var result=miBaseReadPlayers(list);
 var events=result.map(function(p){return "Iniciativa de "+p.nome+": "+p.iniciativa+" (informada pelo Mestre).";});
 if(state.ativo)events.forEach(function(message){miRecordEvent(message);});
 else miPendingInitiativeEvents.push.apply(miPendingInitiativeEvents,events);
 return result;
};
var miBaseReadNpcs=readNpcs;
readNpcs=function(list){
 var result=miBaseReadNpcs(list);
 var events=result.map(function(p){return "Iniciativa de "+p.nome+": 1d20 "+p.natural+" "+(p.bonus>=0?"+":"")+p.bonus+" DES = "+p.iniciativa+".";});
 if(state.ativo)events.forEach(function(message){miRecordEvent(message);});
 else miPendingInitiativeEvents.push.apply(miPendingInitiativeEvents,events);
 return result;
};
function miOpenQuickActions(p){
 var d=modal("Ações rápidas · "+esc(p.nome),"Ajuste vida e estamina diretamente pela iniciativa. As fichas dos jogadores são atualizadas no Firebase.");
 d.classList.add("battle-quick-modal");
 var loading=el("p","Carregando recursos...","battle-muted");d.append(loading);
 var content=document.createElement("div");content.className="battle-quick-content";d.append(content);
 var form=document.createElement("div"),maxima={};form.className="battle-quick-grid";
 function field(label,value,key,max){
  maxima[key]=Math.max(0,Number(max)||0);
  var wrap=document.createElement("label");wrap.textContent=label;
  var input=document.createElement("input");input.type="number";input.min="0";input.max=String(maxima[key]);input.step="1";input.value=String(value==null?0:value);input.dataset.key=key;wrap.append(input);form.append(wrap);
 }
 async function persist(closeAfter,message){
  var inputs=Array.from(form.querySelectorAll("input")),values={};
  inputs.forEach(function(input){values[input.dataset.key]=Math.max(0,Math.min(maxima[input.dataset.key],Math.round(Number(input.value)||0)));input.value=String(values[input.dataset.key]);});
  try{
   if(p.tipo==="player"){
    await miMutatePlayerSheet(p.id,function(ficha){
     ficha.hpAtual=Math.min(Number(ficha.hpMax)||0,values.hpAtual);
     ficha.stAtual=Math.min(Number(ficha.stMax)||0,values.stAtual);
     return true;
    });
   }else{
    var npc=npcs.find(function(x){return x.id===p.id;});if(!npc)throw new Error("NPC não encontrado.");
    npc.hpAtual=Math.min(Number(npc.hpMax)||0,values.hpAtual);npc.stAtual=Math.min(Number(npc.stMax)||0,values.stAtual);
    if(typeof salvarNpcs==="function"&&salvarNpcs()===false)throw new Error("Não foi possível salvar o NPC localmente.");
   }
   render();notifyMaster(message||"Recursos de "+p.nome+" atualizados.");
   if(closeAfter)d.close();
  }catch(error){notifyMaster("Não foi possível salvar os recursos: "+error.message,"info");}
 }
 function adjustment(label,key,minusLabel,plusLabel){
  var box=document.createElement("section");box.className="battle-quick-adjust";
  box.append(el("strong",label,"battle-quick-adjust-title"));
  var amountLabel=document.createElement("label");amountLabel.textContent="Quantidade";
  var amount=document.createElement("input");amount.type="number";amount.min="1";amount.step="1";amount.value="1";amount.inputMode="numeric";amountLabel.append(amount);
  var controls=document.createElement("div");controls.className="battle-quick-adjust-buttons";
  controls.append(btn(minusLabel,function(){
   var current=form.querySelector('input[data-key="'+key+'"]'),quantity=Math.max(1,Math.round(Number(amount.value)||1));
   current.value=String(Math.max(0,Number(current.value)-quantity));
   persist(false,(key==="hpAtual"?"Dano aplicado em ":"Estamina gasta por ")+p.nome+" ("+quantity+").");
  }),btn(plusLabel,function(){
   var current=form.querySelector('input[data-key="'+key+'"]'),quantity=Math.max(1,Math.round(Number(amount.value)||1));
   current.value=String(Math.min(maxima[key],Number(current.value)+quantity));
   persist(false,(key==="hpAtual"?"Cura aplicada em ":"Estamina recuperada por ")+p.nome+" ("+quantity+").");
  }));
  box.append(amountLabel,controls);return box;
 }
 function finishLoad(data){
  loading.remove();
  field("Vida atual",data.hpAtual,"hpAtual",data.hpMax);field("Estamina atual",data.stAtual,"stAtual",data.stMax);
  content.append(el("p","Máximos: Vida "+data.hpMax+" · Estamina "+data.stMax,"battle-muted"));
  content.append(form);
  var adjust=document.createElement("div");adjust.className="battle-quick-adjust-grid";
  adjust.append(adjustment("Vida","hpAtual","− Dano","+ Cura"),adjustment("Estamina","stAtual","− Gastar","+ Recuperar"));
  content.append(adjust);
  var attr=data.attributes||data.atributos||{};
  var attrText=Object.keys(attr).map(function(key){var value=attr[key];if(value&&typeof value==="object")value=value.base??value.valor??value.value??"";return key+" "+value;}).join(" · ");
  if(attrText)content.append(el("p",attrText,"battle-quick-attributes"));
  var actions=document.createElement("div");actions.className="battle-modal-actions";
  actions.append(btn("Condições",function(){d.close();manageEffects(p);}),btn("Fechar",function(){d.close();}),btn("Salvar valores",function(){persist(true,"Recursos de "+p.nome+" atualizados.");},"forte"));
  d.append(actions);
 }
 if(p.tipo==="player"){
  miFindPlayerSheet(p.id).get().then(function(snap){
   if(!snap.exists)throw new Error("Ficha não encontrada.");
   var raw=(snap.data()||{}).json,data=typeof raw==="string"?JSON.parse(raw||"null"):raw;
   if(!data)throw new Error("Dados inválidos na ficha.");
   finishLoad({hpAtual:data.hpAtual,hpMax:data.hpMax,stAtual:data.stAtual,stMax:data.stMax,attributes:data.attributes||{},nome:data.name});
  }).catch(function(error){loading.textContent="Não foi possível carregar a ficha: "+error.message;});
 }else{
  var npc=npcs.find(function(x){return x.id===p.id;});
  if(npc)finishLoad({hpAtual:npc.hpAtual,hpMax:npc.hpMax,stAtual:npc.stAtual,stMax:npc.stMax,atributos:npc.atributos});
  else loading.textContent="NPC não encontrado.";
 }
}
function miOpenEncounterTemplates(){
 var d=modal("Modelos de encontros","Organize grupos reutilizáveis de NPCs para preparar sessões e carregar confrontos com poucos cliques.");d.classList.add("battle-templates-modal");
 var storageKey="mi_mestre_encontros_v1";
 function readTemplates(){try{var value=JSON.parse(localStorage.getItem(storageKey)||"[]");return Array.isArray(value)?value:[];}catch(error){return [];}}
 function writeTemplates(items){try{localStorage.setItem(storageKey,JSON.stringify(items));return true;}catch(error){notifyMaster("Não foi possível salvar os modelos neste navegador. Verifique o espaço disponível.","info");return false;}}
 var templates=readTemplates().filter(function(item){return item&&typeof item==="object";});
 var workspace=document.createElement("div");workspace.className="battle-encounter-workspace";d.append(workspace);
 var editor=document.createElement("section");editor.className="battle-encounter-editor";
 var editorHead=document.createElement("div");editorHead.className="battle-encounter-editor-head";
 var editorTitle=document.createElement("div");editorTitle.className="battle-encounter-editor-copy";
 editorTitle.append(el("span","BIBLIOTECA DA CAMPANHA","battle-encounter-eyebrow"),el("h4","Criar encontro",""),el("p","Monte uma composição de NPCs. A seleção pode incluir personagens em cena e guardados.",""));
 var editorStatus=el("span","NOVO MODELO","battle-encounter-editor-status");editorHead.append(editorTitle,editorStatus);
 var nameLabel=document.createElement("label");nameLabel.className="battle-encounter-name-field";nameLabel.append(el("span","Nome do encontro",""));
 var name=document.createElement("input");name.type="text";name.maxLength=54;name.placeholder="Ex.: Patrulha da Marinha";name.autocomplete="off";nameLabel.append(name);
 var chooseHead=document.createElement("div");chooseHead.className="battle-encounter-choose-head";
 var chooseCopy=document.createElement("div");chooseCopy.className="battle-encounter-choose-copy";chooseCopy.append(el("strong","Composição do encontro",""),el("small","Use pesquisa e filtros para encontrar os NPCs que deseja incluir.",""));
 var selectedCount=el("span","0 NPCs selecionados","battle-encounter-selected-count");chooseHead.append(chooseCopy,selectedCount);
 var filterBar=document.createElement("div");filterBar.className="battle-encounter-filters";
 var search=document.createElement("input");search.type="search";search.className="battle-search";search.placeholder="Pesquisar por nome, origem ou função...";
 var relation=document.createElement("select");relation.className="battle-search";relation.innerHTML='<option value="todos">Todas as relações</option><option value="aliado">Aliados</option><option value="inimigo">Inimigos</option><option value="neutro">Neutros</option>';
 var nature=document.createElement("select");nature.className="battle-search";nature.innerHTML='<option value="todas">Todas as naturezas</option><option value="humanoide">Humanoides</option><option value="criatura">Criaturas</option><option value="nao-definido">Natureza não definida</option>';
 var availability=document.createElement("select");availability.className="battle-search";availability.innerHTML='<option value="todos">Todas as disponibilidades</option><option value="cena">Em cena</option><option value="guardado">Guardados</option><option value="combate">Em combate</option>';
 var bulk=document.createElement("div");bulk.className="battle-encounter-bulk";
 var selectedIds=new Set(participants().filter(function(p){return p.tipo==="npc";}).map(function(p){return p.id;}));
 var list=document.createElement("div");list.className="battle-encounter-npc-list";var editorId=null,visibleNpcs=[];
 var selectedRoster=document.createElement("div");selectedRoster.className="battle-encounter-selected-roster";
 var selectedRosterHead=el("strong","NPCs selecionados","");var selectedRosterList=document.createElement("div");selectedRosterList.className="battle-encounter-selected-list";selectedRoster.append(selectedRosterHead,selectedRosterList);
 var saveButton=btn("Salvar modelo",saveCurrentModel,"forte");
 var resetButton=btn("Limpar seleção",function(){selectedIds.clear();renderNpcChoices();},"battle-quiet-action");
 var useCombatButton=btn("Usar NPCs do combate atual",function(){selectedIds=new Set(participants().filter(function(p){return p.tipo==="npc";}).map(function(p){return p.id;}));renderNpcChoices();},"battle-quiet-action");
 var selectVisibleButton=btn("Selecionar visíveis",function(){visibleNpcs.forEach(function(npc){selectedIds.add(npc.id);});renderNpcChoices();},"battle-quiet-action");
 bulk.append(selectVisibleButton,resetButton,useCombatButton);filterBar.append(search,relation,nature,availability,bulk);
 var saved=document.createElement("section");saved.className="battle-encounter-saved";
 var savedHead=document.createElement("div");savedHead.className="battle-encounter-saved-head";
 var savedTitle=document.createElement("div");savedTitle.className="battle-encounter-editor-copy";savedTitle.append(el("span","SEUS MODELOS","battle-encounter-eyebrow"),el("h4","Encontros salvos",""));
 var savedCount=el("span",String(templates.length)+" modelos","battle-encounter-total-count");savedHead.append(savedTitle,savedCount);
 var savedControls=document.createElement("div");savedControls.className="battle-encounter-saved-controls";
 var savedSearch=document.createElement("input");savedSearch.type="search";savedSearch.className="battle-search";savedSearch.placeholder="Pesquisar encontro salvo...";
 var savedSort=document.createElement("select");savedSort.className="battle-search";savedSort.setAttribute("aria-label","Ordenar encontros salvos");savedSort.innerHTML='<option value="recentes">Mais recentes</option><option value="az">Nome: A–Z</option><option value="maior">Mais NPCs</option>';
 savedControls.append(savedSearch,savedSort);
 var savedList=document.createElement("div");savedList.className="battle-template-list";saved.append(savedHead,savedControls,savedList);
 function setEditor(template,duplicate){
  if(!template){editorId=null;name.value="";selectedIds=new Set();editorTitle.querySelector("h4").textContent="Criar encontro";editorStatus.textContent="NOVO MODELO";saveButton.textContent="Salvar modelo";}
  else{editorId=duplicate?null:template.id;name.value=(duplicate?template.nome+" (cópia)":template.nome).slice(0,54);selectedIds=new Set(Array.isArray(template.npcs)?template.npcs:[]);editorTitle.querySelector("h4").textContent=duplicate?"Duplicar encontro":"Editar encontro";editorStatus.textContent=duplicate?"CÓPIA":"EDITANDO";saveButton.textContent=duplicate?"Salvar cópia":"Salvar alterações";}
  renderNpcChoices();name.focus();
 }
 function updateSelectedCount(){
  var chosen=Array.from(selectedIds).map(function(id){return npcs.find(function(n){return n.id===id;});}).filter(Boolean);
  var missing=selectedIds.size-chosen.length;
  selectedCount.textContent=chosen.length+" NPC"+(chosen.length===1?"":"s")+" selecionado"+(chosen.length===1?"":"s")+(missing?" · "+missing+" indisponível(is)":"");
  saveButton.disabled=!chosen.length;
  resetButton.disabled=!selectedIds.size;
  selectVisibleButton.disabled=!visibleNpcs.length||visibleNpcs.every(function(n){return selectedIds.has(n.id);});
  useCombatButton.disabled=!participants().some(function(p){return p.tipo==="npc";});
  selectedRoster.hidden=!selectedIds.size;
  selectedRosterList.replaceChildren();
  chosen.forEach(function(npc){
   var chip=btn(npc.nome,function(){selectedIds.delete(npc.id);renderNpcChoices();},"battle-encounter-selected-chip");
   chip.title="Remover "+npc.nome+" da composição";selectedRosterList.append(chip);
  });
  if(missing)selectedRosterList.append(el("small",missing+" NPC(s) salvo(s) não estão mais na biblioteca.","battle-encounter-missing"));
 }
 function renderNpcChoices(){
  var query=search.value.trim().toLocaleLowerCase("pt-BR"),rel=relation.value,nat=nature.value,place=availability.value;
  visibleNpcs=npcs.filter(function(npc){
   var match=!query||[npc.nome,npc.especie,npc.funcao,npc.origem,npc.cidade,npc.relacao,npc.natureza].join(" ").toLocaleLowerCase("pt-BR").includes(query);
   var relationMatch=rel==="todos"||npc.relacao===rel;
   var natureMatch=nat==="todas"||(nat==="nao-definido"?!npc.natureza||npc.natureza==="nao-definido":npc.natureza===nat);
   var placeMatch=place==="todos"||(place==="cena"?!!npc.emCena&&!npc.emCombate:place==="guardado"?!npc.emCena&&!npc.emCombate:!!npc.emCombate);
   return match&&relationMatch&&natureMatch&&placeMatch;
  });
  list.replaceChildren();
  visibleNpcs.forEach(function(npc){
   var row=document.createElement("label");row.className="battle-encounter-npc"+(selectedIds.has(npc.id)?" is-selected":"");
   var check=document.createElement("input");check.type="checkbox";check.checked=selectedIds.has(npc.id);
   var avatar=document.createElement("span");avatar.className="battle-encounter-avatar";
   if(npc.avatarData){var img=document.createElement("img");img.src=npc.avatarData;img.alt="";avatar.append(img);}else avatar.textContent=npc.natureza==="criatura"?"🐉":npc.natureza==="humanoide"?"♟":"✦";
   var info=document.createElement("span");info.className="battle-encounter-npc-copy";
   info.append(el("strong",npc.nome),el("small",[(npc.emCombate?"Em combate":npc.emCena?"Em cena":"Guardado"),npc.especie||npc.natureza,npc.origem||npc.cidade].filter(Boolean).join(" · ")));
   var tag=el("span",({aliado:"Aliado",inimigo:"Inimigo",neutro:"Neutro"})[npc.relacao]||"Neutro","battle-encounter-relation "+(npc.relacao||"neutro"));
   row.append(check,avatar,info,tag);list.append(row);
   check.addEventListener("change",function(){if(check.checked)selectedIds.add(npc.id);else selectedIds.delete(npc.id);row.classList.toggle("is-selected",check.checked);updateSelectedCount();});
  });
  if(!visibleNpcs.length)list.append(el("p",npcs.length?"Nenhum NPC corresponde aos filtros.":"Sua biblioteca ainda não tem NPCs cadastrados.","battle-picker-empty"));
  updateSelectedCount();
 }
 function saveCurrentModel(){
  var label=name.value.trim();if(!label){name.focus();notifyMaster("Dê um nome ao encontro antes de salvar.","info");return;}
  var chosen=Array.from(selectedIds).filter(function(id){return npcs.some(function(n){return n.id===id;});});
  if(!chosen.length){notifyMaster("Selecione pelo menos um NPC para este encontro.","info");return;}
  var conflict=templates.find(function(item){return item.id!==editorId&&String(item.nome||"").trim().toLocaleLowerCase("pt-BR")===label.toLocaleLowerCase("pt-BR");});
  if(conflict){notifyMaster("Já existe um modelo com esse nome. Edite o modelo existente ou escolha outro nome.","info");name.focus();return;}
  var now=Date.now(),existing=templates.find(function(item){return item.id===editorId;});
  if(existing){existing.nome=label;existing.npcs=chosen;existing.atualizadoEm=now;}
  else templates.push({id:"enc-"+now+"-"+Math.random().toString(36).slice(2,6),nome:label,npcs:chosen,criadoEm:now,atualizadoEm:now});
  if(!writeTemplates(templates))return;
  notifyMaster(existing?"Modelo atualizado: "+label+".":"Modelo salvo: "+label+".");setEditor(null);renderSavedTemplates();
 }
 function renderSavedTemplates(){
  var query=savedSearch.value.trim().toLocaleLowerCase("pt-BR"),sort=savedSort.value;
  var filtered=templates.slice().sort(function(a,b){
   if(sort==="az")return String(a.nome||"").localeCompare(String(b.nome||""),"pt-BR");
   if(sort==="maior")return (Array.isArray(b.npcs)?b.npcs.length:0)-(Array.isArray(a.npcs)?a.npcs.length:0);
   return Number(b.atualizadoEm||b.criadoEm||0)-Number(a.atualizadoEm||a.criadoEm||0);
  }).filter(function(item){return !query||String(item.nome||"").toLocaleLowerCase("pt-BR").includes(query);});
  savedList.replaceChildren();savedCount.textContent=templates.length+" modelo"+(templates.length===1?"":"s");
  if(!filtered.length){savedList.append(el("p",templates.length?"Nenhum encontro corresponde à pesquisa.":"Nenhum modelo salvo ainda. Crie uma composição acima para reutilizar durante a campanha.","battle-picker-empty"));return;}
  filtered.forEach(function(template){
   var ids=Array.isArray(template.npcs)?template.npcs:[],resolved=ids.map(function(id){return npcs.find(function(n){return n.id===id;});}).filter(Boolean),available=resolved.filter(function(n){return !n.emCombate&&!n.arquivado;});
   var item=document.createElement("article");item.className="battle-template-item";
   var copy=document.createElement("div");copy.className="battle-template-copy";
   var line=document.createElement("div");line.className="battle-template-title-line";line.append(el("strong",template.nome),el("span",ids.length+" NPC"+(ids.length===1?"":"s"),"battle-template-count"));
   var roster=document.createElement("details");roster.className="battle-template-roster";
   var summary=document.createElement("summary");summary.textContent="Ver composição completa ("+resolved.length+" disponíveis na biblioteca"+(ids.length>resolved.length?", "+(ids.length-resolved.length)+" removidos":"")+")";
   var rosterList=document.createElement("div");rosterList.className="battle-template-roster-list";
   ids.forEach(function(id){var npc=npcs.find(function(n){return n.id===id;});rosterList.append(el("span",npc?npc.nome:"NPC removido","battle-template-roster-member"+(npc?"":" missing")));});
   roster.append(summary,rosterList);
   copy.append(line,roster,el("small",available.length+" disponível"+(available.length===1?"":"is")+" para carregar","battle-template-availability"));
   var actions=document.createElement("div");actions.className="battle-template-actions";
   var loadButton=btn("Carregar ("+available.length+")",function(){
    var selected=ids.map(function(id){return npcs.find(function(x){return x.id===id&&!x.emCombate&&!x.arquivado;});}).filter(Boolean);
    if(!selected.length){notifyMaster("Nenhum NPC deste modelo está disponível para entrar.","info");return;}
    var newcomers=selected.map(function(x){var natural=miRoll(20),des=desValue(x.atributos),bonus=mod(des);return {id:x.id,nome:x.nome,tipo:"npc",natural:natural,des:des,bonus:bonus,iniciativa:natural+bonus,seq:++state.seq,emCenaOriginal:!!x.emCena,arquivadoOriginal:!!x.arquivado,efeitos:[]};});
    if(!state.ativo){var snapshot={ordemOriginal:npcs.map(function(x){return x.id;}),estados:{}};newcomers.forEach(function(p){snapshot.estados[p.id]={emCena:!!p.emCenaOriginal,arquivado:!!p.arquivadoOriginal};var x=npcs.find(function(z){return z.id===p.id;});if(x){x.arquivado=false;x.emCombate=true;}});state={ativo:true,rodada:1,atual:0,seq:state.seq,participantes:newcomers,snapshot:snapshot,ordemManual:false,tickLedger:{}};}
    else{state.snapshot=state.snapshot||{ordemOriginal:npcs.map(function(x){return x.id;}),estados:{}};newcomers.forEach(function(p){state.snapshot.estados[p.id]={emCena:!!p.emCenaOriginal,arquivado:!!p.arquivadoOriginal};var x=npcs.find(function(z){return z.id===p.id;});if(x){x.arquivado=false;x.emCombate=true;}});state.participantes.push.apply(state.participantes,newcomers);state.ordemManual=false;}
    save();if(typeof salvarNpcs==="function")salvarNpcs();d.close();render();refreshNpcs();
    var skipped=ids.length-newcomers.length;notifyMaster("Modelo carregado: "+template.nome+" · "+newcomers.length+" NPCs adicionados"+(skipped?" · "+skipped+" já estavam em combate ou não estão mais disponíveis.":"."));
   },"forte");loadButton.disabled=!available.length;
   actions.append(loadButton,btn("Editar",function(){setEditor(template,false);editor.scrollIntoView({behavior:"smooth",block:"start"});}),btn("Duplicar",function(){setEditor(template,true);editor.scrollIntoView({behavior:"smooth",block:"start"});},"battle-quiet-action"),btn("Excluir",function(){if(!confirm("Excluir o modelo \""+template.nome+"\"?"))return;templates=templates.filter(function(x){return x.id!==template.id;});if(!writeTemplates(templates))return;if(editorId===template.id)setEditor(null);renderSavedTemplates();notifyMaster("Modelo excluído.");},"battle-quiet-action"));
   item.append(copy,actions);savedList.append(item);
  });
 }
 search.addEventListener("input",renderNpcChoices);relation.addEventListener("change",renderNpcChoices);nature.addEventListener("change",renderNpcChoices);availability.addEventListener("change",renderNpcChoices);savedSearch.addEventListener("input",renderSavedTemplates);savedSort.addEventListener("change",renderSavedTemplates);
 editor.append(editorHead,nameLabel,chooseHead,filterBar,selectedRoster,list);
 var editorActions=document.createElement("div");editorActions.className="battle-encounter-editor-actions";editorActions.append(saveButton,btn("Cancelar edição",function(){setEditor(null);},"battle-quiet-action"));
 editor.append(editorActions);workspace.append(editor,saved);
 d.append(btn("Fechar",function(){d.close();}));renderNpcChoices();renderSavedTemplates();
}
function miAttachQuickActionHandlers(){
 if(!body)return;
 Array.from(body.querySelectorAll(".battle-row")).forEach(function(row,index){
  var cell=row.querySelector(".battle-name-cell");if(!cell||cell.dataset.quickBound)return;
  var p=ordered()[index];if(!p)return;
  cell.dataset.quickBound="1";cell.setAttribute("role","button");cell.setAttribute("tabindex","0");
  cell.setAttribute("aria-label","Abrir ações rápidas de "+p.nome);cell.title="Clique para abrir ações rápidas";
  cell.addEventListener("click",function(){miOpenQuickActions(p);});
  cell.addEventListener("keydown",function(event){if(event.key==="Enter"||event.key===" "){event.preventDefault();miOpenQuickActions(p);}});
 });
}
function miAddCombatTools(){
 if(!tools)return;
 if(!tools.querySelector(".battle-encounters-button"))tools.append(btn("♜ Encontros",miOpenEncounterTemplates,"battle-encounters-button"));
 var undoButton=tools.querySelector(".battle-undo-turn");
 if(state.ativo&&state.lastTurnUndo&&!undoButton)tools.append(btn("↶ Desfazer turno",miUndoLastTurn,"battle-undo-turn"));
 if((!state.ativo||!state.lastTurnUndo)&&undoButton)undoButton.remove();
}
function miRenderHistoryAndTools(){
 miAddCombatTools();
 if(!state.ativo||!body)return;
 miAttachQuickActionHandlers();
 miHistoryPanel();
}
var miBaseRender=render;
render=function(){
 miBaseRender();
 miRenderHistoryAndTools();
 var list=state.ativo?ordered():[],current=state.ativo?list[state.atual]:null;
 if(current){
  state.tickLedger=state.tickLedger||{};
  var key=String(state.rodada)+"|"+current.tipo+":"+current.id;
  if(!state.tickLedger[key]){
   miPendingStartTick=miApplyStartTurn(current,key).then(function(result){
    miLastStartTick=result&&result.applied?result:null;
    if(result&&result.damage>0)render();
    else if(result&&result.details&&result.details.length)miHistoryPanel();
   });
  }
 }
};
var miBaseNext=next;
next=async function(){
 if(advancingTurn)return;
 var before={rodada:state.rodada,atual:state.atual,tickLedger:miClone(state.tickLedger||{})};
 var finishing=ordered()[state.atual];
 var finishSnapshot=finishing?(finishing.tipo==="player"?{tipo:"player",id:finishing.id,condicoes:miClone(finishing.condicoes||[])}:{tipo:"npc",id:finishing.id,efeitos:miClone(finishing.efeitos||[])}):null;
 miLastStartTick=null;miHistoryCapturingTurn=true;
 try{await miBaseNext();await miPendingStartTick;}
 finally{miHistoryCapturingTurn=false;}
 state.lastTurnUndo={before:before,finishing:finishSnapshot,tick:miLastStartTick?miClone(miLastStartTick):null};
 save();render();
};
var miBaseEndBattle=endBattle;
endBattle=function(){
 var wasActive=!!state.ativo,session=state.combatSession,round=Number(state.rodada)||1;
 miBaseEndBattle();
 if(wasActive&&!state.ativo&&session){
  miCombatHistory.push({id:"evt-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),session:session,round:round,time:Date.now(),message:"Combate encerrado pelo Mestre."});
  miSaveHistory();
 }
};
css.textContent+=".battle-name-cell{cursor:pointer;border-radius:6px}\n.battle-name-cell:hover .battle-name{filter:brightness(1.28);text-decoration:underline;text-decoration-color:#d5a65d;text-underline-offset:3px}\n.battle-name-cell:focus-visible{outline:2px solid #e4bd70;outline-offset:3px}\n.battle-history-panel{margin-top:14px;border:1px solid #ffffff18;border-radius:10px;background:#100c0e;overflow:hidden}\n.battle-history-panel>summary{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;cursor:pointer;list-style:none;color:#e8d4ae;font:14px Georgia,serif}\n.battle-history-panel>summary::-webkit-details-marker{display:none}\n.battle-history-panel>summary small{font:10px system-ui,sans-serif;color:#a99b9d}\n.battle-history-list{display:grid;gap:0;max-height:300px;overflow:auto;border-top:1px solid #ffffff12}\n.battle-history-item{display:grid;grid-template-columns:43px minmax(0,1fr);gap:9px;padding:8px 11px;border-bottom:1px solid #ffffff0e}\n.battle-history-meta{display:grid;align-content:start;gap:3px;color:#d6b978;font-size:10px;font-variant-numeric:tabular-nums}\n.battle-history-meta time{color:#8e8585;font-size:9px}\n.battle-history-item p{margin:0;color:#ded3cf;font-size:11px;line-height:1.4;overflow-wrap:anywhere}\n.battle-quick-modal{width:min(500px,94vw)}\n.battle-quick-content{display:grid;gap:8px}\n.battle-quick-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:8px 0}\n.battle-quick-grid label{display:grid;gap:5px;font-size:11px;color:#ccbfc0}\n.battle-quick-grid input{width:100%;min-width:0;padding:9px;background:#21191c;color:#f4ece9;border:1px solid #ffffff25;border-radius:7px;font:14px system-ui}\n.battle-quick-attributes{font-size:10px;color:#c7ae7b;margin:4px 0}\n.battle-templates-modal{width:min(620px,95vw)}\n.battle-template-save{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;margin:12px 0;padding:10px;background:#0d090b;border:1px solid #ffffff14;border-radius:9px}\n.battle-template-save input{min-width:0;padding:9px;background:#21191c;color:#f4ece9;border:1px solid #ffffff25;border-radius:7px}\n.battle-template-list{display:grid;gap:7px;margin:10px 0}\n.battle-template-item{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:8px;padding:9px 10px;background:#0d090b;border:1px solid #ffffff16;border-radius:8px}\n.battle-template-copy{display:grid;gap:3px;min-width:0}\n.battle-template-copy strong{font-size:12px;color:#f1e2c5}\n.battle-template-copy small{font-size:10px;color:#a99b9d;overflow-wrap:anywhere}\n.battle-encounters-button{border-color:#a7834b66;color:#e6c77e}\n.battle-undo-turn{border-color:#a83c48;color:#ffc2c6;background:#3a2026}\n@media(max-width:620px){.battle-template-save{grid-template-columns:1fr}.battle-template-item{grid-template-columns:minmax(0,1fr) auto}.battle-template-item button:last-child{grid-column:2}.battle-quick-grid{gap:7px}}";
{
 state.tickLedger={};
 var miExisting=ordered()[state.atual];
 if(miExisting)state.tickLedger[String(state.rodada)+"|"+miExisting.tipo+":"+miExisting.id]=true;
 save();
}

fichas=window.MI_PLAYER_DATA||[];
if(state.ativo)participants().filter(function(p){return p.tipo==="npc";}).forEach(function(p){var x=npcs.find(function(z){return z.id===p.id;});if(x){var saved=state.snapshot&&state.snapshot.estados&&state.snapshot.estados[p.id];x.emCombate=true;x.arquivado=false;if(saved&&saved.emCena!==undefined)x.emCena=!!saved.emCena;else if(p.emCenaOriginal!==undefined)x.emCena=!!p.emCenaOriginal;}});
if(typeof renderNpcsCombate==="function")renderNpcsCombate();renderStored();listarNpcs();render();
css.textContent+=".battle-template-picker{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;max-height:170px;overflow:auto;padding:7px;background:#0a0809;border:1px solid #ffffff12;border-radius:8px}\n.battle-template-picker label{display:flex;align-items:center;gap:7px;min-width:0;padding:6px 7px;border:1px solid #ffffff10;border-radius:6px;background:#171113;color:#ded3cf;font-size:11px;cursor:pointer}\n.battle-template-picker label:hover{border-color:#a7834b66;background:#21171a}\n.battle-template-picker input{accent-color:#b83a45;flex:0 0 auto}\n.battle-template-picker span{min-width:0;overflow-wrap:anywhere}\n.battle-quick-adjust-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n.battle-quick-adjust{display:grid;gap:7px;padding:9px;background:#0d090b;border:1px solid #ffffff16;border-radius:8px}\n.battle-quick-adjust-title{font-size:11px;color:#e7d6b6}\n.battle-quick-adjust>label{display:grid;gap:4px;font-size:10px;color:#b9a7a9}\n.battle-quick-adjust>label input{width:100%;min-width:0;padding:6px 8px;background:#21191c;color:#f4ece9;border:1px solid #ffffff25;border-radius:7px}\n.battle-quick-adjust-buttons{display:grid;grid-template-columns:1fr 1fr;gap:5px}\n.battle-quick-adjust-buttons button{min-height:32px;padding:6px 5px;font-size:10px}\n.battle-quick-adjust-buttons button:first-child{background:#3a2026;border-color:#a83c48;color:#ffb5bc}\n.battle-quick-adjust-buttons button:last-child{background:#20352b;border-color:#558968;color:#a8e0b8}\n@media(max-width:620px){.battle-template-picker{grid-template-columns:1fr;max-height:200px}}\n@media(max-width:440px){.battle-quick-adjust-grid{grid-template-columns:1fr}}";
css.textContent+="/* Polimento UX/UI da Mesa: contraste, hierarquia, densidade e responsividade. */\n.battle-panel{margin-top:14px;padding:clamp(13px,1.5vw,20px);border:1px solid #a7834b55;border-radius:15px;background:linear-gradient(145deg,#1b1417 0%,#100d0f 72%);box-shadow:0 12px 32px #0005;}\n.battle-head{align-items:flex-start;padding-bottom:12px;border-bottom:1px solid #ffffff12;}\n.battle-head>div:first-child{display:grid;gap:4px;min-width:0;}\n.battle-head h2{font-size:clamp(20px,2vw,24px);letter-spacing:.01em;}\n.battle-muted{color:#bcb0b0;}\n.battle-tools,.battle-actions{align-items:center;gap:6px;}\n.battle-tools button,.battle-actions button{min-height:34px;padding:7px 11px;border-radius:8px;font-size:11px;font-weight:650;letter-spacing:.01em;transition:background .16s,border-color .16s,transform .16s,box-shadow .16s;}\n.battle-tools button:hover,.battle-actions button:hover{transform:translateY(-1px);border-color:#c69b5d;background:#342328;box-shadow:0 4px 12px #0004;}\n.battle-actions .forte,.battle-tools .forte{background:linear-gradient(135deg,#8c2633,#651923);border-color:#c64b58;color:#fff0ec;}\n.battle-status{display:flex;align-items:center;gap:7px;}\n.battle-round{display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:34px;padding:0 8px;border-radius:9px;background:#33251b;border:1px solid #9a7442;color:#f0d18f;font:700 19px Georgia,serif;}\n.battle-current-bar{grid-template-columns:minmax(0,1fr) minmax(130px,.72fr) auto;gap:clamp(10px,1.5vw,18px);margin-top:13px;padding:13px 15px;border-radius:12px;border:1px solid #97404b88;background:linear-gradient(110deg,#301b21,#1b1417 72%);box-shadow:inset 0 1px #ffffff09,0 6px 18px #0003;}\n.battle-current-info,.battle-next-info{gap:4px;}\n.battle-current-label{color:#e8c47d;font-size:9px;font-weight:800;letter-spacing:.12em;}\n.battle-current-bar strong{font-size:clamp(17px,1.65vw,21px);line-height:1.15;}\n.battle-next-info{padding-left:16px;border-left-color:#ffffff1f;}\n.battle-next-info span{font-weight:800;letter-spacing:.12em;}\n.battle-next-info strong{font-size:14px;}\n.battle-list{gap:8px;margin-top:13px;}\n.battle-list-columns{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(var(--battle-list-rows),minmax(0,auto));align-items:start;column-gap:9px;row-gap:8px;}\n.battle-row{grid-template-columns:27px minmax(0,1fr) auto auto;grid-template-rows:auto auto;align-items:center;column-gap:8px;row-gap:6px;min-width:0;padding:9px 10px;border:1px solid #ffffff17;border-left:3px solid var(--battle-accent,#8e7371);border-radius:10px;background:linear-gradient(110deg,#171215,#100d0f);box-shadow:inset 0 1px #ffffff05;transition:border-color .16s,background .16s,box-shadow .16s;}\n.battle-row:hover{border-color:#b58c4d77;background:linear-gradient(110deg,#20171a,#120e10);}\n.battle-row>.battle-order{grid-column:1;grid-row:1;font:700 13px system-ui,sans-serif;color:#d2b579;opacity:.9;}\n.battle-row>.battle-name-cell{grid-column:2;grid-row:1;min-width:0;gap:7px;}\n.battle-row>.battle-total{grid-column:3;grid-row:1;min-width:30px;padding:3px 7px;border-radius:7px;background:#ffffff08;border:1px solid #ffffff12;font:700 17px Georgia,serif;color:#f3e7d9;text-align:center;font-variant-numeric:tabular-nums;}\n.battle-row>.battle-row-controls{grid-column:4;grid-row:1;justify-content:flex-end;gap:3px;}\n.battle-row>.battle-row-effects{grid-column:2/-1;grid-row:2;display:flex;align-items:center;flex-wrap:wrap;gap:5px;min-width:0;max-width:100%;}\n.battle-row-identity{width:25px;height:25px;flex-basis:25px;border-radius:7px;}\n.battle-name{font-size:12px;font-weight:750;line-height:1.25;overflow-wrap:break-word;word-break:normal;}\n.battle-detail{font-size:9px;color:#9f9294;line-height:1.25;margin-top:2px;}\n.battle-total{font-variant-numeric:tabular-nums;}\n.battle-row-controls button{width:25px;min-width:25px;height:25px;min-height:25px;padding:0;border-radius:7px;background:#241c1f;border:1px solid #ffffff19;color:#cfb77f;font-size:12px;transition:all .15s;}\n.battle-row-controls button:hover:not(:disabled){background:#3b292d;border-color:#be9357;color:#fff0d0;}\n.battle-row-controls button:last-child{background:#321c21;border-color:#8f3945;color:#f1a2aa;}\n.battle-row-controls button:disabled{opacity:.22;}\n.battle-effect-tag{min-height:22px;padding:3px 7px;border-radius:6px;background:#58252d55;border:1px solid #9e4b5766;color:#f0c9c1;font-size:9px;line-height:1.15;}\n.battle-effect-tag:hover{background:#76313c88;border-color:#d27a83;}\n.battle-effect-button{min-height:22px;padding:3px 7px;border-radius:6px;border:1px dashed #9c794d77;background:#231b1a;color:#d9bd83;font-size:9px;}\n.battle-row.current{border-color:var(--battle-accent,#d5a65d);box-shadow:inset 3px 0 var(--battle-accent,#d5a65d),0 0 0 1px color-mix(in srgb,var(--battle-accent,#d5a65d) 20%,transparent),0 5px 15px #0004;background:linear-gradient(105deg,color-mix(in srgb,var(--battle-accent,#d5a65d) 13%,#181215),#100d0f 78%);}\n.battle-row.current>.battle-order{color:var(--battle-accent,#e8c47d);}\n.battle-empty{padding:22px 16px;background:#100d0f;border:1px dashed #ffffff24;border-radius:10px;color:#bdb0af;}\n.battle-modal{width:min(680px,94vw);max-height:min(88vh,850px);padding:18px;background:linear-gradient(155deg,#1c1518,#100d0f);border:1px solid #a7834b88;border-radius:14px;box-shadow:0 24px 80px #000b;}\n.battle-modal h3{font-size:21px;line-height:1.2;margin-bottom:6px;}\n.battle-modal>p{margin:0 0 13px;color:#b8aaab;font-size:11px;line-height:1.45;}\n.battle-modal h4{margin:14px 0 7px;color:#e5c67f;font-size:11px;text-transform:uppercase;letter-spacing:.1em;}\n.battle-pick{padding:8px 10px;border-radius:8px;background:#141012;border-color:#ffffff17;}\n.battle-pick:hover{border-color:#a7834b77;background:#1d1618;}\n.battle-pick strong{font-size:12px;}\n.battle-pick small{display:block;margin-top:2px;color:#aa9d9e;font-size:10px;}\n.battle-modal-actions{gap:7px;margin-top:13px;padding-top:10px;border-top:1px solid #ffffff12;}\n.battle-modal-actions button{min-height:34px;padding:7px 11px;font-size:11px;}\n.battle-effects-list{gap:6px;margin:10px 0;}\n.battle-effect-item{padding:9px 10px;border-radius:8px;background:#130f11;border-color:#ffffff14;}\n.battle-effect-copy{min-width:0;gap:4px;}\n.battle-effect-copy strong{color:#f0e1d7;font-size:12px;}\n.battle-effect-copy small{font-size:10px;line-height:1.35;overflow-wrap:anywhere;}\n.battle-condition-detail{gap:7px;margin:10px 0;}\n.battle-condition-detail-item{padding:9px 10px;border-radius:8px;background:#100d0f;}\n.battle-condition-detail-item strong{font-size:9px;letter-spacing:.1em;}\n.battle-condition-detail-item p{font-size:11px;line-height:1.5;}\n.battle-history-panel{margin-top:12px;border:1px solid #ffffff1b;border-radius:11px;background:#100d0f;box-shadow:0 5px 16px #0003;}\n.battle-history-panel>summary{padding:11px 13px;color:#ecd6ad;font-size:13px;font-weight:700;}\n.battle-history-panel>summary:after{content:'⌄';color:#c9a76b;font:16px system-ui;}\n.battle-history-panel[open]>summary{border-bottom:1px solid #ffffff12;background:#171215;}\n.battle-history-panel[open]>summary:after{content:'⌃';}\n.battle-history-list{max-height:340px;}\n.battle-history-item{grid-template-columns:48px minmax(0,1fr);gap:10px;padding:9px 12px;}\n.battle-history-item:last-child{border-bottom:0;}\n.battle-history-meta span{display:inline-flex;justify-content:center;min-width:29px;padding:3px 5px;border-radius:5px;background:#32251d;color:#e5c47b;font-weight:800;}\n.battle-history-meta time{font-variant-numeric:tabular-nums;}\n.battle-history-item p{font-size:11px;line-height:1.45;}\n.battle-quick-modal{width:min(520px,94vw);}\n.battle-quick-content{gap:10px;}\n.battle-quick-grid{gap:8px;margin:5px 0;}\n.battle-quick-grid label{font-size:10px;font-weight:650;}\n.battle-quick-grid input,.battle-quick-adjust>label input{min-height:37px;border-radius:8px;background:#171215;border-color:#ffffff20;}\n.battle-quick-adjust-grid{gap:9px;}\n.battle-quick-adjust{padding:11px;border-radius:10px;background:linear-gradient(145deg,#171215,#100d0f);}\n.battle-quick-adjust-title{font-size:11px;letter-spacing:.02em;}\n.battle-quick-adjust-buttons button{min-height:35px;border-radius:7px;font-size:10px;font-weight:750;}\n.battle-templates-modal{width:min(680px,95vw);}\n.battle-template-save{padding:11px;border-radius:10px;background:#120e10;border-color:#ffffff17;}\n.battle-template-save input{min-height:38px;}\n.battle-template-picker{border-radius:9px;}\n.battle-template-picker label{min-height:34px;}\n.battle-template-item{padding:10px 11px;border-radius:9px;background:#151012;}\n.battle-template-item:hover{border-color:#a7834b77;background:#1d1618;}\n.battle-template-copy strong{font-size:12px;}\n.battle-encounters-button{background:#292019;border-color:#927144;color:#edcf8e;}\n.battle-undo-turn{background:#391e24;border-color:#a84854;color:#ffd0d2;}\n.npc-combat-card{border-radius:12px;box-shadow:0 7px 20px #0004;}\n.npc-card-actions button{border-radius:7px;}\n.battle-panel button:focus-visible,.battle-panel input:focus-visible,.battle-modal button:focus-visible,.battle-modal input:focus-visible,.battle-modal select:focus-visible,.battle-modal textarea:focus-visible{outline:2px solid #e6c47d;outline-offset:2px;}\n@media(min-width:1100px){.battle-list-columns .battle-row{min-height:62px}}\n@media(max-width:1099px){.battle-list-columns{grid-auto-flow:row;grid-template-columns:minmax(0,1fr);grid-template-rows:none}.battle-row{grid-template-columns:27px minmax(0,1fr) auto auto}}\n@media(max-width:620px){.battle-panel{padding:12px}.battle-head{gap:9px}.battle-tools{width:100%}.battle-tools button{flex:1 1 auto}.battle-current-bar{grid-template-columns:minmax(0,1fr) auto;gap:9px;padding:11px}.battle-next-info{grid-column:1/-1;grid-row:2;padding:8px 0 0;border-left:0;border-top:1px solid #ffffff18}.battle-current-bar .battle-actions{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr}.battle-current-bar .battle-actions button{width:100%}.battle-list-columns{grid-template-columns:1fr}.battle-row{grid-template-columns:24px minmax(0,1fr) auto auto;padding:8px}.battle-row>.battle-order{grid-column:1;grid-row:1}.battle-row>.battle-name-cell{grid-column:2;grid-row:1}.battle-row>.battle-total{grid-column:3;grid-row:1}.battle-row>.battle-row-controls{grid-column:4;grid-row:1}.battle-row>.battle-row-effects{grid-column:2/-1;grid-row:2}.battle-row-controls button{width:24px;min-width:24px;height:24px;min-height:24px}.battle-modal{padding:14px}.battle-modal-actions{justify-content:stretch}.battle-modal-actions button{flex:1 1 auto}.battle-template-item{grid-template-columns:minmax(0,1fr) auto}.battle-template-item button:last-child{grid-column:2}.battle-history-list{max-height:260px}.battle-quick-grid{grid-template-columns:1fr 1fr}}\n@media(max-width:390px){.battle-quick-grid{grid-template-columns:1fr}.battle-row>.battle-row-controls{gap:2px}.battle-row-controls button{width:22px;min-width:22px}.battle-name{font-size:11px}.battle-current-bar strong{font-size:16px}}\n@media(prefers-reduced-motion:reduce){.battle-panel *, .battle-modal *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}";
css.textContent+=String.raw`/* Escala tipográfica consistente para iniciativa, efeitos e consultas. */
.battle-muted{font-size:13px;line-height:1.5;color:#c8bbbb}
.battle-tools button,.battle-actions button{font-size:13px;min-height:40px;padding:8px 12px}
.battle-current-label,.battle-next-info span{font-size:11px;line-height:1.4;letter-spacing:.06em}
.battle-current-bar strong{font-size:clamp(19px,1.8vw,23px);line-height:1.3}
.battle-next-info strong{font-size:16px;line-height:1.35}
.battle-name{font-size:14px;line-height:1.4;font-weight:750}
.battle-detail{font-size:12px;line-height:1.45}
.battle-total{font-size:22px}
.battle-row{padding:11px 12px;row-gap:8px}
.battle-row-effects{gap:6px;align-items:flex-start}
.battle-effect-tag{min-height:32px;max-width:100%;padding:6px 10px;border-radius:8px;font-size:13px;line-height:1.35;white-space:normal}
.battle-effect-button{min-height:32px;padding:6px 10px;font-size:13px;line-height:1.3}
.battle-effect-copy strong{font-size:14px;line-height:1.4}
.battle-effect-copy small{font-size:12px;line-height:1.5}
.battle-effect-item{align-items:flex-start;padding:12px 13px}
.battle-effect-form label{font-size:13px;line-height:1.4}
.battle-effect-form input,.battle-effect-form select{min-height:40px;padding:9px 10px;font-size:14px}
.battle-condition-detail{gap:10px;margin:14px 0}
.battle-condition-detail-item{padding:12px 13px}
.battle-condition-detail-item strong{font-size:12px;line-height:1.4;letter-spacing:.04em}
.battle-condition-detail-item p{font-size:14px;line-height:1.6}
.battle-condition-origin{font-size:12px;line-height:1.45}
.battle-pick{padding:11px 12px;gap:11px}
.battle-pick strong{font-size:14px;line-height:1.4}
.battle-pick small{font-size:12px;line-height:1.45}
.battle-pick input[type=number],.battle-search{min-height:40px;font-size:14px}
.battle-round{font-size:22px;min-width:40px;height:40px}
.battle-history-panel>summary{font-size:14px;padding:13px 15px}
.battle-history-panel>summary small{font-size:12px}
.battle-history-item{grid-template-columns:56px minmax(0,1fr);padding:11px 14px;gap:12px}
.battle-history-meta{font-size:12px;gap:5px}
.battle-history-meta time,.battle-history-meta span{font-size:12px}
.battle-history-item p{font-size:14px;line-height:1.5}
.battle-quick-grid{gap:10px}
.battle-quick-grid label{font-size:13px;line-height:1.4}
.battle-quick-grid input{min-height:40px;font-size:14px}
.battle-quick-attributes{font-size:13px;line-height:1.5}
.battle-quick-adjust-title{font-size:14px;line-height:1.4}
.battle-quick-adjust>label{font-size:13px;line-height:1.4}
.battle-quick-adjust>label input{min-height:40px;font-size:14px}
.battle-quick-adjust-buttons button{min-height:40px;font-size:13px;padding:8px 10px}
.battle-template-copy strong{font-size:14px;line-height:1.4}
.battle-template-copy small{font-size:12px;line-height:1.45}
.battle-template-item{padding:12px 13px;gap:11px}
.battle-template-save input{min-height:40px;font-size:14px}
.battle-modal{font-size:14px;line-height:1.5}
.battle-modal h3{font-size:23px;line-height:1.3}
.battle-modal-actions button{font-size:13px;min-height:40px;padding:9px 13px}
.battle-modal label{font-size:13px;line-height:1.4}
.battle-modal input,.battle-modal select,.battle-modal textarea{font-size:14px}
.battle-resource-head{font-size:14px;line-height:1.4}
.battle-resource-fields label{font-size:12px;line-height:1.4}
.battle-resource-actions button{font-size:13px;min-height:38px}
.npc-attributes div{font-size:12px;line-height:1.4}
.npc-attributes b{font-size:18px;line-height:1.25}
.npc-attribute-bonus{font-size:12px;line-height:1.35}
@media(max-width:620px){.battle-tools button,.battle-actions button{font-size:13px;min-height:40px}.battle-row{padding:10px}.battle-name{font-size:13px}.battle-detail{font-size:12px}.battle-effect-tag{font-size:13px;min-height:31px}.battle-condition-detail-item p{font-size:14px}.battle-history-item p{font-size:13px}.battle-quick-grid label{font-size:13px}}
@media(max-width:390px){.battle-name{font-size:13px}.battle-detail{font-size:12px}.battle-tools button,.battle-actions button{font-size:12px;padding:8px 9px}.battle-effect-tag{font-size:13px;line-height:1.35}.battle-row-controls button{min-width:24px;width:24px}}`;
css.textContent+=String.raw`
.battle-setup-modal{width:min(880px,96vw);max-height:91vh;padding:18px 20px 16px;overflow:auto;border-color:#a7834b;background:linear-gradient(150deg,#1b1417,#100d0f)}
.battle-setup-modal>h3,.battle-templates-modal>h3{font-size:25px;line-height:1.25;margin:0 0 5px;color:#f0dba9}
.battle-setup-modal>p,.battle-templates-modal>p{font-size:13px;line-height:1.5;color:#c3b6b6;margin:0 0 15px}
.battle-pick-section{padding:14px;margin-top:13px;border:1px solid #ffffff18;border-radius:12px;background:linear-gradient(150deg,#171214,#100d0f)}
.battle-pick-section-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:11px}
.battle-pick-section-title{display:grid;gap:3px;min-width:0}
.battle-pick-section-title h4{margin:0;font:19px Georgia,serif;color:#edcf91}
.battle-pick-section-title p{margin:0;color:#b8aaab;font-size:12px;line-height:1.45}
.battle-pick-count{flex:0 0 auto;padding:6px 10px;border:1px solid #a7834b77;border-radius:20px;background:#32251d;color:#f1d69d;font-size:12px;font-weight:750;white-space:nowrap}
.battle-pick-toolbar{display:grid;grid-template-columns:minmax(180px,1fr) auto;gap:8px;align-items:center}
.battle-npc-pick-toolbar{grid-template-columns:minmax(180px,1.2fr) minmax(130px,.7fr) minmax(145px,.8fr);margin-bottom:10px}
.battle-picker-search,.battle-pick-toolbar select{width:100%;min-width:0;min-height:40px;padding:9px 11px;font-size:13px;border-radius:8px}
.battle-pick-bulk{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px}
.battle-quiet-action{min-height:34px;padding:7px 10px;font-size:11px;color:#e1c991;background:#20191a;border-color:#92764766}
.battle-picker{display:grid;gap:8px;margin-top:10px}
.battle-player-list{grid-template-columns:1fr}
.battle-npc-list{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}
.battle-pick{display:grid;align-items:center;gap:10px;min-width:0;padding:11px 12px;background:#100c0e;border:1px solid #ffffff18;border-radius:10px}
.battle-pick.is-selected{border-color:#b58c4d;background:linear-gradient(100deg,#30231d,#171214);box-shadow:inset 3px 0 #d4ac63}
.battle-pick input[type=checkbox]{width:19px;height:19px;margin:0;accent-color:#c94a59;cursor:pointer}
.battle-pick-player{grid-template-columns:20px minmax(0,1fr) minmax(135px,165px)}
.battle-pick-info{display:grid;gap:3px;min-width:0}
.battle-pick-info strong{font-size:14px;line-height:1.35;color:#f2e9e1;overflow-wrap:anywhere}
.battle-pick-info small{font-size:11px;line-height:1.35;color:#a99c9e}
.battle-pick-total{display:grid;gap:4px;min-width:0}
.battle-pick-total span{font-size:10px;color:#c6b6b4;text-transform:uppercase;letter-spacing:.05em}
.battle-pick-total input{width:100%;min-height:40px;padding:8px 10px;text-align:center;font-size:14px}
.battle-pick-total input:disabled{opacity:.4;cursor:not-allowed}
.battle-pick-npc{grid-template-columns:20px 42px minmax(0,1fr) auto;gap:9px;min-height:82px}
.battle-pick-avatar{display:grid;place-items:center;width:42px;height:42px;overflow:hidden;border-radius:9px;background:#2a1a20;border:1px solid #a7834b66;color:#e8ca8a;font-size:20px}
.battle-pick-avatar img{width:100%;height:100%;object-fit:cover}
.battle-pick-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px}
.battle-pick-relation,.battle-pick-nature{width:max-content;padding:2px 7px;border:1px solid #ffffff20;border-radius:20px;font-size:9px;line-height:1.3;color:#d4c7c1}
.battle-pick-relation.aliado{color:#9de0b9;border-color:#4d9b7066;background:#4d9b7018}
.battle-pick-relation.inimigo{color:#ff9ca6;border-color:#c5485666;background:#c5485618}
.battle-pick-relation.neutro{color:#ecd08d;border-color:#a8864366;background:#a8864318}
.battle-pick-formula{padding:5px 7px;border-radius:6px;background:#1a1416;border:1px solid #ffffff12;color:#dfc58f;font-size:11px;white-space:nowrap}
.battle-picker-empty{grid-column:1/-1;margin:0;padding:18px;border:1px dashed #ffffff25;border-radius:9px;text-align:center;color:#c1b4b4;font-size:13px;line-height:1.5}
.battle-setup-actions{position:sticky;bottom:-16px;margin:14px -20px -16px;padding:12px 20px 16px;border-top:1px solid #ffffff17;background:#130f11;z-index:3}
.battle-setup-actions button{min-height:40px;padding:9px 14px;font-size:13px}
.battle-pick-player[hidden],.battle-pick-npc[hidden]{display:none!important}
.battle-templates-modal{width:min(900px,96vw);max-height:92vh;padding:18px;overflow:auto;border-color:#a7834b;background:linear-gradient(150deg,#1b1417,#100d0f)}
.battle-encounter-workspace{display:grid;gap:14px}
.battle-encounter-editor,.battle-encounter-saved{min-width:0;padding:14px;border:1px solid #ffffff18;border-radius:12px;background:linear-gradient(150deg,#171214,#100d0f)}
.battle-encounter-editor-head,.battle-encounter-saved-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}
.battle-encounter-editor-copy{display:grid;gap:4px;min-width:0}
.battle-encounter-eyebrow{font-size:10px;letter-spacing:.12em;font-weight:800;color:#d5ad68}
.battle-encounter-editor-copy h4{font:20px/1.25 Georgia,serif;color:#f0dfbc;margin:0}
.battle-encounter-editor-copy p{font-size:12px;line-height:1.45;color:#b9abad;margin:0}
.battle-encounter-editor-status{padding:5px 8px;border:1px solid #a7834b66;border-radius:20px;color:#e6c783;background:#a7834b16;font-size:9px;font-weight:800;letter-spacing:.06em}
.battle-encounter-name-field{display:grid;gap:6px;margin-bottom:14px}
.battle-encounter-name-field>span{font-size:12px;font-weight:750;color:#e5d5c2}
.battle-encounter-name-field input{min-height:43px;padding:10px 12px;background:#21191c;border:1px solid #ffffff22;border-radius:8px;color:#f4ece9;font:14px system-ui}
.battle-encounter-choose-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}
.battle-encounter-choose-copy{display:grid;gap:3px}
.battle-encounter-choose-copy strong{font-size:14px;color:#f0e6dc}
.battle-encounter-choose-copy small{font-size:11px;line-height:1.4;color:#b7a9aa}
.battle-encounter-selected-count,.battle-encounter-total-count{padding:6px 10px;border:1px solid #a7834b77;border-radius:20px;background:#32251d;color:#f1d69d;font-size:12px;font-weight:750;white-space:nowrap}
.battle-encounter-filters{display:grid;grid-template-columns:minmax(180px,1fr) minmax(150px,.55fr);gap:8px;align-items:center;margin-bottom:10px}
.battle-encounter-filters>input,.battle-encounter-filters>select,.battle-encounter-saved>input{width:100%;min-width:0;min-height:39px;padding:8px 10px;font-size:13px}
.battle-encounter-bulk{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px}
.battle-encounter-npc-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:8px;max-height:310px;overflow:auto;padding:2px 4px 3px 0}
.battle-encounter-npc{display:grid;grid-template-columns:18px 42px minmax(0,1fr) auto;align-items:center;gap:8px;min-width:0;min-height:68px;padding:9px 10px;border:1px solid #ffffff17;border-radius:9px;background:#0d090b;cursor:pointer}
.battle-encounter-npc.is-selected{border-color:#b58c4d;background:linear-gradient(100deg,#30231d,#171214);box-shadow:inset 3px 0 #d4ac63}
.battle-encounter-npc input{width:17px;height:17px;margin:0;accent-color:#c94a59}
.battle-encounter-avatar{display:grid;place-items:center;width:42px;height:42px;border:1px solid #a7834b66;border-radius:9px;overflow:hidden;background:#2a1a20;color:#e8ca8a;font-size:20px}
.battle-encounter-avatar img{width:100%;height:100%;object-fit:cover}
.battle-encounter-npc-copy{display:grid;gap:3px;min-width:0}
.battle-encounter-npc-copy strong{font-size:13px;line-height:1.3;color:#f0e5dc;overflow-wrap:anywhere}
.battle-encounter-npc-copy small{font-size:10px;line-height:1.4;color:#afa2a3}
.battle-encounter-relation{padding:3px 7px;border:1px solid #ffffff20;border-radius:20px;font-size:9px;white-space:nowrap;color:#d5c7c3}
.battle-encounter-relation.aliado{color:#9de0b9;border-color:#4d9b7066;background:#4d9b7018}
.battle-encounter-relation.inimigo{color:#ff9ca6;border-color:#c5485666;background:#c5485618}
.battle-encounter-relation.neutro{color:#ecd08d;border-color:#a8864366;background:#a8864318}
.battle-encounter-editor-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:13px;padding-top:12px;border-top:1px solid #ffffff14}
.battle-encounter-editor-actions button{min-height:39px;padding:8px 13px;font-size:13px}
.battle-encounter-saved{display:grid;gap:10px}
.battle-template-list{display:grid;gap:9px;max-height:340px;overflow:auto;padding:2px 4px 2px 0}
.battle-template-item{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;min-width:0;padding:12px 13px;border:1px solid #ffffff17;border-radius:10px;background:#0d090b}
.battle-template-copy{display:grid;gap:5px;min-width:0}
.battle-template-title-line{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.battle-template-copy strong{font-size:15px;line-height:1.3;color:#f2e8df}
.battle-template-count{padding:3px 7px;border:1px solid #a7834b55;border-radius:20px;color:#e8c77e;background:#a7834b12;font-size:10px}
.battle-template-copy small{font-size:11px;line-height:1.45;color:#b8aaab;overflow-wrap:anywhere}
.battle-template-copy .battle-template-availability{color:#d8bd83}
.battle-template-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:6px}
.battle-template-actions button{min-height:34px;padding:7px 9px;font-size:11px}
.battle-template-actions button:last-child{color:#eaa1a8}
.npc-combat-card .npc-card-head{display:grid;grid-template-columns:46px minmax(0,1fr) auto;grid-template-areas:"avatar identity ca" "badges badges badges";align-items:center;gap:9px 10px;min-width:0}
.npc-combat-card .npc-avatar{grid-area:avatar;width:46px;height:46px;flex-basis:46px}
.npc-combat-card .npc-card-head-main{grid-area:identity;min-width:0;max-width:none;flex:initial}
.npc-combat-card .npc-card-name-line{display:flex;align-items:center;gap:7px;min-width:0;margin:0 0 4px}
.npc-combat-card .npc-card-name{min-width:0;flex:1;font-size:20px;line-height:1.2;overflow-wrap:anywhere;word-break:normal}
.npc-combat-card .npc-card-name-line .battle-row-identity{width:27px;height:27px;flex:0 0 27px}
.npc-combat-card .npc-card-badges{grid-area:badges;display:flex;flex-wrap:wrap;justify-items:start;justify-content:flex-start;gap:6px;min-width:0}
.npc-combat-card .npc-ca{grid-area:ca;align-self:start}
@media(max-width:650px){.battle-setup-modal,.battle-templates-modal{width:96vw;padding:14px 13px 13px}.battle-setup-modal>h3,.battle-templates-modal>h3{font-size:22px}.battle-pick-section,.battle-encounter-editor,.battle-encounter-saved{padding:11px}.battle-pick-toolbar,.battle-npc-pick-toolbar{grid-template-columns:1fr}.battle-pick-bulk{justify-content:flex-start}.battle-npc-list,.battle-encounter-npc-list{grid-template-columns:1fr}.battle-pick-npc,.battle-encounter-npc{grid-template-columns:19px 38px minmax(0,1fr);gap:8px;padding:10px}.battle-pick-avatar,.battle-encounter-avatar{width:38px;height:38px}.battle-pick-formula,.battle-encounter-relation{grid-column:3;justify-self:start}.battle-pick-player{grid-template-columns:19px minmax(0,1fr) 116px;gap:8px;padding:10px}.battle-setup-actions{margin:12px -13px -13px;padding:11px 13px 13px}.battle-encounter-filters{grid-template-columns:1fr}.battle-encounter-bulk{grid-column:1}.battle-template-item{grid-template-columns:1fr}.battle-template-actions{justify-content:flex-start}.battle-encounter-editor-actions{flex-direction:column}.battle-encounter-editor-actions button{width:100%}}
@media(max-width:390px){.battle-pick-player{grid-template-columns:19px minmax(0,1fr)}.battle-pick-total{grid-column:2;max-width:180px}.battle-pick-section-title h4{font-size:17px}.battle-encounter-editor-head,.battle-encounter-choose-head{align-items:flex-start;flex-direction:column}.battle-template-actions button{flex:1}.npc-combat-card .npc-card-head{grid-template-columns:40px minmax(0,1fr) auto;gap:8px}.npc-combat-card .npc-avatar{width:40px;height:40px;flex-basis:40px}.npc-combat-card .npc-card-name{font-size:18px}}


/* Segunda camada de preparação: filtrar, conferir e ordenar composições com agilidade. */
.battle-encounter-filters{grid-template-columns:minmax(180px,1.3fr) repeat(3,minmax(125px,.75fr));}
.battle-encounter-bulk{grid-column:1/-1;justify-content:flex-start;padding-top:2px}
.battle-encounter-selected-roster{display:grid;gap:7px;margin:0 0 10px;padding:10px 11px;border:1px solid #a7834b44;border-radius:9px;background:#21191a}
.battle-encounter-selected-roster[hidden]{display:none!important}
.battle-encounter-selected-roster>strong{font-size:11px;line-height:1.3;letter-spacing:.06em;text-transform:uppercase;color:#d8bd83}
.battle-encounter-selected-list{display:flex;flex-wrap:wrap;gap:6px}
.battle-encounter-selected-chip{min-height:27px;padding:5px 9px;border-radius:20px;border:1px solid #a7834b66;background:#30231d;color:#f0dfbc;font-size:11px;line-height:1.25}
.battle-encounter-selected-chip:hover{background:#492b30;border-color:#bd6570}
.battle-encounter-missing{font-size:11px;line-height:1.4;color:#e7a4a9}
.battle-encounter-saved-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(155px,.45fr);gap:8px}
.battle-encounter-saved-controls input,.battle-encounter-saved-controls select{width:100%;min-width:0;min-height:39px;padding:8px 10px;font-size:13px}
.battle-template-roster{min-width:0;margin:1px 0}
.battle-template-roster>summary{width:max-content;max-width:100%;cursor:pointer;color:#e2c58c;font-size:11px;line-height:1.4}
.battle-template-roster>summary:hover{color:#f2dfb6}
.battle-template-roster-list{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}
.battle-template-roster-member{padding:3px 7px;border:1px solid #ffffff1b;border-radius:6px;background:#191316;color:#d8ccca;font-size:10px;line-height:1.3}
.battle-template-roster-member.missing{border-color:#a3485366;color:#e59aa2;text-decoration:line-through}
.battle-template-availability{font-size:11px!important}
.battle-template-actions button{min-height:36px}
@media(max-width:760px){.battle-encounter-filters{grid-template-columns:1fr 1fr}.battle-encounter-filters>input{grid-column:1/-1}.battle-encounter-bulk{grid-column:1/-1}}
@media(max-width:560px){.battle-encounter-filters,.battle-encounter-saved-controls{grid-template-columns:1fr}.battle-encounter-filters>input{grid-column:1}.battle-encounter-bulk{gap:5px}.battle-encounter-selected-roster{padding:9px}.battle-encounter-editor-actions{gap:7px}}

/* Acabamento visual do gerenciador de NPCs: hierarquia, leitura e interação. */
.npc-manager{width:min(1220px,97vw);border-color:#8e633d;box-shadow:0 24px 80px #000a}
.npc-manager-head{padding:17px 22px;background:linear-gradient(110deg,#30191f 0%,#1a1215 68%,#151012 100%)}
.npc-manager-head h2{font-size:24px;line-height:1.2;letter-spacing:.01em}
.npc-manager-head p{max-width:68ch;line-height:1.5}
.npc-manager-layout{grid-template-columns:270px minmax(0,1fr)}
.npc-manager-side{padding:17px;background:linear-gradient(180deg,#120d0f,#0e0b0c)}
.npc-side-heading{margin-bottom:14px}
.npc-side-heading h4{font-size:14px;letter-spacing:.02em}
.npc-manager-state-tools{gap:10px;margin-bottom:14px}
.npc-manager-search{min-height:42px;padding:10px 12px;font-size:13px}
.npc-manager-state-filters{gap:7px}
.npc-manager-state-filter{min-height:38px;padding:8px 10px;font-size:12px;font-weight:650;transition:background .16s,border-color .16s,transform .16s}
.npc-manager-state-filter:active{transform:translateY(1px)}
.npc-manager-visible-count{font-size:12px;padding:1px 2px}
.npc-manager-list{gap:9px}
.npc-list-item{padding:12px;border-radius:10px;background:linear-gradient(145deg,#24191c,#191214);transition:border-color .16s,background .16s,box-shadow .16s}
.npc-list-item:hover{border-color:#a7834b77;background:linear-gradient(145deg,#2b1d20,#1b1416)}
.npc-list-item.active{border-color:#d0a15e;background:linear-gradient(120deg,#38251f,#211719);box-shadow:inset 3px 0 #d5a65d,0 5px 16px #0003}
.npc-list-item strong{font-size:14px;line-height:1.35;color:#f4e8e1}
.npc-list-item small{font-size:12px;line-height:1.45;margin:4px 0 9px;color:#c0b2b2}
.npc-list-state{font-size:10px;padding:4px 8px;margin-top:6px}
.npc-list-actions{gap:7px}
.npc-list-actions>button{min-height:35px;padding:7px 9px;font-size:11px;font-weight:650;border-radius:7px}
.npc-list-actions>button:first-child{background:#382329;border-color:#75434b;color:#f3dfe0}
.npc-list-actions>button:disabled{opacity:.36}
.npc-list-actions>.npc-order-tools{gap:6px}
.npc-list-actions>.npc-order-tools button{min-height:32px;border-color:#ffffff24;background:#171113;font-size:14px}
.npc-editor{padding:20px 24px 24px}
.npc-editor-heading{margin-bottom:18px;padding-bottom:13px;border-bottom:1px solid #ffffff16}
.npc-editor-heading h3{font-size:24px;line-height:1.2}
.npc-local-chip{font-size:11px;font-weight:700;white-space:nowrap}
.npc-form{gap:13px}
.npc-form-section{padding:14px;border-color:#ffffff1c;border-radius:11px;background:linear-gradient(145deg,#171214,#120e10)}
.npc-form-section h4{font-size:13px;line-height:1.35;letter-spacing:.055em;margin-bottom:12px}
.npc-fields{gap:12px}
.npc-fields label{font-size:13px;line-height:1.4;color:#d6c9c7}
.npc-fields input,.npc-fields select,.npc-fields textarea{min-height:41px;padding:9px 11px;font-size:14px;border-radius:8px;background:#21191c}
.npc-fields textarea{min-height:88px;line-height:1.5}
.npc-help{font-size:12px;line-height:1.5;color:#b9abad}
.npc-skill-editor-list{gap:9px}
.npc-skill-editor-item{padding:11px 12px;border-radius:9px;background:#1b1416}
.npc-skill-editor-item strong{font-size:13px;line-height:1.35}
.npc-skill-editor-item small{font-size:11px;line-height:1.4}
.npc-skill-editor-item button{min-height:32px;padding:6px 10px;font-size:11px}
.npc-form-actions{gap:9px;padding:13px 0 3px;border-top:1px solid #ffffff16}
.npc-form-actions button{min-height:39px;padding:8px 14px;font-size:13px;font-weight:650;border-radius:8px}
.npc-form-actions button:not(.forte){background:#21191c}
.npc-manager :is(button,input,select,textarea):focus-visible{outline:2px solid #e4bd70;outline-offset:2px}
@media(max-width:900px){
 .npc-manager-layout{grid-template-columns:245px minmax(0,1fr)}
 .npc-editor{padding:17px}
 .npc-fields{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:620px){
 .npc-manager{width:100vw;max-width:100vw;max-height:96vh;border-radius:13px 13px 0 0}
 .npc-manager-head{padding:14px 15px}
 .npc-manager-head h2{font-size:21px}
 .npc-manager-layout{grid-template-columns:minmax(0,1fr)}
 .npc-manager-side{max-height:275px;padding:13px 14px;border-bottom:1px solid #ffffff20;background:#100c0e}
 .npc-manager-list{grid-template-columns:1fr;gap:8px}
 .npc-list-item{padding:11px}
 .npc-list-actions{grid-template-columns:repeat(2,minmax(0,1fr))}
 .npc-list-actions>button:first-child{grid-column:1/-1}
 .npc-editor{padding:14px 13px 18px}
 .npc-editor-heading{margin-bottom:13px;padding-bottom:11px}
 .npc-editor-heading h3{font-size:21px}
 .npc-form-section{padding:12px}
 .npc-fields{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .npc-resource-fields{grid-template-columns:repeat(2,minmax(0,1fr))}
 .npc-attribute-fields{grid-template-columns:repeat(3,minmax(0,1fr))}
 .npc-form-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
 .npc-form-actions button{width:100%;min-width:0}
}
@media(max-width:390px){
 .npc-manager-head{padding:12px}
 .npc-manager-side{padding:11px}
 .npc-editor{padding:12px 10px 16px}
 .npc-fields{grid-template-columns:1fr}
 .npc-fields .wide{grid-column:auto}
 .npc-resource-fields{grid-template-columns:repeat(2,minmax(0,1fr))}
 .npc-attribute-fields{grid-template-columns:repeat(3,minmax(0,1fr))}
 .npc-form-actions{grid-template-columns:1fr 1fr}
}
`;

var npcCombatCardPolish=document.createElement("style");
npcCombatCardPolish.id="npc-combat-card-polish";
npcCombatCardPolish.textContent="\n/* Cards de NPC: leitura rápida, recursos e ficha expandível. */\n.npc-combat-card{\n  padding:16px;gap:13px;border-color:#ffffff26;\n  border-left:3px solid var(--npc-accent,#a7834b);\n  background:linear-gradient(155deg,#1d2932 0%,#141d24 72%);\n  box-shadow:0 10px 28px #0004;\n}\n.npc-combat-card .npc-card-head{\n  grid-template-columns:54px minmax(0,1fr) auto;\n  grid-template-areas:\"avatar identity ca\" \"badges badges badges\";\n  gap:10px 12px;padding-bottom:12px;border-bottom:1px solid #ffffff18;\n}\n.npc-combat-card .npc-avatar{\n  width:54px;height:54px;flex-basis:54px;border-radius:13px;\n  border-color:#c49a5b88;font-size:25px;\n}\n.npc-combat-card .npc-card-name{font-size:21px;line-height:1.22;margin:0 0 5px;color:#f7ede5}\n.npc-combat-card .npc-meta{font-size:12px;line-height:1.4;color:#c0b2b2;overflow-wrap:anywhere}\n.npc-combat-card .npc-card-badges{gap:7px}\n.npc-combat-card .npc-relation,.npc-combat-card .npc-nature-pill{\n  min-height:25px;padding:4px 9px;font-size:10px;font-weight:750;\n}\n.npc-combat-card .npc-ca{\n  min-width:54px;padding:7px 9px;background:#0d090bcc;\n  border-color:#c49a5b99;font-size:11px;letter-spacing:.04em;\n}\n.npc-combat-card .npc-ca b{font-size:20px;line-height:1.2;margin-top:2px}\n.npc-card-section{display:grid;gap:8px;min-width:0}\n.npc-card-section-title{\n  display:flex;align-items:center;gap:8px;color:#d9bb7b;\n  font-size:11px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;\n}\n.npc-card-section-title:after{content:\"\";height:1px;flex:1;background:#ffffff17}\n.npc-vitals,.battle-resource-stack{display:grid;gap:9px}\n.npc-vital,.battle-resource{\n  padding:11px;border:1px solid #ffffff1c;border-radius:10px;\n  background:linear-gradient(145deg,#100c0eaa,#09070888);gap:8px;\n}\n.npc-vital-head,.battle-resource-head{font-size:13px;line-height:1.35}\n.npc-vital-head strong,.battle-resource-head strong{font-size:13px;font-weight:800}\n.npc-vital-head>span,.battle-resource-total{\n  font-size:13px;font-weight:750;font-variant-numeric:tabular-nums;color:#f4e9df;\n}\n.npc-vital-bar,.battle-resource-track{height:10px;border-radius:20px;background:#ffffff18}\n.npc-vital-controls{display:grid;grid-template-columns:minmax(0,1fr) 34px 34px;gap:7px}\n.npc-vital-controls input{\n  width:100%;min-height:35px;margin:0;padding:6px 9px;border-radius:7px;\n  background:#21191c;border:1px solid #ffffff26;color:#fff;\n  font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;\n}\n.npc-vital-controls button{\n  width:34px;min-width:34px;height:35px;padding:0;border-radius:7px;\n  font-size:17px;font-weight:800;display:grid;place-items:center;\n}\n.npc-vital-controls button:first-of-type{background:#382126;border-color:#a83c48}\n.npc-vital-controls button:last-of-type{background:#203329;border-color:#558968}\n.battle-resource-fields{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n.battle-resource-fields label{font-size:11px;line-height:1.35;color:#d2c3c0}\n.battle-resource-fields input{min-height:36px;padding:7px 9px;font-size:13px;font-weight:650}\n.battle-resource-fields button{min-height:36px;border-radius:7px;font-size:12px;font-weight:750}\n.npc-attributes{grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}\n.npc-attribute-cell{\n  min-width:0;min-height:72px;display:grid;align-content:center;justify-items:center;\n  gap:3px;padding:8px 5px!important;border:1px solid #ffffff18;\n  border-radius:9px;background:linear-gradient(145deg,#21191c,#110d0f)!important;text-align:center;\n}\n.npc-attribute-label{color:#c8b9b8;font-size:11px;font-weight:800;letter-spacing:.07em;line-height:1.2}\n.npc-attribute-cell b{color:#fff2e7;font-size:21px;line-height:1.1;margin:0;font-variant-numeric:tabular-nums}\n.npc-attribute-cell .npc-attribute-bonus{color:#e2c17b;font-size:12px;font-weight:750;line-height:1.2}\n.npc-skills-view{\n  padding:0;overflow:hidden;border:1px solid #ffffff1e;border-radius:10px;background:#100c0e88;\n}\n.npc-skills-view>.npc-skills-summary{\n  display:flex;align-items:center;justify-content:space-between;gap:10px;\n  min-height:43px;padding:10px 12px;color:#f0d79f;font-size:13px;font-weight:800;\n  list-style:none;cursor:pointer;\n}\n.npc-skills-view>.npc-skills-summary::-webkit-details-marker{display:none}\n.npc-skills-count{\n  display:grid;place-items:center;min-width:25px;height:25px;padding:0 7px;\n  border:1px solid #aa875455;border-radius:20px;background:#a7834b1c;\n  color:#f0d79f;font-size:12px;\n}\n.npc-skills-view[open]>.npc-skills-summary{border-bottom:1px solid #ffffff17;background:#211719}\n.npc-skills-view>.npc-skill-view-item{\n  margin:8px;padding:0;overflow:hidden;border:1px solid #ffffff18;border-radius:8px;background:#1a1316;\n}\n.npc-skill-view-head{\n  display:flex;align-items:center;justify-content:space-between;gap:10px;\n  min-height:39px;padding:9px 10px;cursor:pointer;list-style:none;\n}\n.npc-skill-view-head::-webkit-details-marker{display:none}\n.npc-skill-view-head strong{font-size:13px;line-height:1.35;color:#f2e7df}\n.npc-skill-view-head .npc-meta{flex:0 0 auto;font-size:11px;color:#d8bd83}\n.npc-skill-view-item[open]>.npc-skill-view-head{border-bottom:1px solid #ffffff14;background:#25191d}\n.npc-skill-view-item .npc-skill-tags{padding:0 10px 9px;margin:0}\n.npc-skill-view-item .tag{\n  margin:0;padding:4px 8px;border:1px solid #a7834b55;border-radius:7px;\n  background:#a7834b14;color:#e7d2a4;font-size:11px;line-height:1.35;\n}\n.npc-skill-description{\n  margin:0!important;padding:9px 10px 11px;color:#d8cdca!important;\n  font-size:13px!important;line-height:1.55!important;overflow-wrap:anywhere;\n  border-top:1px solid #ffffff12;\n}\n.npc-skills-view>.npc-help{padding:0 12px 12px;margin:0}\n.npc-card-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n.npc-card-actions button{min-height:38px;padding:8px 10px;font-size:12px;font-weight:700;border-radius:8px}\n.npc-card-actions button:nth-child(3):last-child{grid-column:1/-1}\n.npc-card-actions button:last-child:not(:first-child){border-color:#ffffff24}\n@media(max-width:620px){\n .npc-combat-card{padding:14px;gap:12px}\n .npc-combat-card .npc-card-head{grid-template-columns:50px minmax(0,1fr) auto;gap:9px 10px}\n .npc-combat-card .npc-avatar{width:50px;height:50px;flex-basis:50px}\n .npc-combat-card .npc-card-name{font-size:20px}\n .npc-attribute-cell{min-height:68px}\n}\n@media(max-width:390px){\n .npc-combat-card{padding:12px}\n .npc-combat-card .npc-card-head{grid-template-columns:44px minmax(0,1fr) auto;gap:8px}\n .npc-combat-card .npc-avatar{width:44px;height:44px;flex-basis:44px}\n .npc-combat-card .npc-card-name{font-size:18px}\n .npc-vital,.battle-resource{padding:9px}\n .npc-attribute-cell{min-height:64px;padding:7px 3px!important}\n .npc-attribute-cell b{font-size:19px}\n .npc-card-actions button{font-size:11px}\n}\n";
document.head.append(npcCombatCardPolish);

var initiativePanelPolish=document.createElement("style");
initiativePanelPolish.id="initiative-panel-polish";
initiativePanelPolish.textContent="\n/* Painel de iniciativa: foco no turno, leitura sequencial e controles claros. */\n.battle-panel{padding:18px;border-color:#a7834b66;background:linear-gradient(155deg,#21171a,#100c0e 82%)}\n.battle-head{padding-bottom:13px;border-bottom:1px solid #ffffff18}\n.battle-head .rotulo{color:#d6b66f;font-size:10px;letter-spacing:.13em}\n.battle-head h2{font-size:24px;line-height:1.2}\n.battle-head #battle-status{margin:6px 0 0;font-size:12px;line-height:1.4}\n.battle-round{font-size:31px;vertical-align:-2px}\n.battle-tools{gap:8px}\n.battle-tools button{min-height:38px;padding:8px 12px;font-size:12px;font-weight:700;border-radius:8px}\n.battle-tools button:nth-child(2){color:#f1c3c6;background:#321b20;border-color:#8e3947}\n.battle-current-bar{\n position:sticky;top:76px;z-index:12;\n display:grid;grid-template-columns:minmax(0,1.15fr) minmax(180px,.7fr) auto;\n align-items:stretch;gap:17px;min-height:112px;\n margin-top:13px;padding:17px 19px;\n border:1px solid #b9545e88;border-left:4px solid #d6a65d;border-radius:12px;\n background:linear-gradient(105deg,#382027 0%,#24171b 60%,#191215 100%);\n box-shadow:0 10px 25px #0007,0 0 20px #8c26331a;backdrop-filter:blur(12px);\n}\n.battle-current-info{display:grid;align-content:center;justify-items:start;gap:4px;min-width:0;padding-left:3px}\n.battle-current-label{color:#e8c982;font-size:10px;font-weight:850;letter-spacing:.13em;line-height:1.2}\n.battle-current-kind{\n display:inline-flex;align-items:center;min-height:21px;padding:3px 8px;\n border:1px solid #ffffff22;border-radius:20px;background:#100c0e88;\n color:#d8cdca;font-size:9px;font-weight:850;letter-spacing:.1em;\n}\n.battle-current-kind.player{color:#f3d99c;border-color:#b58c4d88;background:#a7834b1e}\n.battle-current-kind.npc{color:#ffb0b7;border-color:#c6536388;background:#a52d401f}\n.battle-current-name{display:block;max-width:100%;color:#fff0e6;font:clamp(23px,2vw,29px)/1.15 Georgia,serif;letter-spacing:.01em;overflow-wrap:anywhere}\n.battle-current-info .battle-detail{color:#cdb9b6;font-size:12px;line-height:1.35;margin-top:1px}\n.battle-next-info{display:grid;align-content:center;justify-items:start;gap:5px;min-width:0;padding:4px 0 4px 17px;border-left:1px solid #ffffff24}\n.battle-next-label{color:#c4a96f;font-size:10px;font-weight:850;letter-spacing:.13em;line-height:1.2}\n.battle-next-name{color:#f0d99f;font:19px/1.2 Georgia,serif;overflow-wrap:anywhere}\n.battle-next-detail{color:#bcaeae;font-size:11px;line-height:1.35}\n.battle-current-bar .battle-actions{align-content:center;align-items:stretch;justify-content:flex-end;flex-wrap:nowrap;gap:7px;min-width:0}\n.battle-current-bar .battle-actions button{min-height:40px;padding:8px 11px;font-size:12px;font-weight:750;border-radius:8px;white-space:nowrap}\n.battle-current-bar .battle-actions button:first-child{background:#20171a;border-color:#ffffff2b;color:#e0d3ce}\n.battle-current-bar .battle-actions button:last-child{background:linear-gradient(135deg,#8b2938,#68202c);border-color:#d45c68;color:#fff1e9;box-shadow:0 4px 13px #9a2d3b44}\n.battle-list{display:grid;gap:8px;margin-top:13px}\n.battle-row{\n display:grid;grid-template-columns:31px minmax(0,1fr) minmax(54px,auto) auto;\n grid-template-rows:auto auto;\n grid-template-areas:\"order name total controls\" \"order effects effects controls\";\n align-items:center;column-gap:10px;row-gap:6px;min-width:0;min-height:70px;\n padding:10px 12px;border:1px solid #ffffff1b;border-left:3px solid #77666a;\n border-radius:10px;background:linear-gradient(100deg,#171113,#0e0b0c);\n transition:border-color .16s,background .16s,box-shadow .16s;\n}\n.battle-row[aria-current=\"step\"]{position:relative}\n.battle-row.current{border-color:#c49a5b;border-left:4px solid #e0bd72;background:linear-gradient(100deg,#3a2528,#1c1417 78%);box-shadow:inset 3px 0 #e0bd72,0 5px 16px #0004,0 0 18px #d5a65d1b}\n.battle-row>.battle-order{grid-area:order}\n.battle-row>.battle-name-cell{grid-area:name;display:flex;align-items:center;gap:9px;min-width:0}\n.battle-row>.battle-row-effects{grid-area:effects;display:flex;align-items:center;justify-content:flex-start;gap:5px;flex-wrap:wrap;min-width:0;max-width:100%}\n.battle-row>.battle-total{grid-area:total}\n.battle-row>.battle-row-controls{grid-area:controls;display:flex;align-items:center;justify-content:flex-end;gap:5px}\n.battle-order{display:grid;place-items:center;align-self:stretch;min-width:28px;padding:0 3px;border:1px solid #ffffff18;border-radius:7px;background:#09070866;color:#c5a568;font:17px Georgia,serif;font-variant-numeric:tabular-nums}\n.battle-row.current .battle-order{color:#ffe2a1;border-color:#c49a5b88;background:#6a4a272e}\n.battle-row-identity{width:30px;height:30px;flex:0 0 30px;border-radius:8px}\n.battle-name-copy{display:grid;gap:3px;min-width:0;flex:1}\n.battle-name{color:#f0e7e1;font-size:14px;font-weight:800;line-height:1.3;overflow-wrap:anywhere}\n.battle-row.current .battle-name{color:#fff1d6}\n.battle-detail{margin-top:0;color:#b8a9aa;font-size:11px;line-height:1.35}\n.battle-total{min-width:48px;padding:6px 9px;border:1px solid #a7834b55;border-radius:8px;background:#a7834b16;color:#f2d99f;font:750 20px/1 Georgia,serif;text-align:center;font-variant-numeric:tabular-nums}\n.battle-row.current .battle-total{border-color:#d3ac6a;background:#8c63352b;color:#ffe5ae}\n.battle-row-controls button{width:31px;min-width:31px;height:31px;border-radius:7px;font-size:14px;font-weight:800;background:#21191c;border-color:#ffffff26;color:#e5c985;transition:background .15s,border-color .15s,transform .15s}\n.battle-row-controls button:last-child{color:#f1a2a9;background:#321b20;border-color:#8c3a48;font-size:18px}\n.battle-row-controls button:not(:disabled):hover{transform:translateY(-1px);border-color:#d5aa65;background:#39262a}\n.battle-row-controls button:last-child:not(:disabled):hover{background:#59232d;border-color:#d45b68}\n.battle-row-controls button:disabled{opacity:.25;cursor:not-allowed}\n.battle-row-effects:empty{display:none}\n.battle-effect-tag{max-width:100%;min-height:26px;padding:4px 8px;overflow-wrap:anywhere;white-space:normal;font-size:10px;line-height:1.25}\n.battle-effect-button{min-height:27px;padding:5px 9px;font-size:10px;font-weight:750;border-radius:7px}\n.battle-row button:focus-visible,.battle-current-bar button:focus-visible{outline:2px solid #f0cd83;outline-offset:2px}\n@media(max-width:1120px){\n .battle-current-bar{grid-template-columns:minmax(0,1fr) minmax(160px,.7fr)}\n .battle-current-bar .battle-actions{grid-column:1/-1;justify-content:flex-end}\n .battle-current-bar .battle-actions button{flex:1;max-width:220px}\n}\n@media(max-width:760px){\n .battle-panel{padding:13px}\n .battle-head{align-items:flex-start}\n .battle-head h2{font-size:22px}\n .battle-current-bar{top:6px;grid-template-columns:minmax(0,1fr);gap:10px;padding:14px}\n .battle-current-info{gap:4px}\n .battle-current-name{font-size:25px}\n .battle-next-info{grid-column:1;border-left:0;border-top:1px solid #ffffff20;padding:9px 0 0;gap:4px}\n .battle-next-name{font-size:17px}\n .battle-current-bar .battle-actions{grid-column:1;justify-content:stretch}\n .battle-current-bar .battle-actions button{max-width:none;flex:1;min-height:42px}\n .battle-row{grid-template-columns:25px minmax(0,1fr) auto;grid-template-rows:auto auto auto;grid-template-areas:\"order name total\" \"order effects effects\" \"order controls controls\";gap:6px 8px;padding:9px;min-height:0}\n .battle-row>.battle-name-cell{gap:7px}\n .battle-row>.battle-row-controls{justify-content:flex-end}\n .battle-order{min-width:24px;font-size:15px}\n .battle-row-identity{width:27px;height:27px;flex-basis:27px}\n .battle-name{font-size:13px}\n .battle-total{min-width:43px;padding:6px 7px;font-size:18px}\n .battle-row-controls button{width:33px;min-width:33px;height:32px}\n .battle-row-effects{gap:5px}\n}\n@media(max-width:390px){\n .battle-panel{padding:10px}\n .battle-current-bar{padding:12px}\n .battle-current-name{font-size:23px}\n .battle-current-bar .battle-actions button{padding:8px 7px;font-size:11px}\n .battle-row{gap:5px 6px;padding:8px}\n .battle-row-identity{width:24px;height:24px;flex-basis:24px}\n .battle-name{font-size:12px}\n .battle-detail{font-size:10px}\n .battle-effect-tag{font-size:9px;padding:4px 6px}\n .battle-effect-button{font-size:9px}\n}\n";
document.head.append(initiativePanelPolish);
css.textContent+=String.raw`
/* Polimento da Reserva da sessão e dos controles de seleção. */
.npc-reserve-search{display:grid;grid-template-columns:minmax(220px,1.45fr) repeat(3,minmax(150px,1fr));gap:9px;padding:12px 13px;border-bottom:1px solid #ffffff16;background:#100c0e}
.npc-reserve-search input,.npc-reserve-search select{min-height:41px;padding:9px 11px;border-radius:8px;font-size:12px}
.npc-reserve-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:11px;padding:13px;align-items:stretch}
.npc-reserve-item{display:grid;grid-template-columns:54px minmax(0,1fr);grid-template-areas:"avatar info" "actions actions";align-items:center;gap:10px;min-width:0;min-height:0;width:100%;padding:13px;border:1px solid #ffffff1d;border-left:3px solid #8c704e;border-radius:11px;background:linear-gradient(145deg,#20171a,#120e10);box-shadow:0 5px 16px #0003}
.npc-reserve-item:hover{border-color:#a7834b99;background:linear-gradient(145deg,#281b1e,#171113)}
.npc-reserve-avatar{grid-area:avatar;width:54px;height:54px;display:grid;place-items:center;overflow:hidden;border-radius:11px;border:1px solid #b58c4d88;background:linear-gradient(145deg,#382127,#171012);color:#e1c17c;font-size:23px}
.npc-reserve-avatar img{width:100%;height:100%;display:block;object-fit:cover}
.npc-reserve-info{grid-area:info;display:grid;gap:6px;min-width:0;align-content:center}
.npc-reserve-info>strong{color:#f4e8e1;font:18px/1.25 Georgia,serif;white-space:normal;overflow-wrap:anywhere;word-break:normal}
.npc-reserve-tags{display:flex;flex-wrap:wrap;gap:6px}
.npc-reserve-tag{display:inline-flex;align-items:center;min-height:23px;padding:3px 8px;border:1px solid #ffffff20;border-radius:20px;background:#ffffff08;color:#d7c9c5;font-size:10px;font-weight:750}
.npc-reserve-tag.relation-aliado{color:#9ad8b0;border-color:#4d9b7077;background:#4d9b7020}
.npc-reserve-tag.relation-inimigo{color:#ffabb1;border-color:#b63d4680;background:#b63d4620}
.npc-reserve-tag.relation-neutro{color:#e7cd8d;border-color:#a8864380;background:#a8864320}
.npc-reserve-detail,.npc-reserve-location{display:block;color:#c1b3b1;font-size:12px;line-height:1.4;white-space:normal;overflow-wrap:anywhere}
.npc-reserve-location{color:#a99b9d}
.npc-reserve-actions{grid-area:actions;display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0;padding-top:9px;border-top:1px solid #ffffff12}
.npc-reserve-actions .npc-order-tools{display:flex;gap:6px;margin:0}
.npc-reserve-actions .npc-order-tools button{width:34px;min-width:34px;height:33px;padding:0;border-radius:8px;background:#20181b;border:1px solid #ffffff20;color:#cfb77f;font-size:15px}
.npc-reserve-actions .npc-order-tools button:hover{background:#39262a;border-color:#b58c4d}
.npc-reserve-actions .npc-scene-action{min-height:36px;padding:7px 13px;border:1px solid #558968;border-radius:8px;background:#203329;color:#b7e3c3;font-size:12px;font-weight:750}
.npc-reserve-actions .npc-scene-action:hover{background:#294533;border-color:#7db48e}
.battle-pick{grid-template-columns:42px minmax(0,1fr) 105px}
.battle-pick-player{grid-template-columns:42px minmax(0,1fr) minmax(135px,165px)}
.battle-pick-npc{grid-template-columns:42px 48px minmax(0,1fr) auto}
.battle-pick-check{display:grid;place-items:center;width:40px;height:40px;border-radius:9px;cursor:pointer;flex:0 0 40px}
.battle-pick-check:hover{background:#ffffff08}
.battle-pick-check input[type=checkbox]{appearance:none;-webkit-appearance:none;position:relative;display:grid;place-items:center;width:24px;height:24px;margin:0;border:1.5px solid #a7834b;border-radius:7px;background:linear-gradient(145deg,#171113,#0b090a);cursor:pointer;transition:background .15s,border-color .15s,box-shadow .15s}
.battle-pick-check input[type=checkbox]:after{content:"";width:6px;height:11px;margin-top:-3px;border:solid #24170e;border-width:0 2.5px 2.5px 0;transform:rotate(45deg) scale(0);transition:transform .12s}
.battle-pick-check input[type=checkbox]:checked{background:linear-gradient(145deg,#e5c27c,#b58c4d);border-color:#f0d89c;box-shadow:0 0 0 3px #d5a65d22}
.battle-pick-check input[type=checkbox]:checked:after{transform:rotate(45deg) scale(1)}
.battle-pick-check input[type=checkbox]:focus-visible{outline:3px solid #f1d18a;outline-offset:3px}
.battle-pick-player.is-selected,.battle-pick-npc.is-selected{border-color:#c49a5b;background:linear-gradient(110deg,#302126,#161113)}
@media(max-width:900px){.npc-reserve-search{grid-template-columns:repeat(2,minmax(0,1fr))}.npc-reserve-search input:first-child{grid-column:1/-1}.npc-reserve-list{grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}}
@media(max-width:650px){.npc-reserve-search{grid-template-columns:1fr}.npc-reserve-search input:first-child{grid-column:auto}.npc-reserve-list{grid-template-columns:1fr;padding:9px}.npc-reserve-item{grid-template-columns:48px minmax(0,1fr);padding:11px}.npc-reserve-avatar{width:48px;height:48px}.npc-reserve-info>strong{font-size:17px}.battle-pick-player{grid-template-columns:42px minmax(0,1fr) 116px}.battle-pick-npc{grid-template-columns:42px 42px minmax(0,1fr)}.battle-pick-formula{grid-column:3;justify-self:start}}
@media(max-width:390px){.npc-reserve-actions .npc-scene-action{padding:7px 9px;font-size:11px}.battle-pick-player{grid-template-columns:42px minmax(0,1fr)}.battle-pick-total{grid-column:2;max-width:180px}}
`;

/* Estado público de combate: consulta a iniciativa real e recupera NPCs dessincronizados. */
function miNpcParticipant(id){return participants().find(function(p){return p.tipo==="npc"&&p.id===id;})||null;}
function miNpcIsInBattle(id){return !!state.ativo&&!!miNpcParticipant(id);}
function miReconcileNpcStates(){
 var changed=false;
 if(state.ativo){
  participants().filter(function(p){return p.tipo==="npc";}).forEach(function(p){
   var npc=npcs.find(function(x){return x.id===p.id;});if(!npc)return;
   var saved=state.snapshot&&state.snapshot.estados&&state.snapshot.estados[p.id];
   if(!saved&&state.snapshot){
    state.snapshot.estados=state.snapshot.estados||{};
    state.snapshot.estados[p.id]={emCena:p.emCenaOriginal!==undefined?!!p.emCenaOriginal:!!npc.emCena,arquivado:p.arquivadoOriginal!==undefined?!!p.arquivadoOriginal:!!npc.arquivado};
    saved=state.snapshot.estados[p.id];
   }
   if(!npc.emCombate){npc.emCombate=true;changed=true;}
   if(npc.arquivado){npc.arquivado=false;changed=true;}
   if(saved&&saved.emCena!==undefined&&npc.emCena!==!!saved.emCena){npc.emCena=!!saved.emCena;changed=true;}
   else if(!saved&&p.emCenaOriginal!==undefined&&npc.emCena!==!!p.emCenaOriginal){npc.emCena=!!p.emCenaOriginal;changed=true;}
  });
 }
 npcs.forEach(function(npc){
  if(npc.emCombate&&!miNpcIsInBattle(npc.id)){
   var saved=state.snapshot&&state.snapshot.estados&&state.snapshot.estados[npc.id];
   npc.emCombate=false;
   if(saved){
    if(saved.arquivado!==undefined)npc.arquivado=!!saved.arquivado;
    if(saved.emCena!==undefined)npc.emCena=!npc.arquivado&&!!saved.emCena;
   }
   changed=true;
  }
 });
 if(changed){if(typeof salvarNpcs==="function")salvarNpcs();save();}
 return changed;
}
function miRemoveNpcParticipants(ids){
 var wanted=new Set((ids||[]).map(String)),before=ordered(),current=before[state.atual],currentKey=current&&current.tipo+":"+current.id;
 var removed=[],restored=0,snapshot=state.snapshot&&state.snapshot.estados||{};
 participants().forEach(function(p){
  if(p.tipo!=="npc"||!wanted.has(String(p.id)))return;
  var npc=npcs.find(function(x){return x.id===p.id;}),saved=snapshot[p.id];
  if(npc){
   npc.emCombate=false;
   npc.arquivado=!!(saved&&saved.arquivado!==undefined?saved.arquivado:p.arquivadoOriginal);
   npc.emCena=!npc.arquivado&&!!(saved&&saved.emCena!==undefined?saved.emCena:p.emCenaOriginal);
   restored++;
  }
  removed.push(p.id);
 });
 state.participantes=participants().filter(function(p){return !(p.tipo==="npc"&&wanted.has(String(p.id)));});
 /* Recupera também flags antigas que ficaram sem participante correspondente. */
 var recoveredOrphans=0;
 wanted.forEach(function(id){
  var npc=npcs.find(function(x){return String(x.id)===id;});
  if(npc&&npc.emCombate&&!miNpcIsInBattle(npc.id)){
   var saved=snapshot[npc.id];
   npc.emCombate=false;
   if(saved){
    if(saved.arquivado!==undefined)npc.arquivado=!!saved.arquivado;
    if(saved.emCena!==undefined)npc.emCena=!npc.arquivado&&!!saved.emCena;
   }
   recoveredOrphans++;
  }
 });
 var sorted=ordered(),idx=sorted.findIndex(function(p){return p.tipo+":"+p.id===currentKey;});
 state.atual=idx>=0?idx:Math.min(state.atual,Math.max(0,sorted.length-1));
 if(!sorted.length)state.atual=0;
 if(removed.length||recoveredOrphans){
  save();if(typeof salvarNpcs==="function")salvarNpcs();
  render();refreshNpcs();
  notifyMaster((removed.length+recoveredOrphans)+" NPC(s) retirado(s) da iniciativa/estado preso e devolvido(s) ao estado anterior.");
 }
 return removed.length+recoveredOrphans;
}
window.MI_COMBAT_API={
 openSetup:function(){if(state.ativo){$("battle-panel")?.scrollIntoView({behavior:"smooth",block:"start"});return;}startSetup();},
 isNpcInBattle:miNpcIsInBattle,
 reconcileNpcStates:miReconcileNpcStates,
 removeNpcsFromBattle:miRemoveNpcParticipants,
 refreshNpcCards:function(){if(state.ativo)render();}
};
miReconcileNpcStates();
var headerCombatButton=$("btn-start-combat");
if(headerCombatButton)headerCombatButton.addEventListener("click",function(){window.MI_COMBAT_API.openSetup();});

/* O início e o fim da batalha são compartilhados com as fichas dos jogadores. */
function miPublishBattleSignal(status,sessionId){
 if(!window.firebase||!firebase.apps||!firebase.apps.length||!sessionId)return;
 var targets=(window.MI_PLAYER_DATA||fichas||[]).map(function(f){return f&&f.id;}).filter(function(id){return id&&id!=="mestre";});
 Array.from(new Set(targets)).forEach(function(id){
  firebase.firestore().collection("fichas").doc(id).set({
   mestreBatalha:{id:sessionId,status:status,time:Date.now(),title:"BATALHA",source:"Mar Indomável"}
  },{merge:true}).catch(function(error){console.warn("Não foi possível avisar a ficha "+id+" sobre o combate.",error);});
 });
}
var miBattleWasActive=!!state.ativo;
var miBattleObservedSession=state.combatSession||"";
var miRenderBeforeBattleSignals=render;
render=function(){
 var nowActive=!!state.ativo;
 if(nowActive&&!miBattleWasActive){
  miEnsureSession();miBattleObservedSession=state.combatSession||"";
  miPublishBattleSignal("iniciada",miBattleObservedSession);
 }else if(!nowActive&&miBattleWasActive){
  miPublishBattleSignal("encerrada",miBattleObservedSession||state.combatSession||"");
  miBattleObservedSession="";
 }
 miBattleWasActive=nowActive;
 return miRenderBeforeBattleSignals.apply(this,arguments);
};

css.textContent += "\n.battle-condition-modal[open]{position:fixed!important;inset:0!important;margin:auto!important;width:min(620px,calc(100vw - 28px))!important;max-width:620px!important;max-height:min(88vh,820px)!important;overflow:auto!important;padding:0!important;background:linear-gradient(150deg,#172d3d 0%,#102333 55%,#0d1c29 100%)!important;color:#eaf1f4!important;border:1px solid #9b824f!important;border-radius:16px!important;box-shadow:0 26px 90px #000d!important}\n.battle-condition-modal::backdrop{background:#020a12c9;backdrop-filter:blur(5px)}\n.battle-condition-modal>h3{margin:0!important;padding:19px 22px 6px!important;color:#f3d58d!important;font:24px/1.2 Georgia,serif!important}\n.battle-condition-modal>p{margin:0!important;padding:0 22px 15px!important;color:#b9cbd3!important;font-size:13px!important;line-height:1.5!important;border-bottom:1px solid #ffffff17}\n.battle-condition-modal .battle-effects-list,.battle-condition-modal .battle-effect-form,.battle-condition-modal .battle-condition-detail{margin:15px 20px!important}\n.battle-condition-modal .battle-effect-item,.battle-condition-modal .battle-condition-detail-item{background:linear-gradient(145deg,#142a39,#10212e)!important;border:1px solid #ffffff1c!important;border-radius:10px!important;padding:12px 13px!important}\n.battle-condition-modal .battle-effect-copy strong,.battle-condition-modal .battle-condition-detail-item strong{color:#f0d28a!important;font-size:13px!important}\n.battle-condition-modal .battle-effect-copy small,.battle-condition-modal .battle-condition-detail-item p{color:#d2dfe4!important;font-size:13px!important;line-height:1.5!important}\n.battle-condition-modal .battle-effect-form{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(110px,.34fr)!important;gap:12px!important;padding:15px!important;background:#0b1a25a8!important;border:1px solid #ffffff16!important;border-radius:12px!important}\n.battle-condition-modal .battle-effect-form label{display:grid!important;gap:6px!important;color:#d6e1e5!important;font-size:12px!important;font-weight:700!important;line-height:1.35!important}\n.battle-condition-modal .battle-effect-form input,.battle-condition-modal .battle-effect-form select,.battle-condition-modal .battle-effect-form textarea{width:100%!important;min-height:42px!important;padding:10px 11px!important;border:1px solid #ffffff27!important;border-radius:8px!important;background:#0c1b27!important;color:#f1f5f6!important;font:14px/1.4 system-ui,sans-serif!important}\n.battle-condition-modal .battle-effect-form textarea{min-height:76px!important;resize:vertical}\n.battle-condition-modal .battle-effect-form .battle-preset-field,.battle-condition-modal .battle-effect-form .battle-effect-note,.battle-condition-modal .battle-effect-form .battle-effect-wide{grid-column:1/-1!important}\n.battle-condition-modal .battle-modal-actions{display:flex!important;justify-content:flex-end!important;gap:9px!important;margin:0!important;padding:14px 20px 18px!important;border-top:1px solid #ffffff17!important;background:#0a1924a8!important}\n.battle-condition-modal .battle-modal-actions button{min-height:40px!important;padding:9px 15px!important;border-radius:8px!important;font-size:13px!important;font-weight:700!important}\n.battle-condition-modal .battle-modal-actions .forte{background:linear-gradient(135deg,#9d293a,#711c2a)!important;border-color:#d15c68!important;color:#fff1ed!important}\n.battle-condition-modal :is(button,input,select,textarea):focus-visible{outline:2px solid #f2d38a!important;outline-offset:2px!important}\n@media(max-width:560px){.battle-condition-modal[open]{width:calc(100vw - 18px)!important;max-height:92vh!important}.battle-condition-modal>h3{padding:16px 15px 6px!important;font-size:21px!important}.battle-condition-modal>p{padding:0 15px 12px!important}.battle-condition-modal .battle-effect-form,.battle-condition-modal .battle-effects-list,.battle-condition-modal .battle-condition-detail{margin:11px 12px!important}.battle-condition-modal .battle-effect-form{grid-template-columns:1fr!important;padding:11px!important}.battle-condition-modal .battle-modal-actions{padding:12px!important}.battle-condition-modal .battle-modal-actions button{flex:1}}\n";

css.textContent += "\n/* NPCs em cena: cartões resumidos com expansão vertical sob demanda. */\n.npc-combat-card{gap:10px;padding:14px}\n.npc-combat-card .npc-card-head{padding-bottom:10px;border-bottom:1px solid #ffffff17}\n.npc-card-details{min-width:0;border-top:0}\n.npc-card-details>summary{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto;align-items:center;gap:3px 10px;min-height:50px;padding:7px 3px;list-style:none;cursor:pointer;border-radius:8px}\n.npc-card-details>summary::-webkit-details-marker{display:none}\n.npc-card-expand-label{grid-column:1;grid-row:1;color:#f0d79f;font-size:12px;font-weight:800;line-height:1.3}\n.npc-card-expand-preview{grid-column:1;grid-row:2;min-width:0;color:#b8c7cb;font-size:10px;line-height:1.35;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}\n.npc-card-expand-icon{grid-column:2;grid-row:1/3;display:grid;place-items:center;width:30px;height:30px;border:1px solid #a7834b66;border-radius:8px;background:#a7834b16;color:#f0d79f;font:18px/1 system-ui;transition:transform .16s,background .16s}\n.npc-card-details>summary:hover .npc-card-expand-icon{background:#a7834b2c;border-color:#d0ad70}\n.npc-card-details[open]>summary{margin-bottom:4px;border-bottom:1px solid #ffffff14}\n.npc-card-details[open]>.npc-card-details-body{display:grid;gap:13px;padding-top:10px}\n.npc-card-details[open]>.npc-card-details-body>.npc-card-section{min-width:0}\n.npc-card-details[open] .npc-card-expand-icon{transform:rotate(180deg)}\n@media(max-width:620px){.npc-combat-card{padding:12px;gap:9px}.npc-card-details>summary{min-height:48px}.npc-card-expand-label{font-size:12px}.npc-card-expand-preview{font-size:10px}}\n";

css.textContent += "\n/* Cartões de NPC: grade sem esticar os vizinhos e ajustes rápidos sempre visíveis. */\n.npc-combat-grid{align-items:start!important;grid-auto-rows:max-content}\n.npc-combat-card{align-self:start!important;height:fit-content}\n.npc-card-details{width:100%;align-self:start}\n.npc-card-quick-vitals{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;width:100%;min-width:0;margin:1px 0 3px}\n.npc-card-quick-vital{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto 8px auto;align-items:center;gap:7px;min-width:0;padding:9px 10px;border:1px solid #ffffff18;border-radius:9px;background:linear-gradient(135deg,#111920,#19242d)}\n.npc-card-quick-vital.hp{border-left:3px solid #c84655}\n.npc-card-quick-vital.st{border-left:3px solid #aa8447}\n.npc-card-quick-vital-head{grid-column:1;grid-row:1;display:flex;justify-content:space-between;align-items:center;gap:8px;min-width:0}\n.npc-card-quick-label{color:#edb2b5;font-size:11px;font-weight:800}\n.npc-card-quick-vital.st .npc-card-quick-label{color:#e5c680}\n.npc-card-quick-total{color:#f3e9e2;font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}\n.npc-card-quick-track{grid-column:1;grid-row:2;height:8px;min-width:0;border-radius:20px;background:#ffffff16;overflow:hidden}\n.npc-card-quick-track i{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#a32a37,#ef6670);transition:width .2s}\n.npc-card-quick-vital.st .npc-card-quick-track i{background:linear-gradient(90deg,#9c7435,#e6c16c)}\n.npc-card-quick-controls{grid-column:1;grid-row:3;display:grid;grid-template-columns:minmax(0,1fr) 44px minmax(0,1fr);align-items:center;gap:8px;width:100%}\n.npc-card-quick-controls input{width:44px;min-width:44px;height:30px;margin:0;justify-self:center;padding:3px 2px;text-align:center;font-size:12px;font-weight:750;font-variant-numeric:tabular-nums;border:1px solid #ffffff22;border-radius:6px;background:#111920;color:#f4ece9}\n.npc-card-quick-controls button{width:30px;min-width:30px;height:30px;min-height:30px;padding:0;display:grid;place-items:center;border-radius:7px;font-size:16px;font-weight:850}\n.npc-card-quick-controls .npc-card-quick-minus{justify-self:end;background:#392025;border:1px solid #a83c48;color:#ffb5bc}\n.npc-card-quick-controls .npc-card-quick-plus{justify-self:start;background:#20352b;border:1px solid #558968;color:#b5e4c3}\n.npc-card-quick-controls button:hover{filter:brightness(1.18)}\n.npc-card-details>summary[aria-expanded=true] .npc-card-expand-icon{transform:rotate(180deg)}\n.npc-card-details[open]>.npc-card-details-body{display:grid;gap:13px}\n.npc-card-details>summary{user-select:none}\n@media(max-width:620px){\n .npc-card-quick-vital{padding:8px}\n .npc-card-quick-controls{grid-template-columns:minmax(0,1fr) 44px minmax(0,1fr);gap:6px}\n .npc-card-quick-controls input{width:44px;min-width:44px}\n .npc-card-quick-controls button{width:29px;min-width:29px;height:29px;min-height:29px}\n}\n";
})();
css.textContent += "\n.battle-name-copy{min-width:0;display:grid;align-content:center;gap:3px}\n.battle-mini-vitals{display:flex;align-items:center;gap:8px;max-width:148px;margin-top:3px}\n.battle-mini-vital{display:flex;align-items:center;gap:4px;flex:1;min-width:0}\n.battle-mini-vital-icon{font-size:9px;line-height:1;flex:0 0 auto}\n.battle-mini-vital-track{display:block;flex:1;min-width:20px;height:5px;border-radius:20px;background:#ffffff18;overflow:hidden}\n.battle-mini-vital-track i{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#9c303c,#ef6670);transition:width .2s}\n.battle-mini-vital.st .battle-mini-vital-track i{background:linear-gradient(90deg,#92703b,#e5c16c)}\n.battle-mini-vital.hp .battle-mini-vital-icon{color:#f07883}\n.battle-mini-vital.st .battle-mini-vital-icon{color:#e3c174}\n.battle-row.current .battle-mini-vital-track{background:#ffffff24}\n.battle-row-identity.enemy{background:#320e17;border-color:#db4058;box-shadow:0 0 12px #d927452e}\n@media(max-width:620px){.battle-mini-vitals{max-width:132px;gap:6px}.battle-mini-vital-track{height:5px}}\n";


/* Barras compactas da iniciativa: somente trilhos, sem símbolos/emojis. */
css.textContent += "\n.battle-name-copy{min-width:0;display:grid;align-content:center;gap:4px;flex:1 1 auto;width:100%}\n.battle-mini-vitals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-items:center;gap:7px;width:min(148px,100%);max-width:148px;min-width:88px;margin-top:3px}\n.battle-mini-vital{display:block;min-width:0;width:100%;height:7px}\n.battle-mini-vital-track{display:block;width:100%;min-width:0;height:7px;border-radius:20px;background:#3a3438;border:1px solid #ffffff20;overflow:hidden}\n.battle-mini-vital-track i{display:block;height:100%;min-width:0;border-radius:20px;transition:width .2s}\n.battle-mini-vital.hp .battle-mini-vital-track i{background:linear-gradient(90deg,#8e1e2d,#ef5968);box-shadow:0 0 5px #e84b5d55}\n.battle-mini-vital.st .battle-mini-vital-track i{background:linear-gradient(90deg,#8a642d,#f0c568);box-shadow:0 0 5px #d9ad5855}\n@media(max-width:620px){.battle-mini-vitals{width:min(136px,100%);min-width:78px;gap:6px}.battle-mini-vital,.battle-mini-vital-track{height:6px}}\n";


/* Expansão de NPC no combate: recolher pela faixa ou pelo botão interno. */
css.textContent += "\n.npc-card-collapse-row{display:flex;justify-content:flex-end;align-items:center;margin:0 0 -3px}\n.npc-card-collapse-button{min-height:30px;padding:5px 10px;border:1px solid #a7834b66;border-radius:7px;background:#a7834b14;color:#e8d19e;font-size:11px;font-weight:750;cursor:pointer}\n.npc-card-collapse-button:hover{background:#a7834b2a;border-color:#d0ad70}\n.npc-card-details>summary{cursor:pointer;pointer-events:auto}\n.npc-card-details[open]>.npc-card-details-body{display:grid;gap:11px}\n";

/* Barras da iniciativa usam estilos inline para não depender de regras externas ou ordem de CSS. */
