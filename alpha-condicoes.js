/* Interface de condições da ficha do jogador. */
(function(){
"use strict";
var input=document.getElementById("temp-status");if(!input||typeof state==="undefined")return;
var legacy=input.nextElementSibling;if(legacy&&legacy.querySelector&&legacy.querySelector(".extra"))legacy.remove();
var oldBox=input.closest(".temp-status-box");if(oldBox)oldBox.hidden=true;
var section=document.createElement("section");section.id="mi-player-conditions";section.className="mi-player-conditions";
section.innerHTML='<div class="mi-condition-head"><div><span class="mi-condition-kicker">EFEITOS E ESTADOS</span><h3>Condições</h3><p>Condições ativas compartilhadas com a Mesa do Mestre.</p></div><button type="button" class="mi-condition-add" id="mi-condition-add">＋ Adicionar condição</button></div><div class="mi-condition-list" id="mi-condition-list"></div>';
if(oldBox&&oldBox.parentElement)oldBox.insertAdjacentElement("afterend",section);else input.insertAdjacentElement("afterend",section);
var dialog=document.createElement("dialog");dialog.id="mi-condition-editor";dialog.className="mi-condition-dialog";
dialog.innerHTML='<form id="mi-condition-form" method="dialog"><div class="mi-condition-dialog-head"><div><span class="mi-condition-kicker">FICHA DO PERSONAGEM</span><h3 id="mi-condition-dialog-title">Adicionar condição</h3><p>Defina a duração e os efeitos que serão exibidos durante o combate.</p></div><button type="button" class="mi-condition-close" id="mi-condition-close" aria-label="Fechar">✕</button></div><div class="mi-condition-fields"><label class="mi-condition-wide">Predefinição<select id="mi-condition-preset"><option value="">Condição personalizada</option></select></label><label>Nome<input id="mi-condition-name" required maxlength="60" placeholder="Ex.: Envenenado"></label><label>Duração em turnos<input id="mi-condition-turns" type="number" min="0" max="99" step="1" value="0"><small>0 = permanece até ser removida.</small></label><label class="mi-condition-wide">Efeito<textarea id="mi-condition-effect" maxlength="300" rows="3" placeholder="O que esta condição causa?"></textarea></label><label class="mi-condition-wide">Como curar<textarea id="mi-condition-cure" maxlength="180" rows="2" placeholder="Como remover ou encerrar a condição?"></textarea></label><label class="mi-condition-wide">Observação (opcional)<textarea id="mi-condition-note" maxlength="240" rows="2" placeholder="Detalhes adicionais..."></textarea></label></div><div class="mi-condition-dialog-actions"><button type="button" class="mi-condition-secondary" id="mi-condition-cancel">Cancelar</button><button type="button" class="mi-condition-secondary" id="mi-condition-save-preset">Salvar predefinição</button><button type="submit" class="mi-condition-primary" id="mi-condition-apply">Aplicar condição</button></div></form>';
document.body.append(dialog);
var $=function(id){return document.getElementById(id);},editingId=null;
var builtins=Array.isArray(window.MI_CONDITION_PRESETS)?window.MI_CONDITION_PRESETS:[];
function allPresets(){
 var custom=Array.isArray(state.predefinicoes)?state.predefinicoes:[];
 return builtins.map(function(p){return {id:p.id,nome:p.nome,turnos:Number(p.duracaoPadrao)||0,efeito:p.efeito||"",cura:p.cura||"",desc:"",presetId:p.id};})
 .concat(custom.map(function(p){return {id:"custom:"+p.nome,nome:p.nome,turnos:Number(p.turnos)||0,efeito:p.efeito||"",cura:p.cura||"",desc:p.desc||"",presetId:p.presetId||null};}));
}
function fillPresets(){
 var select=$("mi-condition-preset"),current=select.value;select.replaceChildren(new Option("Condição personalizada",""));
 allPresets().forEach(function(p){select.add(new Option(p.nome,p.id));});
 if(Array.from(select.options).some(function(o){return o.value===current;}))select.value=current;
}
function render(){
 var host=$("mi-condition-list");if(!host)return;
 var items=Array.isArray(state.condicoes)?state.condicoes:[];host.replaceChildren();
 if(!items.length){
  var empty=document.createElement("div");empty.className="mi-condition-empty";
  var icon=document.createElement("span");icon.className="mi-condition-empty-icon";icon.textContent="✦";
  var copy=document.createElement("div"),title=document.createElement("strong"),hint=document.createElement("small");
  title.textContent="Nenhuma condição ativa";hint.textContent="Quando um estado for aplicado, ele aparecerá aqui com sua duração e seus efeitos.";
  copy.append(title,hint);empty.append(icon,copy);host.append(empty);return;
 }
 items.forEach(function(condition,index){
  var card=document.createElement("article");card.className="mi-condition-card";
  card.style.setProperty("--condition-accent",/^#[0-9a-f]{6}$/i.test(condition.cor||"")?condition.cor:"#bd5964");
  var top=document.createElement("div");top.className="mi-condition-card-top";
  var identity=document.createElement("div");identity.className="mi-condition-card-identity";
  var mark=document.createElement("span");mark.className="mi-condition-mark";mark.textContent="✦";
  var title=document.createElement("div");title.className="mi-condition-title";
  var name=document.createElement("strong");name.textContent=condition.nome||"Condição";
  var duration=document.createElement("span");duration.className="mi-condition-duration";
  var turns=Number(condition.turnos)||0;duration.textContent=turns>0?turns+" turno(s)":"Até curar";
  title.append(name,duration);identity.append(mark,title);
  var actions=document.createElement("div");actions.className="mi-condition-card-actions";
  function button(label,description,handler,cls){var b=document.createElement("button");b.type="button";b.textContent=label;b.title=description;b.setAttribute("aria-label",description);if(cls)b.className=cls;b.addEventListener("click",handler);return b;}
  actions.append(button("−","Reduzir um turno",function(){if(turns>1)condition.turnos=turns-1;else if(turns===1)state.condicoes=items.filter(function(_,i){return i!==index;});saveAndRender();},"mi-condition-icon-button"),button("+","Acrescentar um turno",function(){condition.turnos=Math.min(99,turns+1);saveAndRender();},"mi-condition-icon-button"),button("✎","Editar condição",function(){openEditor(condition,index);},"mi-condition-icon-button"),button("×","Remover condição",function(){if(!confirm("Remover a condição "+(condition.nome||"selecionada")+"?"))return;state.condicoes=items.filter(function(_,i){return i!==index;});saveAndRender();},"mi-condition-icon-button danger"));
  top.append(identity,actions);card.append(top);
  function addDetail(cls,label,value){if(!value)return;var p=document.createElement("p");p.className=cls;var b=document.createElement("b"),span=document.createElement("span");b.textContent=label;span.textContent=value;p.append(b,span);card.append(p);}
  addDetail("mi-condition-effect","EFEITO",condition.efeito||"");addDetail("mi-condition-cure","COMO CURAR",condition.cura||"");
  if(condition.desc){var note=document.createElement("p");note.className="mi-condition-note";note.textContent=condition.desc;card.append(note);}
  host.append(card);
 });
}
function saveAndRender(){if(typeof window.saveState==="function")window.saveState();render();}
function openEditor(condition,index){
 editingId=condition?String(condition.id||"legacy-"+index):null;$("mi-condition-form").reset();fillPresets();$("mi-condition-preset").value="";
 $("mi-condition-name").value=condition&&condition.nome||"";
 $("mi-condition-turns").value=condition&&Number.isFinite(Number(condition.turnos))?Number(condition.turnos):0;
 $("mi-condition-effect").value=condition&&condition.efeito||"";$("mi-condition-cure").value=condition&&condition.cura||"";$("mi-condition-note").value=condition&&condition.desc||"";
 $("mi-condition-dialog-title").textContent=condition?"Editar condição":"Adicionar condição";
 $("mi-condition-apply").textContent=condition?"Salvar alterações":"Aplicar condição";
 if(!dialog.open)dialog.showModal();
}
function selectedPreset(){var id=$("mi-condition-preset").value;return allPresets().find(function(p){return p.id===id;})||null;}
$("mi-condition-preset").addEventListener("change",function(){var p=selectedPreset();if(!p)return;$("mi-condition-name").value=p.nome;$("mi-condition-turns").value=String(p.turnos);$("mi-condition-effect").value=p.efeito;$("mi-condition-cure").value=p.cura;$("mi-condition-note").value=p.desc;});
$("mi-condition-add").addEventListener("click",function(){openEditor(null,-1);});
$("mi-condition-close").addEventListener("click",function(){dialog.close();});
$("mi-condition-cancel").addEventListener("click",function(){dialog.close();});
$("mi-condition-save-preset").addEventListener("click",function(){
 var nome=$("mi-condition-name").value.trim();if(!nome){$("mi-condition-name").focus();return;}
 var p={nome:nome,turnos:Math.max(0,Math.min(99,Math.round(Number($("mi-condition-turns").value)||0))),efeito:$("mi-condition-effect").value.trim(),cura:$("mi-condition-cure").value.trim(),desc:$("mi-condition-note").value.trim(),cor:"#bd5964"};
 state.predefinicoes=(Array.isArray(state.predefinicoes)?state.predefinicoes:[]).filter(function(x){return String(x.nome).toLowerCase()!==nome.toLowerCase();}).concat([p]);
 saveAndRender();fillPresets();$("mi-condition-preset").value="custom:"+nome;window.alert("Predefinição salva nesta ficha.");
});
$("mi-condition-form").addEventListener("submit",function(event){
 event.preventDefault();var nome=$("mi-condition-name").value.trim();if(!nome){$("mi-condition-name").focus();return;}
 var values={nome:nome,turnos:Math.max(0,Math.min(99,Math.round(Number($("mi-condition-turns").value)||0))),efeito:$("mi-condition-effect").value.trim(),cura:$("mi-condition-cure").value.trim(),desc:$("mi-condition-note").value.trim(),cor:"#bd5964",origem:"jogador"};
 var items=Array.isArray(state.condicoes)?state.condicoes:[];
 if(editingId){var index=items.findIndex(function(x,i){return String(x.id||"legacy-"+i)===editingId;});if(index>=0)items[index]=Object.assign({},items[index],values);else items.push(Object.assign({id:"condition-"+Date.now()},values));}
 else items.push(Object.assign({id:"condition-"+Date.now()+"-"+Math.random().toString(36).slice(2,6),presetId:selectedPreset()?.presetId||null,criadaEm:Date.now()},values));
 state.condicoes=items;saveAndRender();dialog.close();
});
dialog.addEventListener("click",function(event){if(event.target===dialog)dialog.close();});
dialog.addEventListener("close",function(){editingId=null;});
var style=document.createElement("style");style.id="mi-player-condition-styles";style.textContent="\n.mi-player-conditions{display:grid;gap:14px;margin:12px 0 0;padding:15px 16px;border:1px solid #3f6377;border-left:3px solid #b83e4b;border-radius:12px;background:linear-gradient(145deg,#102b3d,#0b1c29);box-shadow:0 8px 22px #0003}\n.mi-condition-head{display:flex;align-items:center;justify-content:space-between;gap:14px;padding-bottom:12px;border-bottom:1px solid #ffffff16}\n.mi-condition-head>div{display:grid;gap:3px;min-width:0}\n.mi-condition-kicker{color:#c8a968;font-size:9px;font-weight:800;letter-spacing:.13em}\n.mi-condition-head h3{color:#f2d58e;font:21px/1.2 Georgia,serif}\n.mi-condition-head p{color:#b4c7d0;font-size:12px;line-height:1.45}\n.mi-condition-add{min-height:38px;padding:8px 12px;border:1px solid #b94a59;border-radius:8px;background:linear-gradient(135deg,#8e2636,#651b29);color:#fff0ec;font-size:12px;font-weight:750}\n.mi-condition-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:9px}\n.mi-condition-empty{display:flex;align-items:center;gap:12px;padding:13px;border:1px dashed #6b879755;border-radius:9px;background:#09192588}\n.mi-condition-empty-icon{display:grid;place-items:center;width:34px;height:34px;flex:0 0 34px;border:1px solid #a98d58;border-radius:9px;color:#e5c77f;background:#aa87451a;font-size:17px}\n.mi-condition-empty>div{display:grid;gap:2px}\n.mi-condition-empty strong{color:#d9e5e9;font-size:12px}\n.mi-condition-empty small{color:#9eb4bf;font-size:11px;line-height:1.4}\n.mi-condition-card{min-width:0;padding:12px 13px;border:1px solid #ffffff19;border-left:3px solid var(--condition-accent,#bd5964);border-radius:10px;background:linear-gradient(145deg,#142f40,#102333);box-shadow:0 4px 12px #0002}\n.mi-condition-card-top{display:flex;align-items:center;justify-content:space-between;gap:9px}\n.mi-condition-card-identity{display:flex;align-items:center;gap:9px;min-width:0}\n.mi-condition-mark{display:grid;place-items:center;width:30px;height:30px;flex:0 0 30px;border:1px solid color-mix(in srgb,var(--condition-accent) 65%,transparent);border-radius:8px;background:color-mix(in srgb,var(--condition-accent) 14%,transparent);color:var(--condition-accent)}\n.mi-condition-title{display:grid;gap:3px;min-width:0}\n.mi-condition-title strong{color:#f2e9dc;font:17px/1.2 Georgia,serif;overflow-wrap:anywhere}\n.mi-condition-duration{color:#e2c67f;font-size:10px;font-weight:750}\n.mi-condition-card-actions{display:flex;align-items:center;gap:4px;flex:0 0 auto}\n.mi-condition-icon-button{display:grid;place-items:center;width:30px;height:30px;padding:0;border:1px solid #7893a355;border-radius:7px;background:#0b1b27;color:#dce7e9;font-size:14px;font-weight:750}\n.mi-condition-icon-button.danger{color:#f0a3aa;border-color:#9e435055}\n.mi-condition-effect,.mi-condition-cure{display:grid;gap:2px;margin:9px 0 0;color:#c8d8dd;font-size:12px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}\n.mi-condition-effect b,.mi-condition-cure b{color:#dcbf79;font-size:9px;letter-spacing:.08em}\n.mi-condition-note{margin:8px 0 0;padding-top:7px;border-top:1px solid #ffffff13;color:#91aab6;font-size:11px;line-height:1.45;white-space:pre-wrap}\n.mi-condition-dialog[open]{position:fixed;inset:0;margin:auto;width:min(650px,calc(100vw - 28px));max-width:650px;max-height:90vh;overflow:auto;padding:0;border:1px solid #a98b55;border-radius:15px;background:linear-gradient(150deg,#173448,#0d1e2b 75%);color:#edf3f5;box-shadow:0 28px 100px #000d}\n.mi-condition-dialog::backdrop{background:#020912c9;backdrop-filter:blur(5px)}\n.mi-condition-dialog form{display:grid;gap:0;margin:0;padding:0;border:0;background:none;max-width:none}\n.mi-condition-dialog-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:19px 21px 15px;border-bottom:1px solid #ffffff18;background:linear-gradient(100deg,#17394e,#112b3c)}\n.mi-condition-dialog-head>div{display:grid;gap:4px}\n.mi-condition-dialog-head h3{color:#f3d58e;font:24px/1.15 Georgia,serif}\n.mi-condition-dialog-head p{color:#b8cbd3;font-size:12px;line-height:1.45}\n.mi-condition-close{width:36px;height:36px;flex:0 0 36px;padding:0;border:1px solid #ffffff2b;border-radius:8px;background:#102433;color:#dbe8eb;font-size:17px}\n.mi-condition-fields{display:grid;grid-template-columns:minmax(0,1fr) minmax(145px,.38fr);gap:12px;padding:17px 20px}\n.mi-condition-fields label{display:grid;align-content:start;gap:6px;min-width:0;color:#d5e1e5;font-size:12px;font-weight:700}\n.mi-condition-fields label small{color:#91a9b4;font-size:10px;font-weight:500}\n.mi-condition-wide{grid-column:1/-1}\n.mi-condition-fields input,.mi-condition-fields select,.mi-condition-fields textarea{width:100%;min-width:0;min-height:41px;padding:9px 11px;border:1px solid #7893a355;border-radius:8px;background:#0b1c29;color:#f0f4f5;font:14px/1.4 system-ui,sans-serif}\n.mi-condition-fields textarea{min-height:68px;resize:vertical}\n.mi-condition-fields :is(input,select,textarea):focus{border-color:#d8b76f;box-shadow:0 0 0 2px #d8b76f28;outline:none}\n.mi-condition-dialog-actions{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;padding:14px 20px 18px;border-top:1px solid #ffffff17;background:#0a1a26a8}\n.mi-condition-dialog-actions button{min-height:39px;padding:8px 13px;border-radius:8px;font-size:12px;font-weight:750}\n.mi-condition-secondary{border:1px solid #708b9a66;background:#102635;color:#d4e1e5}\n.mi-condition-primary{border:1px solid #d05a67;background:linear-gradient(135deg,#96283a,#6e1b2a);color:#fff0eb}\n.mi-condition-dialog :is(button,input,select,textarea):focus-visible{outline:2px solid #f1d28a;outline-offset:2px}\n@media(max-width:650px){.mi-player-conditions{padding:12px}.mi-condition-head{align-items:flex-start;flex-direction:column}.mi-condition-add{width:100%}.mi-condition-list{grid-template-columns:1fr}.mi-condition-dialog[open]{width:calc(100vw - 16px);max-height:93vh}.mi-condition-dialog-head{padding:15px}.mi-condition-fields{grid-template-columns:1fr;padding:13px}.mi-condition-dialog-actions{padding:12px;display:grid;grid-template-columns:1fr 1fr}.mi-condition-primary{grid-column:1/-1}.mi-condition-icon-button{width:32px;height:32px}}\n@media(prefers-reduced-motion:reduce){.mi-player-conditions *,.mi-condition-dialog *{transition:none!important;animation:none!important}}\n";document.head.append(style);
var oldSave=window.saveState;if(typeof oldSave==="function")window.saveState=function(){var result=oldSave.apply(this,arguments);render();return result;};
var oldInit=window.init;if(typeof oldInit==="function")window.init=function(){var result=oldInit.apply(this,arguments);render();return result;};
$("mi-condition-list").setAttribute("aria-live","polite");render();
})();