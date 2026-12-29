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
.sheet-condition-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;min-height:22px;align-items:stretch}
.sheet-condition-empty{font-size:11px;color:#9e9294}
.sheet-condition-card{min-width:0;padding:7px 9px;border-radius:8px;border:1px solid #a84b5566;background:#742c351c;display:grid;gap:4px}
.sheet-condition-chip{display:flex;align-items:center;gap:7px;max-width:100%;color:#f3dfe0;font-size:11px}
.sheet-condition-chip span{font-weight:750;overflow-wrap:anywhere;flex:1}.sheet-condition-chip small{color:#e1bd83;font-size:10px;white-space:nowrap}
.sheet-condition-chip button{border:0;background:transparent;padding:0 2px;color:#f1a5aa;font-size:15px;line-height:1;min-width:18px;cursor:pointer}
.sheet-condition-effect,.sheet-condition-cure{font-size:10px;line-height:1.35;color:#d5c8c3;overflow-wrap:anywhere}.sheet-condition-cure{color:#dfc58f}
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
function renderConditions(){
 const host=$("sheet-condition-list");if(!host)return;
 const conditions=getConditions();host.replaceChildren();
 if(!conditions.length){host.append(Object.assign(document.createElement("span"),{className:"sheet-condition-empty",textContent:"Nenhuma condição ativa."}));return;}
 conditions.forEach((condition,index)=>{
  const card=document.createElement("div");card.className="sheet-condition-card";
  const chip=document.createElement("div");chip.className="sheet-condition-chip";
  const name=document.createElement("span");name.textContent=(condition.alvo==="fen"?"Fen · ":"")+(condition.nome||"Condição");
  const duration=document.createElement("small");duration.textContent=Number(condition.turnos)>0?condition.turnos+" turno(s)":"Até curar";
  const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.title="Remover condição "+(condition.nome||"");remove.setAttribute("aria-label",remove.title);
  remove.addEventListener("click",()=>{const next=getConditions().filter((_,i)=>i!==index);persistConditions(next);});
  chip.append(name,duration,remove);card.append(chip);
  if(condition.efeito){const effect=document.createElement("div");effect.className="sheet-condition-effect";effect.textContent=condition.efeito;card.append(effect);}
  if(condition.cura){const cure=document.createElement("div");cure.className="sheet-condition-cure";cure.textContent="Cura: "+condition.cura;card.append(cure);}
  if(condition.desc)card.title=condition.desc;
  host.append(card);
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
})();
