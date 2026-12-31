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
style.textContent=String.raw`.sheet-condition-panel{grid-column:1/-1;width:100%;margin:10px 0 3px;padding:13px 14px;background:linear-gradient(120deg,#171115,#100d0f);border:1px solid #ffffff19;border-left:3px solid #a83c48;border-radius:10px;display:grid;gap:10px}
.sheet-condition-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.sheet-condition-heading{display:grid;gap:3px}
.sheet-condition-heading strong{font-size:14px;line-height:1.35;color:#f0e2d7}
.sheet-condition-heading small{font-size:12px;line-height:1.45;color:#b7aaab}
.sheet-condition-list{display:flex;flex-wrap:wrap;gap:8px;min-height:24px;align-items:flex-start}
.sheet-condition-empty{font-size:12px;line-height:1.45;color:#b0a3a4;padding:3px 1px}
.sheet-condition-card{display:inline-flex;align-items:center;gap:7px;min-width:0;max-width:100%;width:max-content;padding:6px 9px;border-radius:8px;border:1px solid var(--condition-color,#a84b55);background:var(--condition-bg,#742c351c);box-shadow:inset 0 1px #ffffff08}
.sheet-condition-info{display:flex;align-items:center;gap:7px;min-width:0;max-width:100%;min-height:29px;padding:1px 2px;background:transparent;border:0;color:#f3dfe0;cursor:pointer;text-align:left}
.sheet-condition-info:hover .sheet-condition-name{color:#fff;text-decoration:underline;text-decoration-color:var(--condition-color,#bd5964);text-underline-offset:3px}
.sheet-condition-icon{display:grid;place-items:center;width:23px;height:23px;flex:0 0 23px;border-radius:50%;background:var(--condition-color,#bd5964);color:#160e10;font-size:13px;line-height:1}
.sheet-condition-name{font-size:13px;font-weight:750;line-height:1.35;overflow-wrap:anywhere}
.sheet-condition-duration{color:#f0d18f;font-size:12px;line-height:1.3;white-space:nowrap;font-variant-numeric:tabular-nums}
.sheet-condition-remove{display:grid;place-items:center;width:22px;height:22px;min-width:22px;padding:0;border:0;border-radius:50%;background:#ffffff0b;color:#eaa1a8;font-size:16px;line-height:1;cursor:pointer}
.sheet-condition-remove:hover{background:#8d2938;color:#fff}
.sheet-condition-info-dialog{width:min(520px,93vw);max-height:86vh;padding:18px;background:#151012;color:#f1e9e4;border:1px solid #a7834b;border-radius:12px;box-shadow:0 22px 70px #000c;font-size:14px;line-height:1.5}
.sheet-condition-info-dialog::backdrop{background:#000b;backdrop-filter:blur(3px)}
.sheet-condition-info-dialog h3{font:22px/1.3 Georgia,serif;color:#e8ca8a;margin:0 0 6px}
.sheet-condition-info-dialog .condition-detail-target{font-size:12px;line-height:1.45;color:#c1a36c;margin-bottom:12px}
.sheet-condition-info-dialog .condition-detail-block{padding:11px 12px;margin-top:8px;background:#0d090b;border:1px solid #ffffff17;border-radius:8px}
.sheet-condition-info-dialog .condition-detail-block strong{display:block;color:#e6c77e;font-size:12px;line-height:1.4;letter-spacing:.04em;text-transform:uppercase;margin-bottom:5px}
.sheet-condition-info-dialog .condition-detail-block p{margin:0;color:#efe5df;font-size:14px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}
.sheet-condition-info-actions{display:flex;justify-content:flex-end;margin-top:14px}
.sheet-condition-info-actions button{min-height:40px;padding:8px 13px;font-size:13px}
.sheet-condition-dialog{width:min(540px,93vw);max-height:88vh;padding:18px;background:#151012;color:#f1e9e4;border:1px solid #a7834b;border-radius:12px;box-shadow:0 22px 70px #000c}
.sheet-condition-dialog::backdrop{background:#000b;backdrop-filter:blur(3px)}
.sheet-condition-dialog h3{font:22px/1.3 Georgia,serif;color:#e8ca8a;margin:0 0 5px}
.sheet-condition-dialog>p{font-size:13px;line-height:1.5;color:#c3b6b7;margin:0 0 13px}
.sheet-condition-form{display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:10px}
.sheet-condition-form label{display:grid;gap:5px;font-size:13px;line-height:1.4;color:#d2c5c5;min-width:0}
.sheet-condition-form input,.sheet-condition-form select,.sheet-condition-form textarea{width:100%;min-width:0;min-height:40px;padding:9px 10px;background:#21191c;color:#f4ece9;border:1px solid #ffffff24;border-radius:7px;font:14px/1.45 system-ui}
.sheet-condition-form textarea{min-height:70px;resize:vertical}
.sheet-condition-form textarea[name="efeito"],.sheet-condition-form textarea[name="cura"]{min-height:78px}
.sheet-condition-form .wide{grid-column:1/-1}
.sheet-condition-help{grid-column:1/-1;font-size:12px;line-height:1.5;color:#b0a3a4;margin-top:-3px}
.sheet-condition-add{padding:7px 11px;font-size:12px;line-height:1.3;min-height:36px;background:#762530;border:1px solid #bd4a56;color:#fff;border-radius:7px;white-space:nowrap}
.sheet-condition-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:13px}
.sheet-condition-actions button{min-height:40px;padding:8px 13px;font-size:13px}
.sheet-condition-form input:focus,.sheet-condition-form textarea:focus,.sheet-condition-form select:focus{outline:2px solid #d8b36b66;outline-offset:1px;border-color:#d8b36b}
.sheet-condition-info:focus-visible,.sheet-condition-remove:focus-visible,.sheet-condition-add:focus-visible,.sheet-condition-actions button:focus-visible,.sheet-condition-info-actions button:focus-visible{outline:2px solid #e4bd70;outline-offset:2px}
.mesa-turno-banner{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,.8fr);align-items:center;gap:14px;margin:0 0 14px;padding:13px 15px;background:linear-gradient(105deg,#241418,#151012);border:1px solid #ffffff20;border-left:4px solid #a83c48;border-radius:10px;box-shadow:0 7px 22px #0003}
.mesa-turno-banner.sua-vez{border-left-color:#d6aa5c;box-shadow:inset 0 0 0 1px #d6aa5c22,0 0 20px #d6aa5c18}
.mesa-turno-badge{padding:6px 10px;border-radius:7px;background:#3a2025;border:1px solid #a84b55;color:#ffb8bd;font-size:11px;font-weight:800;letter-spacing:.06em;white-space:nowrap}
.mesa-turno-banner.sua-vez .mesa-turno-badge{background:#46371f;border-color:#b38c4f;color:#f4d48f}
.mesa-turno-main,.mesa-turno-next{display:grid;gap:4px;min-width:0}
.mesa-turno-main small,.mesa-turno-next small{font-size:11px;line-height:1.4;color:#b9adae;letter-spacing:.06em;text-transform:uppercase}
.mesa-turno-main strong{font:19px/1.3 Georgia,serif;color:#f2e6dc;overflow-wrap:anywhere}
.mesa-turno-next strong{font-size:15px;line-height:1.4;color:#dfc58f;overflow-wrap:anywhere}
.mesa-turno-round{font-size:12px;line-height:1.4;color:#c3b5b5}
@media(max-width:600px){.sheet-condition-panel{padding:11px}.sheet-condition-head{align-items:flex-start}.sheet-condition-heading small{max-width:230px}.sheet-condition-form{grid-template-columns:minmax(0,1fr) 92px;gap:8px}.mesa-turno-banner{grid-template-columns:auto minmax(0,1fr);gap:9px;padding:11px}.mesa-turno-next{grid-column:2;border-left:0;border-top:1px solid #ffffff18;padding:8px 0 0}.mesa-turno-main strong{font-size:17px}.mesa-turno-next strong{font-size:14px}}
@media(max-width:390px){.sheet-condition-card{padding:5px 8px}.sheet-condition-info{gap:6px}.sheet-condition-name{font-size:12px}.sheet-condition-duration{font-size:11px}.sheet-condition-form label{font-size:12px}.mesa-turno-main strong{font-size:17px}}
@media(prefers-reduced-motion:reduce){.sheet-condition-panel *,.mesa-turno-banner *{transition:none!important;animation:none!important}}`;

