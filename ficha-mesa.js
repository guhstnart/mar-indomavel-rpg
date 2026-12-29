/* Painel compartilhado de condições e turno da Mesa do Mestre.
   As condições fazem parte do JSON da ficha; o turno é um metadado separado no Firestore. */
(function(){
"use strict";
const sheetId=decodeURIComponent((location.pathname.split("/").pop()||"").replace(/\.html$/i,""));
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function getConditions(){
 if(!Array.isArray(state.condicoes))state.condicoes=[];
 return state.condicoes;
}
function persistConditions(items){
 state.condicoes=items;
 if(typeof window.saveState==="function")window.saveState();
 renderConditions();
}
const style=document.createElement("style");
style.textContent=String.raw`
.sheet-condition-panel{grid-column:1/-1;width:100%;margin:10px 0 2px;padding:12px 13px;background:linear-gradient(120deg,#171115,#100d0f);border:1px solid #ffffff19;border-left:3px solid #a83c48;border-radius:10px;display:grid;gap:9px}
.sheet-condition-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.sheet-condition-heading{display:grid;gap:3px}.sheet-condition-heading strong{font-size:13px;color:#f0e2d7}.sheet-condition-heading small{font-size:10px;color:#a99b9d}
.sheet-condition-list{display:flex;flex-wrap:wrap;gap:7px;min-height:22px;align-items:flex-start}
.sheet-condition-empty{font-size:11px;color:#9e9294;padding:3px 1px}
.sheet-condition-card{display:inline-flex;align-items:center;gap:5px;min-width:0;max-width:100%;width:max-content;padding:4px 7px 4px 8px;border-radius:999px;border:1px solid var(--condition-color,#a84b55);background:var(--condition-bg,#742c351c);box-shadow:inset 0 1px #ffffff08}
.sheet-condition-info{display:flex;align-items:center;gap:6px;min-width:0;max-width:100%;padding:1px 2px;background:transparent;border:0;color:#f3dfe0;cursor:pointer;text-align:left}
.sheet-condition-info:hover .sheet-condition-name{color:#fff;text-decoration:underline;text-decoration-color:var(--condition-color,#bd5964);text-underline-offset:3px}
.sheet-condition-icon{display:grid;place-items:center;width:21px;height:21px;flex:0 0 21px;border-radius:50%;background:var(--condition-color,#bd5964);color:#160e10;font-size:12px;line-height:1}
.sheet-condition-name{font-size:11px;font-weight:750;line-height:1.2;overflow-wrap:anywhere}
.sheet-condition-duration{color:#e7c987;font-size:10px;white-space:nowrap;font-variant-numeric:tabular-nums}
.sheet-condition-remove{display:grid;place-items:center;width:20px;height:20px;min-width:20px;padding:0;border:0;border-radius:50%;background:#ffffff0b;color:#eaa1a8;font-size:14px;line-height:1;cursor:pointer}
.sheet-condition-remove:hover{background:#8d2938;color:#fff}
.sheet-condition-info-dialog{width:min(450px,92vw);max-height:84vh;padding:17px;background:#151012;color:#f1e9e4;border:1px solid #a7834b;border-radius:12px;box-shadow:0 20px 70px #000b}
.sheet-condition-info-dialog::backdrop{background:#000b}
.sheet-condition-info-dialog h3{font:20px Georgia,serif;color:#e8ca8a;margin:0 0 5px}
.sheet-condition-info-dialog .condition-detail-target{font-size:10px;color:#c1a36c;margin-bottom:12px}
.sheet-condition-info-dialog .condition-detail-block{padding:9px 11px;margin-top:7px;background:#0d090b;border:1px solid #ffffff17;border-radius:8px}
.sheet-condition-info-dialog .condition-detail-block strong{display:block;color:#e6c77e;font-size:10px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}
.sheet-condition-info-dialog .condition-detail-block p{margin:0;color:#efe5df;font-size:12px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.sheet-condition-info-actions{display:flex;justify-content:flex-end;margin-top:13px}
.sheet-condition-info-actions button{min-height:34px;padding:7px 12px;font-size:12px}
.sheet-condition-dialog{width:min(520px,93vw);padding:15px 16px}
.sheet-condition-form select{width:100%;min-width:0;min-height:35px;padding:8px 9px;background:#21191c;color:#f4ece9;border:1px solid #ffffff24;border-radius:7px;font:13px system-ui}
.sheet-condition-form .wide{grid-column:1/-1}
.sheet-condition-form textarea[name="efeito"],.sheet-condition-form textarea[name="cura"]{min-height:46px}
.sheet-condition-add{padding:6px 10px;font-size:11px;min-height:30px;background:#762530;border:1px solid #bd4a56;color:#fff;border-radius:7px;white-space:nowrap}
.sheet-condition-dialog{width:min(480px,92vw);max-height:86vh;padding:17px;background:#151012;color:#f1e9e4;border:1px solid #a7834b;border-radius:12px;box-shadow:0 20px 70px #000b}
.sheet-condition-dialog::backdrop{background:#000b}
.sheet-condition-dialog h3{font:20px Georgia,serif;color:#e8ca8a;margin:0 0 4px}
.sheet-condition-dialog>p{font-size:11px;color:#b9a7a9;margin:0 0 12px;line-height:1.4}
.sheet-condition-form{display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:9px}
.sheet-condition-form label{display:grid;gap:4px;font-size:11px;color:#cbbfc0;min-width:0}
.sheet-condition-form input,.sheet-condition-form textarea{width:100%;min-width:0;min-height:35px;padding:8px 9px;background:#21191c;color:#f4ece9;border:1px solid #ffffff24;border-radius:7px;font:13px system-ui}
.sheet-condition-form textarea{min-height:58px;resize:vertical}
.sheet-condition-form .wide{grid-column:1/-1}
.sheet-condition-help{grid-column:1/-1;font-size:10px;color:#9e9294;margin-top:-4px}
.sheet-condition-actions{display:flex;justify-content:flex-end;gap:7px;margin-top:12px}
.sheet-condition-actions button{min-height:34px;padding:7px 12px;font-size:12px}
.mesa-turno-banner{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,.8fr);align-items:center;gap:14px;margin:0 0 14px;padding:12px 15px;background:linear-gradient(105deg,#241418,#151012);border:1px solid #ffffff20;border-left:4px solid #a83c48;border-radius:10px;box-shadow:0 7px 22px #0003}
.mesa-turno-banner.sua-vez{border-left-color:#d6aa5c;box-shadow:0 0 20px #d6aa5c18}
.mesa-turno-badge{padding:6px 9px;border-radius:7px;background:#3a2025;border:1px solid #a84b55;color:#ffb8bd;font-size:10px;font-weight:800;letter-spacing:.07em;white-space:nowrap}
.mesa-turno-banner.sua-vez .mesa-turno-badge{background:#46371f;border-color:#b38c4f;color:#f4d48f}
.mesa-turno-main,.mesa-turno-next{display:grid;gap:3px;min-width:0}.mesa-turno-main small,.mesa-turno-next small{font-size:9px;color:#a99b9d;letter-spacing:.08em;text-transform:uppercase}
.mesa-turno-main strong{font:18px Georgia,serif;color:#f2e6dc;overflow-wrap:anywhere}.mesa-turno-next strong{font-size:13px;color:#dfc58f;overflow-wrap:anywhere}
.mesa-turno-round{font-size:10px;color:#b9a7a9}
@media(max-width:600px){.sheet-condition-panel{padding:10px}.sheet-condition-head{align-items:flex-start}.sheet-condition-heading small{max-width:210px;line-height:1.3}.sheet-condition-add{font-size:10px;padding:6px 8px}.sheet-condition-form{grid-template-columns:minmax(0,1fr) 88px;gap:7px}.mesa-turno-banner{grid-template-columns:auto minmax(0,1fr);gap:9px;padding:10px}.mesa-turno-next{grid-column:2;border-top:1px solid #ffffff18;padding-top:7px}.mesa-turno-main strong{font-size:16px}}
`;
style.textContent+="/* Polimento visual compartilhado: condições compactas e turno mais legível. */\n.sheet-condition-panel{margin:8px 0 2px;padding:10px 11px;gap:8px;border-radius:10px;background:linear-gradient(120deg,#171215,#100d0f);border-color:#ffffff18;border-left-color:#a83c48;}\n.sheet-condition-head{align-items:center;gap:8px;}\n.sheet-condition-heading{gap:2px;}\n.sheet-condition-heading strong{font-size:12px;letter-spacing:.015em;color:#f0e4d8;}\n.sheet-condition-heading small{font-size:9px;line-height:1.35;color:#a99b9d;}\n.sheet-condition-add{min-height:29px;padding:5px 9px;border-radius:7px;background:#70232d;border-color:#a84250;color:#ffeded;font-size:10px;font-weight:700;transition:filter .15s,transform .15s;}\n.sheet-condition-add:hover{filter:brightness(1.15);transform:translateY(-1px);}\n.sheet-condition-list{display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px;}\n.sheet-condition-card{max-width:100%;padding:4px 6px 4px 7px;border-radius:7px;background:var(--condition-bg,#742c351c);border-color:color-mix(in srgb,var(--condition-color,#a84b55) 65%,transparent);}\n.sheet-condition-info{gap:5px;min-width:0;min-height:25px;}\n.sheet-condition-icon{width:19px;height:19px;flex-basis:19px;font-size:10px;}\n.sheet-condition-name{font-size:10px;line-height:1.2;}\n.sheet-condition-duration{font-size:9px;color:#e5c987;}\n.sheet-condition-remove{width:18px;height:18px;min-width:18px;font-size:13px;}\n.mesa-turno-banner{grid-template-columns:auto minmax(0,1fr) minmax(0,.8fr);gap:12px;margin:0 0 12px;padding:11px 13px;border-radius:10px;border-color:#ffffff20;background:linear-gradient(105deg,#211519,#141012);box-shadow:0 6px 18px #0003;}\n.mesa-turno-banner.sua-vez{border-left-color:#d4ac63;background:linear-gradient(105deg,#38291c,#181315);box-shadow:inset 0 0 0 1px #d4ac6322,0 7px 20px #0004;}\n.mesa-turno-badge{padding:5px 8px;border-radius:6px;font-size:9px;letter-spacing:.08em;}\n.mesa-turno-main,.mesa-turno-next{gap:3px;}\n.mesa-turno-main small,.mesa-turno-next small{font-size:8px;letter-spacing:.1em;}\n.mesa-turno-main strong{font-size:17px;line-height:1.2;}\n.mesa-turno-next{padding-left:13px;}\n.mesa-turno-next strong{font-size:12px;line-height:1.3;}\n.mesa-turno-round{font-size:9px;color:#c3b5b3;}\n.sheet-condition-dialog,.sheet-condition-info-dialog{box-shadow:0 22px 70px #000c;}\n.sheet-condition-dialog::backdrop,.sheet-condition-info-dialog::backdrop{backdrop-filter:blur(3px);}\n.sheet-condition-form input,.sheet-condition-form textarea,.sheet-condition-form select{border-color:#ffffff1c;background:#171215;border-radius:7px;}\n.sheet-condition-form input:focus,.sheet-condition-form textarea:focus,.sheet-condition-form select:focus{outline:2px solid #d8b36b55;border-color:#d8b36b;}\n.sheet-condition-actions button,.sheet-condition-info-actions button{border-radius:7px;font-weight:650;}\n@media(max-width:600px){.sheet-condition-panel{padding:9px}.sheet-condition-heading small{max-width:195px}.sheet-condition-list{gap:5px}.sheet-condition-card{max-width:100%}.mesa-turno-banner{grid-template-columns:auto minmax(0,1fr);gap:8px;padding:9px}.mesa-turno-next{grid-column:2;border-top:1px solid #ffffff18;padding:7px 0 0;border-left:0}.mesa-turno-main strong{font-size:15px}.mesa-turno-badge{font-size:8px;padding:5px 7px}}\n@media(prefers-reduced-motion:reduce){.sheet-condition-panel *,.mesa-turno-banner *{transition:none!important;animation:none!important}}";
document.head.append(style);
const statsGrid=document.querySelector(".substats-grid");
if(statsGrid&&!$("sheet-condition-panel")){
 const panel=document.createElement("section");
 panel.id="sheet-condition-panel";panel.className="sheet-condition-panel";
 panel.innerHTML='<div class="sheet-condition-head"><div class="sheet-condition-heading"><strong>Condições</strong><small>Condições e estados ativos, compartilhados com a Mesa do Mestre.</small></div><button type="button" class="sheet-condition-add" id="sheet-condition-add">＋ Adicionar</button></div><div class="sheet-condition-list" id="sheet-condition-list" aria-live="polite"></div>';
 statsGrid.insertAdjacentElement("afterend",panel);
}
const app=document.querySelector("#sheet-app .container");
let turnPanel=null;
if(app){
 turnPanel=document.createElement("section");turnPanel.id="mesa-turno-banner";turnPanel.className="mesa-turno-banner";turnPanel.hidden=true;
 turnPanel.innerHTML='<span class="mesa-turno-badge" id="mesa-turno-badge">AGUARDE</span><div class="mesa-turno-main"><small id="mesa-turno-label">Combate em andamento</small><strong id="mesa-turno-current">—</strong><span class="mesa-turno-round" id="mesa-turno-round"></span></div><div class="mesa-turno-next"><small>PRÓXIMO</small><strong id="mesa-turno-next">—</strong></div>';
 app.insertBefore(turnPanel,app.firstElementChild);
}
const dialog=document.createElement("dialog");dialog.id="sheet-condition-dialog";dialog.className="sheet-condition-dialog";
dialog.innerHTML='<h3>Adicionar condição</h3><p>Escolha uma condição predefinida ou crie uma personalizada. Ela será compartilhada com a Mesa do Mestre.</p><form class="sheet-condition-form" id="sheet-condition-form"><label class="wide">Predefinição<select name="preset"><option value="">Condição personalizada</option></select></label><label>Nome<input name="nome" maxlength="60" placeholder="Ex.: Envenenado" required autocomplete="off"></label><label>Turnos<input name="turnos" type="number" min="0" max="99" step="1" value="0" required></label><label class="wide">Efeito<textarea name="efeito" maxlength="300" placeholder="O que esta condição causa?"></textarea></label><label class="wide">Cura<textarea name="cura" maxlength="180" placeholder="Como remover ou encerrar a condição?"></textarea></label><label class="wide">Observação (opcional)<textarea name="desc" maxlength="240" placeholder="Detalhes adicionais..."></textarea></label><div class="sheet-condition-help">A duração diminui ao fim do turno do personagem. 0 = sem expiração automática.</div></form><div class="sheet-condition-actions"><button type="button" id="sheet-condition-cancel">Cancelar</button><button type="submit" form="sheet-condition-form" class="forte">＋ Aplicar condição</button></div>';
document.body.append(dialog);
const conditionInfoDialog=document.createElement("dialog");
conditionInfoDialog.className="sheet-condition-info-dialog";
document.body.append(conditionInfoDialog);
function conditionIcon(condition){
 const key=String(condition.presetId||condition.nome||"").toLocaleLowerCase("pt-BR");
 if(key.includes("sangr")||key.includes("bleed"))return "🩸";
 if(key.includes("queim")||key.includes("burn"))return "🔥";
 if(key.includes("enven")||key.includes("poison"))return "☠";
 if(key.includes("atordo")||key.includes("stun"))return "💫";
 if(key.includes("cegue")||key.includes("blind"))return "◉";
 if(key.includes("lento")||key.includes("slow"))return "🐢";
 if(key.includes("caido")||key.includes("imobil"))return "⛓";
 if(key.includes("amedront")||key.includes("fear"))return "⚑";
 if(key.includes("exaust")||key.includes("tired"))return "🥀";
 return "✦";
}
function conditionColor(condition){
 if(condition.cor&&condition.cor!=="#bd5964")return condition.cor;
 const key=String(condition.presetId||condition.nome||"").toLocaleLowerCase("pt-BR");
 if(key.includes("sangr"))return "#d34b5c";
 if(key.includes("queim"))return "#df774c";
 if(key.includes("enven"))return "#a88b58";
 if(key.includes("atordo"))return "#6fa9d0";
 if(key.includes("cegue"))return "#9b91c5";
 if(key.includes("lento"))return "#c49a58";
 if(key.includes("caido")||key.includes("imobil"))return "#b18a62";
 if(key.includes("amedront"))return "#a27cb7";
 if(key.includes("exaust"))return "#9a8e84";
 return condition.cor||"#bd5964";
}
function showConditionDetails(condition){
 conditionInfoDialog.replaceChildren();
 const title=document.createElement("h3");title.textContent=condition.nome||"Condição";
 const target=document.createElement("div");target.className="condition-detail-target";target.textContent=condition.alvo==="fen"?"Alvo: Fen":"Alvo: Personagem";
 conditionInfoDialog.append(title,target);
 function detail(label,value,fallback){
  const block=document.createElement("section");block.className="condition-detail-block";
  const heading=document.createElement("strong");heading.textContent=label;
  const body=document.createElement("p");body.textContent=value||fallback;
  block.append(heading,body);conditionInfoDialog.append(block);
 }
 detail("Efeito",condition.efeito||condition.desc,"Nenhum efeito adicional registrado.");
 detail("Como remover / curar",condition.cura,"Remover manualmente quando a condição terminar.");
 detail("Duração",Number(condition.turnos)>0?condition.turnos+" turno(s) restante(s)":"Até curar.");
 if(condition.desc&&condition.efeito)detail("Observações",condition.desc,"");
 const actions=document.createElement("div");actions.className="sheet-condition-info-actions";
 const close=document.createElement("button");close.type="button";close.textContent="Fechar";close.addEventListener("click",()=>conditionInfoDialog.close());
 actions.append(close);conditionInfoDialog.append(actions);
 if(!conditionInfoDialog.open)conditionInfoDialog.showModal();
}
function renderConditions(){
 const host=$("sheet-condition-list");if(!host)return;
 const conditions=getConditions();host.replaceChildren();
 if(!conditions.length){host.append(Object.assign(document.createElement("span"),{className:"sheet-condition-empty",textContent:"Nenhuma condição ativa."}));return;}
 conditions.forEach((condition,index)=>{
  const card=document.createElement("div");card.className="sheet-condition-card";
  const color=conditionColor(condition);card.style.setProperty("--condition-color",color);
  card.style.setProperty("--condition-bg",color+"20");
  const info=document.createElement("button");info.type="button";info.className="sheet-condition-info";
  info.title="Ver detalhes de "+(condition.nome||"condição");info.setAttribute("aria-label",info.title);
  const icon=document.createElement("span");icon.className="sheet-condition-icon";icon.textContent=conditionIcon(condition);
  const name=document.createElement("span");name.className="sheet-condition-name";name.textContent=(condition.alvo==="fen"?"Fen · ":"")+(condition.nome||"Condição");
  const duration=document.createElement("small");duration.className="sheet-condition-duration";duration.textContent=Number(condition.turnos)>0?condition.turnos+"t":"∞";
  info.append(icon,name,duration);info.addEventListener("click",()=>showConditionDetails(condition));
  const remove=document.createElement("button");remove.type="button";remove.className="sheet-condition-remove";remove.textContent="×";remove.title="Remover condição "+(condition.nome||"");remove.setAttribute("aria-label",remove.title);
  remove.addEventListener("click",()=>{const next=getConditions().filter((_,i)=>i!==index);persistConditions(next);});
  card.append(info,remove);host.append(card);
 });
}
const conditionForm=$("sheet-condition-form"),presetSelect=conditionForm.elements.preset;
if(sheetId==="soul-henri"){
 const targetLabel=document.createElement("label");targetLabel.className="wide";targetLabel.textContent="Aplicar em";
 const targetSelect=document.createElement("select");targetSelect.name="alvo";targetSelect.innerHTML='<option value="personagem">Soul Henri</option><option value="fen">Fen</option>';targetLabel.append(targetSelect);
 conditionForm.insertBefore(targetLabel,conditionForm.firstElementChild);
}
(window.MI_CONDITION_PRESETS||[]).forEach(preset=>{const option=document.createElement("option");option.value=preset.id;option.textContent=preset.nome;presetSelect.append(option);});
function fillPreset(preset){
 if(!preset)return;
 conditionForm.elements.nome.value=preset.nome;
 conditionForm.elements.turnos.value=String(preset.duracaoPadrao||0);
 conditionForm.elements.efeito.value=preset.efeito;
 conditionForm.elements.cura.value=preset.cura;
}
presetSelect.addEventListener("change",()=>{
 const preset=(window.MI_CONDITION_PRESETS||[]).find(item=>item.id===presetSelect.value);
 if(preset)fillPreset(preset);
 else{conditionForm.elements.nome.value="";conditionForm.elements.turnos.value="0";conditionForm.elements.efeito.value="";conditionForm.elements.cura.value="";}
});
function openDialog(){dialog.showModal();presetSelect.focus();}
$("sheet-condition-add")?.addEventListener("click",openDialog);
$("sheet-condition-cancel")?.addEventListener("click",()=>dialog.close());
conditionForm.addEventListener("submit",event=>{
 event.preventDefault();const form=event.currentTarget,nome=form.elements.nome.value.trim();if(!nome){form.elements.nome.focus();return;}
 const turnos=Math.max(0,Math.min(99,Math.round(Number(form.elements.turnos.value)||0)));
 const current=getConditions().slice(),preset=(window.MI_CONDITION_PRESETS||[]).find(item=>item.id===form.elements.preset.value);
 current.push({id:"cond-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),presetId:preset?.id||null,alvo:form.elements.alvo?.value||"personagem",nome,turnos,efeito:form.elements.efeito.value.trim(),cura:form.elements.cura.value.trim(),desc:form.elements.desc.value.trim(),cor:"#bd5964",origem:"jogador",criadaEm:Date.now()});
 persistConditions(current);form.reset();form.elements.turnos.value="0";dialog.close();
});
function migrateLegacyStatus(){
 if(!Array.isArray(state.condicoes))state.condicoes=[];
 let changed=false;
 function migrate(raw,target,label){
  const legacy=String(raw||"").trim();if(!legacy)return;
  const names=legacy.split(/[,;\r\n]+/).map(value=>value.trim()).filter(Boolean);
  names.forEach(name=>{
   const exists=state.condicoes.some(item=>(item.alvo||"personagem")===target&&String(item.nome||"").trim().toLocaleLowerCase("pt-BR")===name.toLocaleLowerCase("pt-BR"));
   if(!exists)state.condicoes.push({id:"cond-migrada-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),alvo:target,nome,turnos:0,efeito:"",cura:"",desc:"Importada automaticamente do antigo campo de status ("+label+").",cor:"#bd5964",origem:"migrado",criadaEm:Date.now()});
  });
  changed=true;
 }
 migrate(state.tempStatus,"personagem","personagem");
 if(sheetId==="soul-henri")migrate(state.fenTempStatus,"fen","Fen");
 if(changed){state.tempStatus="";if(sheetId==="soul-henri")state.fenTempStatus="";}
 return changed;
}
function ensureConditions(){
 if(!Array.isArray(state.condicoes))state.condicoes=[];
 if(migrateLegacyStatus()&&typeof window.saveState==="function")window.saveState();
 renderConditions();
}
if(typeof window.init==="function"){
 const oldInit=window.init;
 window.init=function(){const result=oldInit.apply(this,arguments);ensureConditions();return result;};
}
ensureConditions();
function renderTurn(turn){
 if(!turnPanel)return;
 if(!turn||!turn.ativo){turnPanel.hidden=true;return;}
 const ids=Array.isArray(turn.jogadoresNaBatalha)?turn.jogadoresNaBatalha:[];
 const inCombat=ids.includes(sheetId),isCurrent=turn.atualId===sheetId;
 turnPanel.hidden=false;turnPanel.classList.toggle("sua-vez",isCurrent);
 $("mesa-turno-badge").textContent=isCurrent?"SUA VEZ":inCombat?"AGUARDE":"FORA DO COMBATE";
 $("mesa-turno-label").textContent=isCurrent?"É o seu momento de agir":inCombat?"Turno em andamento":"Acompanhe a batalha";
 $("mesa-turno-current").textContent=turn.atualNome?"Vez de "+turn.atualNome:"Aguardando participante";
 $("mesa-turno-round").textContent="Rodada "+(turn.rodada||1);
 $("mesa-turno-next").textContent=turn.proximoNome||"Sem próximo participante";
}
window.renderMestreTurno=renderTurn;
if(window.firebase&&firebase.apps&&firebase.apps.length){
 const auth=firebase.auth();let stop=null;
 auth.onAuthStateChanged(user=>{
  if(stop){stop();stop=null;}
  if(!user){renderTurn(null);return;}
  stop=firebase.firestore().collection("fichas").doc(sheetId).onSnapshot(snap=>renderTurn((snap.exists&&snap.data())?snap.data().mestreTurno:null),error=>console.warn("Não foi possível atualizar o turno da Mesa:",error));
 });
}
style.textContent+="/* Correção de legibilidade nas fichas: condições e efeitos precisam ser lidos de relance. */\n.sheet-condition-panel{padding:12px 13px;gap:10px}\n.sheet-condition-heading strong{font-size:14px;line-height:1.35}\n.sheet-condition-heading small{font-size:12px;line-height:1.45;color:#b7aaab}\n.sheet-condition-list{gap:7px}\n.sheet-condition-card{padding:5px 8px;border-radius:8px}\n.sheet-condition-info{gap:7px;min-height:29px}\n.sheet-condition-name{font-size:12px;line-height:1.35;font-weight:750}\n.sheet-condition-duration{font-size:11px;line-height:1.3}\n.sheet-condition-icon{width:22px;height:22px;flex-basis:22px;font-size:12px}\n.sheet-condition-remove{width:22px;height:22px;min-width:22px;font-size:15px}\n.sheet-condition-empty{font-size:12px;line-height:1.45}\n.sheet-condition-add{font-size:12px;min-height:34px;padding:7px 10px}\n.sheet-condition-info-dialog{font-size:14px;line-height:1.5}\n.sheet-condition-info-dialog h3{font-size:22px;line-height:1.3}\n.sheet-condition-info-dialog .condition-detail-target{font-size:12px;line-height:1.45}\n.sheet-condition-info-dialog .condition-detail-block{padding:11px 12px;margin-top:8px}\n.sheet-condition-info-dialog .condition-detail-block strong{font-size:11px;line-height:1.4}\n.sheet-condition-info-dialog .condition-detail-block p{font-size:14px;line-height:1.6}\n.sheet-condition-info-actions button{font-size:13px;min-height:38px}\n.sheet-condition-dialog{padding:18px;width:min(540px,93vw)}\n.sheet-condition-dialog h3{font-size:22px;line-height:1.3}\n.sheet-condition-dialog>p{font-size:13px;line-height:1.5}\n.sheet-condition-form{gap:10px}\n.sheet-condition-form label{font-size:13px;line-height:1.4}\n.sheet-condition-form input,.sheet-condition-form select,.sheet-condition-form textarea{font-size:14px;line-height:1.5;min-height:40px;padding:9px 10px}\n.sheet-condition-form textarea[name=efeito],.sheet-condition-form textarea[name=cura]{min-height:76px}\n.sheet-condition-help{font-size:12px;line-height:1.5}\n.sheet-condition-actions button{font-size:13px;min-height:38px;padding:8px 12px}\n.mesa-turno-banner{gap:13px;padding:12px 14px}\n.mesa-turno-badge{font-size:11px;padding:6px 9px}\n.mesa-turno-main small,.mesa-turno-next small{font-size:10px;line-height:1.4}\n.mesa-turno-main strong{font-size:19px;line-height:1.3}\n.mesa-turno-next strong{font-size:14px;line-height:1.4}\n.mesa-turno-round{font-size:11px;line-height:1.4}\n@media(max-width:600px){.sheet-condition-heading strong{font-size:13px}.sheet-condition-heading small{font-size:11px}.sheet-condition-name{font-size:12px}.sheet-condition-duration{font-size:11px}.sheet-condition-add{font-size:12px}.sheet-condition-form label{font-size:12px}.mesa-turno-main strong{font-size:17px}.mesa-turno-next strong{font-size:14px}.mesa-turno-main small,.mesa-turno-next small{font-size:10px}}\n@media(max-width:390px){.sheet-condition-card{padding:5px 7px}.sheet-condition-info{gap:6px}.sheet-condition-name{font-size:11px}.sheet-condition-duration{font-size:10px}.sheet-condition-info-dialog .condition-detail-block p{font-size:14px}}";
})();
