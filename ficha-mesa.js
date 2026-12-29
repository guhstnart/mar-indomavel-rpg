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
.sheet-condition-list{display:flex;flex-wrap:wrap;gap:6px;min-height:22px;align-items:center}
.sheet-condition-empty{font-size:11px;color:#9e9294}
.sheet-condition-chip{display:inline-flex;align-items:center;gap:7px;max-width:100%;padding:5px 8px;border-radius:7px;border:1px solid #a84b55;background:#742c3533;color:#f3dfe0;font-size:11px}
.sheet-condition-chip span{overflow-wrap:anywhere}.sheet-condition-chip small{color:#e1bd83;font-size:10px;white-space:nowrap}
.sheet-condition-chip button{border:0;background:transparent;padding:0 2px;color:#f1a5aa;font-size:15px;line-height:1;min-width:18px;cursor:pointer}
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
const tempBox=document.querySelector(".temp-status-box");
if(tempBox&&!$("sheet-condition-panel")){
 const panel=document.createElement("section");
 panel.id="sheet-condition-panel";panel.className="sheet-condition-panel";
 panel.innerHTML='<div class="sheet-condition-head"><div class="sheet-condition-heading"><strong>Condições ativas</strong><small>Compartilhadas com a Mesa do Mestre em tempo real.</small></div><button type="button" class="sheet-condition-add" id="sheet-condition-add">＋ Adicionar</button></div><div class="sheet-condition-list" id="sheet-condition-list" aria-live="polite"></div>';
 tempBox.parentNode.insertBefore(panel,tempBox);
}
const app=document.querySelector("#sheet-app .container");
let turnPanel=null;
if(app){
 turnPanel=document.createElement("section");turnPanel.id="mesa-turno-banner";turnPanel.className="mesa-turno-banner";turnPanel.hidden=true;
 turnPanel.innerHTML='<span class="mesa-turno-badge" id="mesa-turno-badge">AGUARDE</span><div class="mesa-turno-main"><small id="mesa-turno-label">Combate em andamento</small><strong id="mesa-turno-current">—</strong><span class="mesa-turno-round" id="mesa-turno-round"></span></div><div class="mesa-turno-next"><small>PRÓXIMO</small><strong id="mesa-turno-next">—</strong></div>';
 app.insertBefore(turnPanel,app.firstElementChild);
}
const dialog=document.createElement("dialog");dialog.id="sheet-condition-dialog";dialog.className="sheet-condition-dialog";
dialog.innerHTML='<h3>Adicionar condição</h3><p>Ela será exibida nesta ficha e na Mesa do Mestre.</p><form class="sheet-condition-form" id="sheet-condition-form"><label>Condição<input name="nome" list="sheet-condition-suggestions" maxlength="60" placeholder="Ex.: Envenenado" required autocomplete="off"></label><label>Turnos<input name="turnos" type="number" min="0" max="99" step="1" value="1" required></label><datalist id="sheet-condition-suggestions"><option>Atordoado</option><option>Caído</option><option>Envenenado</option><option>Imobilizado</option><option>Incapacitado</option><option>Queimando</option><option>Silenciado</option><option>Assustado</option><option>Cego</option><option>Exausto</option><option>Agarrado</option></datalist><label class="wide">Observação (opcional)<textarea name="desc" maxlength="240" placeholder="Detalhes ou efeitos desta condição..."></textarea></label><div class="sheet-condition-help">0 = permanente. A duração diminui quando você termina o seu próprio turno.</div></form><div class="sheet-condition-actions"><button type="button" id="sheet-condition-cancel">Cancelar</button><button type="submit" form="sheet-condition-form" class="forte">＋ Aplicar condição</button></div>';
document.body.append(dialog);
function renderConditions(){
 const host=$("sheet-condition-list");if(!host)return;
 const conditions=getConditions();host.replaceChildren();
 if(!conditions.length){host.append(Object.assign(document.createElement("span"),{className:"sheet-condition-empty",textContent:"Nenhuma condição ativa."}));return;}
 conditions.forEach((condition,index)=>{
  const chip=document.createElement("div");chip.className="sheet-condition-chip";
  const name=document.createElement("span");name.textContent=condition.nome||"Condição";
  const duration=document.createElement("small");duration.textContent=Number(condition.turnos)>0?condition.turnos+" turno(s)":"Permanente";
  const remove=document.createElement("button");remove.type="button";remove.textContent="×";remove.title="Remover condição "+(condition.nome||"");remove.setAttribute("aria-label",remove.title);
  remove.addEventListener("click",()=>{const next=getConditions().filter((_,i)=>i!==index);persistConditions(next);});
  chip.append(name,duration,remove);if(condition.desc)chip.title=condition.desc;
  host.append(chip);
 });
}
function openDialog(){dialog.showModal();dialog.querySelector('[name="nome"]').focus();}
$("sheet-condition-add")?.addEventListener("click",openDialog);
$("sheet-condition-cancel")?.addEventListener("click",()=>dialog.close());
$("sheet-condition-form").addEventListener("submit",event=>{
 event.preventDefault();const form=event.currentTarget,nome=form.elements.nome.value.trim();if(!nome){form.elements.nome.focus();return;}
 const turnos=Math.max(0,Math.min(99,Math.round(Number(form.elements.turnos.value)||0)));
 const current=getConditions().slice();
 current.push({id:"cond-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),nome,turnos,desc:form.elements.desc.value.trim(),cor:"#bd5964",origem:"jogador",criadaEm:Date.now()});
 persistConditions(current);form.reset();form.elements.turnos.value="1";dialog.close();
});
function ensureConditions(){if(!Array.isArray(state.condicoes))state.condicoes=[];renderConditions();}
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