document.head.append(style);
const conditionPolish=document.createElement("style");conditionPolish.id="sheet-condition-naval-polish";conditionPolish.textContent="\n/* Polimento visual naval das condições; o aviso de turno/combate permanece vermelho. */\n.sheet-condition-panel{\n grid-column:1/-1;width:100%;margin:12px 0 3px;padding:16px;\n background:linear-gradient(145deg,#143248 0%,#102536 64%,#0d1e2b 100%);\n border:1px solid #3d6177;border-left:3px solid #c7a464;border-radius:12px;\n display:grid;gap:13px;box-shadow:0 9px 24px #0003;\n}\n.sheet-condition-head{align-items:center;gap:14px;padding-bottom:11px;border-bottom:1px solid #ffffff17}\n.sheet-condition-heading{gap:4px}\n.sheet-condition-heading strong{font:21px/1.2 Georgia,serif;color:#f0d38f}\n.sheet-condition-heading small{font-size:12px;line-height:1.45;color:#b9cbd3}\n.sheet-condition-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:9px;align-items:stretch}\n.sheet-condition-empty{display:flex;align-items:center;min-height:48px;padding:12px 13px;border:1px dashed #7f9aaa55;border-radius:9px;background:#081a27aa;color:#b7c9d0;font-size:12px}\n.sheet-condition-card{\n display:flex;align-items:center;justify-content:space-between;gap:9px;min-width:0;max-width:100%;width:100%;\n padding:10px 11px;border-radius:10px;border:1px solid color-mix(in srgb,var(--condition-color,#bd5964) 58%,#ffffff18);\n border-left:3px solid var(--condition-color,#bd5964);\n background:linear-gradient(145deg,#102a3b,#0c1e2b);box-shadow:inset 0 1px #ffffff09,0 4px 12px #0002;\n}\n.sheet-condition-info{display:flex;align-items:center;gap:9px;min-width:0;max-width:100%;flex:1;min-height:36px;padding:2px 3px;background:transparent;border:0;color:#edf2f3;cursor:pointer;text-align:left}\n.sheet-condition-info:hover .sheet-condition-name{color:#fff;text-decoration:underline;text-decoration-color:#d7b76f;text-underline-offset:3px}\n.sheet-condition-icon{display:grid;place-items:center;width:31px;height:31px;flex:0 0 31px;border-radius:9px;background:color-mix(in srgb,var(--condition-color,#bd5964) 23%,#102536);border:1px solid color-mix(in srgb,var(--condition-color,#bd5964) 65%,transparent);color:#f3e9d8;font-size:16px;line-height:1}\n.sheet-condition-name{font-size:14px;font-weight:800;line-height:1.35;overflow-wrap:anywhere;color:#f0e7dd}\n.sheet-condition-duration{color:#e6c987;font-size:11px;line-height:1.3;white-space:nowrap;font-weight:750;font-variant-numeric:tabular-nums}\n.sheet-condition-remove{display:grid;place-items:center;width:29px;height:29px;min-width:29px;padding:0;border:1px solid #9a566066;border-radius:8px;background:#351c25;color:#f0adb3;font-size:18px;line-height:1;cursor:pointer}\n.sheet-condition-remove:hover{background:#652a36;border-color:#d55e6c;color:#fff}\n.sheet-condition-info-dialog[open]{\n position:fixed!important;inset:0!important;margin:auto!important;display:block!important;\n width:min(560px,calc(100vw - 26px))!important;max-width:560px!important;max-height:88vh!important;overflow:auto!important;\n padding:20px!important;background:linear-gradient(150deg,#16364a,#0e202e 78%)!important;\n color:#eaf1f4!important;border:1px solid #9b824f!important;border-radius:15px!important;box-shadow:0 26px 90px #000d!important;\n}\n.sheet-condition-info-dialog::backdrop,.sheet-condition-dialog::backdrop{background:#020912c9;backdrop-filter:blur(5px)}\n.sheet-condition-info-dialog h3{font:24px/1.2 Georgia,serif;color:#f2d58e;margin:0 0 8px}\n.sheet-condition-info-dialog .condition-detail-target{font-size:11px;line-height:1.45;color:#d5b977;margin-bottom:12px}\n.sheet-condition-info-dialog .condition-detail-block{padding:12px 13px;margin-top:9px;background:#0b1c29;border:1px solid #ffffff1b;border-radius:9px}\n.sheet-condition-info-dialog .condition-detail-block strong{display:block;color:#e6c77e;font-size:10px;line-height:1.4;letter-spacing:.09em;text-transform:uppercase;margin-bottom:5px}\n.sheet-condition-info-dialog .condition-detail-block p{margin:0;color:#e2e9eb;font-size:13px;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere}\n.sheet-condition-info-actions{display:flex;justify-content:flex-end;margin-top:15px}\n.sheet-condition-info-actions button{min-height:39px;padding:8px 14px;font-size:12px;border-radius:8px}\n.sheet-condition-dialog[open]{\n position:fixed!important;inset:0!important;margin:auto!important;display:block!important;\n width:min(620px,calc(100vw - 26px))!important;max-width:620px!important;max-height:90vh!important;overflow:auto!important;\n padding:0!important;background:linear-gradient(150deg,#17384d 0%,#102535 66%,#0c1c29 100%)!important;\n color:#edf3f5!important;border:1px solid #a98b55!important;border-radius:16px!important;box-shadow:0 28px 100px #000d!important;\n}\n.sheet-condition-dialog-head{display:flex;align-items:flex-start;justify-content:space-between;gap:15px;padding:19px 21px 16px;border-bottom:1px solid #ffffff18;background:linear-gradient(110deg,#183b50,#102a3b)}\n.sheet-condition-dialog-head>div{display:grid;gap:5px;min-width:0}\n.sheet-condition-kicker{color:#c8a968;font-size:9px;font-weight:850;letter-spacing:.14em}\n.sheet-condition-dialog-head h3{font:24px/1.2 Georgia,serif;color:#f3d58e;margin:0}\n.sheet-condition-dialog-head p{font-size:12px;line-height:1.5;color:#b9cbd3;margin:0}\n#sheet-condition-close{width:37px;height:37px;flex:0 0 37px;padding:0;border:1px solid #ffffff2b;border-radius:9px;background:#102433;color:#dbe8eb;font-size:17px}\n.sheet-condition-form{display:grid;grid-template-columns:minmax(0,1fr) 130px;gap:12px;padding:18px 21px;margin:0}\n.sheet-condition-form label{display:grid;gap:6px;font-size:12px;line-height:1.4;color:#d7e2e6;font-weight:700;min-width:0}\n.sheet-condition-form input,.sheet-condition-form select,.sheet-condition-form textarea{width:100%;min-width:0;min-height:42px;padding:10px 11px;background:#0b1c29;color:#f1f5f6;border:1px solid #7893a355;border-radius:8px;font:14px/1.45 system-ui}\n.sheet-condition-form textarea{min-height:75px;resize:vertical}\n.sheet-condition-form textarea[name=\"efeito\"],.sheet-condition-form textarea[name=\"cura\"]{min-height:80px}\n.sheet-condition-form .wide{grid-column:1/-1}\n.sheet-condition-help{grid-column:1/-1;font-size:11px;line-height:1.5;color:#9fb4bd;margin-top:-3px}\n.sheet-condition-actions{display:flex;justify-content:flex-end;gap:8px;margin:0;padding:13px 21px 18px;border-top:1px solid #ffffff17;background:#0a1925a8}\n.sheet-condition-actions button{min-height:40px;padding:8px 14px;font-size:12px;border-radius:8px}\n.sheet-condition-actions button:not(.forte){background:#132d3d;border:1px solid #7992a055;color:#d6e4e8}\n.sheet-condition-actions .forte{background:linear-gradient(135deg,#942b3b,#6d1d2b);border:1px solid #ce5965;color:#fff0ed}\n.sheet-condition-form :is(input,select,textarea):focus,.sheet-condition-dialog :is(button,input,select,textarea):focus-visible,.sheet-condition-info-dialog :is(button,input,select,textarea):focus-visible{outline:2px solid #e3c47d;outline-offset:2px;border-color:#d5b56d}\n.sheet-condition-add{padding:8px 12px;font-size:12px;line-height:1.3;min-height:38px;background:linear-gradient(135deg,#8e2939,#681b29);border:1px solid #c65360;color:#fff0ed;border-radius:8px;white-space:nowrap;font-weight:750}\n.sheet-condition-add:hover{background:linear-gradient(135deg,#a33042,#792333);border-color:#e16b77}\n@media(max-width:650px){\n .sheet-condition-panel{padding:12px}\n .sheet-condition-head{align-items:flex-start;flex-direction:column}\n .sheet-condition-heading small{max-width:none}\n .sheet-condition-add{width:100%}\n .sheet-condition-list{grid-template-columns:1fr}\n .sheet-condition-dialog[open],.sheet-condition-info-dialog[open]{width:calc(100vw - 16px)!important;max-height:93vh!important}\n .sheet-condition-dialog-head{padding:15px}\n .sheet-condition-form{grid-template-columns:minmax(0,1fr) 100px;gap:9px;padding:13px}\n .sheet-condition-form label{font-size:12px}\n .sheet-condition-actions{padding:12px;display:grid;grid-template-columns:1fr 1fr}\n .sheet-condition-actions button{width:100%}\n}\n@media(max-width:390px){\n .sheet-condition-card{padding:8px}\n .sheet-condition-info{gap:7px}\n .sheet-condition-name{font-size:13px}\n .sheet-condition-duration{font-size:10px}\n .sheet-condition-form{grid-template-columns:minmax(0,1fr) 86px}\n .sheet-condition-form label{font-size:11px}\n .sheet-condition-actions{grid-template-columns:1fr}\n .sheet-condition-actions button{width:100%}\n}\n@media(prefers-reduced-motion:reduce){.sheet-condition-panel *,.sheet-condition-info-dialog *,.sheet-condition-dialog *,.mesa-turno-banner *{transition:none!important;animation:none!important}}\n";document.head.append(conditionPolish);
/* Retira os controles antigos de condição; o painel compartilhado substitui esses campos. */
const legacyStatusInput=$("temp-status");
if(legacyStatusInput){
 const legacyControls=legacyStatusInput.nextElementSibling;
 if(legacyControls&&legacyControls.querySelector&&legacyControls.querySelector(".extra"))legacyControls.remove();
 const legacyBox=legacyStatusInput.closest(".temp-status-box");
 if(legacyBox)legacyBox.hidden=true;
}
const legacyFenInput=$("fen-temp-status");
if(legacyFenInput){
 const fenRow=legacyFenInput.closest(".fen-status-row");
 if(fenRow)fenRow.hidden=true;
}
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
dialog.innerHTML='<header class="sheet-condition-dialog-head"><div><span class="sheet-condition-kicker">EFEITOS E ESTADOS</span><h3>Adicionar condição</h3><p>Escolha uma predefinição ou crie uma condição personalizada. Ela será compartilhada com a Mesa do Mestre.</p></div><button type="button" id="sheet-condition-close" aria-label="Fechar">✕</button></header><form class="sheet-condition-form" id="sheet-condition-form"><label class="wide">Predefinição<select name="preset"><option value="">Condição personalizada</option></select></label><label>Nome<input name="nome" maxlength="60" placeholder="Ex.: Envenenado" required autocomplete="off"></label><label>Turnos<input name="turnos" type="number" min="0" max="99" step="1" value="0" required></label><label class="wide">Efeito<textarea name="efeito" maxlength="300" placeholder="O que esta condição causa?"></textarea></label><label class="wide">Cura<textarea name="cura" maxlength="180" placeholder="Como remover ou encerrar a condição?"></textarea></label><label class="wide">Observação (opcional)<textarea name="desc" maxlength="240" placeholder="Detalhes adicionais..."></textarea></label><div class="sheet-condition-help">A duração diminui ao fim do turno do personagem. 0 = sem expiração automática.</div></form><div class="sheet-condition-actions"><button type="button" id="sheet-condition-cancel">Cancelar</button><button type="submit" form="sheet-condition-form" class="forte">＋ Aplicar condição</button></div>';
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
$("sheet-condition-close")?.addEventListener("click",()=>dialog.close());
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
