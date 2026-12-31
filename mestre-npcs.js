/* Biblioteca de NPCs: pastas, pesquisa, seleção múltipla e estados da sessão. */
(function(){
"use strict";
var FOLDERS_KEY="mi_mestre_npc_pastas_v1";
var folders=[];
var activeFolder="";
var selectedIds=new Set();
try{
 var raw=JSON.parse(localStorage.getItem(FOLDERS_KEY)||"[]");
 if(Array.isArray(raw))folders=raw.filter(function(f){return f&&f.id&&f.nome;}).map(function(f){return {id:String(f.id),nome:String(f.nome),cor:/^#[0-9a-f]{6}$/i.test(f.cor||"")?f.cor:"#a7834b"};});
}catch(error){folders=[];}
function byId(id){return document.getElementById(id);}
function makeButton(label,handler,cls){
 var button=document.createElement("button");button.type="button";button.textContent=label;button.className=cls||"";button.addEventListener("click",handler);return button;
}
function saveFolders(){
 try{localStorage.setItem(FOLDERS_KEY,JSON.stringify(folders));return true;}
 catch(error){alert("Não foi possível salvar as pastas neste navegador.");return false;}
}
function stateOf(npc){
 return npc.emCombate?"combate":npc.arquivado?"arquivado":npc.emCena?"cena":"guardado";
}
function avatarFor(npc){
 if(npc.avatarData)return npc.avatarData;
 return npc.natureza==="criatura"?"🐉":npc.natureza==="humanoide"?"♟":"✦";
}
function selectedNpcs(){
 return Array.from(selectedIds).map(function(id){return npcs.find(function(npc){return npc.id===id;});}).filter(Boolean);
}
function clearSelection(){
 selectedIds.clear();
}
function refreshLibrary(){
 if(typeof renderNpcsCombate==="function")renderNpcsCombate();
 if(typeof renderNpcsGuardados==="function")renderNpcsGuardados();
 if(typeof listarNpcs==="function")listarNpcs();
 renderFolders();
 updateBulkBar();
}
function renderFolders(){
 var host=byId("npc-folders-list");if(!host)return;
 host.replaceChildren();
 var all=makeButton("Todos os NPCs · "+npcs.length,function(){
  activeFolder="";clearSelection();renderFolders();applyFilters();syncSelection();
 },"npc-folder-select npc-folder-all");
 all.setAttribute("aria-pressed",activeFolder===""?"true":"false");
 host.append(all);
 folders.forEach(function(folder){
  var count=npcs.filter(function(npc){return Array.isArray(npc.pastas)&&npc.pastas.indexOf(folder.id)>=0;}).length;
  var card=document.createElement("article");card.className="npc-folder-card"+(activeFolder===folder.id?" active":"");card.style.setProperty("--folder-color",folder.cor);
  var open=makeButton("▰  "+folder.nome,function(){
   activeFolder=folder.id;clearSelection();renderFolders();applyFilters();syncSelection();
  },"npc-folder-select");
  open.setAttribute("aria-pressed",activeFolder===folder.id?"true":"false");
  var badge=document.createElement("small");badge.textContent=String(count);open.append(badge);
  var actions=document.createElement("div");actions.className="npc-folder-actions";
  actions.append(makeButton("Editar",function(){openFolderDialog(folder);},"npc-folder-action"));
  actions.append(makeButton("Excluir",function(){deleteFolder(folder.id);},"npc-folder-action danger"));
  card.append(open,actions);host.append(card);
 });
 if(!folders.length){
  var empty=document.createElement("p");empty.className="npc-folder-empty";
  empty.textContent="Crie pastas para separar NPCs por região, facção, grupo ou importância.";
  host.append(empty);
 }
}
function openFolderDialog(folder){
 byId("npc-folder-id").value=folder?folder.id:"";
 byId("npc-folder-name").value=folder?folder.nome:"";
 byId("npc-folder-color").value=folder?folder.cor:"#a7834b";
 byId("npc-folder-dialog-title").textContent=folder?"Editar pasta":"Nova pasta";
 if(!byId("npc-folder-dialog").open)byId("npc-folder-dialog").showModal();
}
function deleteFolder(id){
 var folder=folders.find(function(item){return item.id===id;});if(!folder)return;
 if(!confirm("Excluir a pasta \""+folder.nome+"\"? Os NPCs não serão excluídos; apenas perderão essa classificação."))return;
 var oldFolders=folders.slice();
 var oldAssignments=npcs.map(function(npc){return {id:npc.id,pastas:Array.isArray(npc.pastas)?npc.pastas.slice():[]};});
 folders=folders.filter(function(item){return item.id!==id;});
 npcs.forEach(function(npc){npc.pastas=(Array.isArray(npc.pastas)?npc.pastas:[]).filter(function(folderId){return folderId!==id;});});
 if(!saveFolders()){
  folders=oldFolders;
  npcs.forEach(function(npc){var old=oldAssignments.find(function(item){return item.id===npc.id;});if(old)npc.pastas=old.pastas;});
  return;
 }
 if(typeof salvarNpcs==="function"&&!salvarNpcs()){
  folders=oldFolders;
  npcs.forEach(function(npc){var old=oldAssignments.find(function(item){return item.id===npc.id;});if(old)npc.pastas=old.pastas;});
  saveFolders();return;
 }
 if(activeFolder===id)activeFolder="";
 clearSelection();refreshLibrary();
}
function bindFolderDialog(){
 var form=byId("npc-folder-form"),dialog=byId("npc-folder-dialog");
 if(!form||form.dataset.bound==="1")return;
 form.dataset.bound="1";
 byId("npc-folder-create").addEventListener("click",function(){openFolderDialog(null);});
 byId("npc-folder-close").addEventListener("click",function(){dialog.close();});
 byId("npc-folder-cancel").addEventListener("click",function(){dialog.close();});
 form.addEventListener("submit",function(event){
  event.preventDefault();
  var id=byId("npc-folder-id").value;
  var nome=byId("npc-folder-name").value.trim();
  var cor=byId("npc-folder-color").value;
  if(!nome)return;
  if(folders.some(function(folder){return folder.id!==id&&folder.nome.toLocaleLowerCase("pt-BR")===nome.toLocaleLowerCase("pt-BR");})){
   alert("Já existe uma pasta com esse nome.");return;
  }
  var previous=folders.slice();
  if(id){
   var current=folders.find(function(folder){return folder.id===id;});
   if(current){current.nome=nome;current.cor=cor;}
  }else{
   folders.push({id:"folder-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),nome:nome,cor:cor});
  }
  if(!saveFolders()){folders=previous;return;}
  dialog.close();renderFolders();updateBulkBar();applyFilters();
 });
}
function buildExtraFilters(){
 var tools=byId("npc-manager-state-tools");if(!tools)return;
 var search=byId("npc-manager-search");
 if(search){
  search.placeholder="Nome, localidade, função, espécie ou relação...";
  search.setAttribute("aria-label","Pesquisar NPCs por nome, localidade, função, espécie ou relação");
  if(search.dataset.libraryBound!=="1"){
   search.dataset.libraryBound="1";search.addEventListener("input",applyFilters);
  }
 }
 var filters=tools.querySelector(".npc-manager-state-filters");
 if(filters&&filters.dataset.libraryBound!=="1"){
  filters.dataset.libraryBound="1";
  filters.addEventListener("click",function(){applyFilters();});
 }
 var extra=tools.querySelector(".npc-manager-extra-filters");
 if(!extra){extra=document.createElement("div");extra.className="npc-manager-extra-filters";tools.append(extra);}
 function selectFilter(id,label,options){
  var select=byId(id);if(select)return select;
  select=document.createElement("select");select.id=id;select.className="npc-manager-filter-select";select.setAttribute("aria-label",label);
  options.forEach(function(pair){var option=document.createElement("option");option.value=pair[0];option.textContent=pair[1];select.append(option);});
  select.addEventListener("change",applyFilters);return select;
 }
 var relation=selectFilter("npc-manager-relation","Filtrar NPCs por relação",[["todos","Todas as relações"],["aliado","Aliados"],["inimigo","Inimigos"],["neutro","Neutros"]]);
 var nature=selectFilter("npc-manager-nature","Filtrar NPCs por natureza",[["todas","Todas as naturezas"],["humanoide","Humanoides"],["criatura","Criaturas"],["nao-definido","Não definida"]]);
 extra.replaceChildren(relation,nature);
}
function buildBulkBar(){
 var host=byId("npc-manager-bulkbar"),list=byId("npc-lista");
 if(!host){
  host=document.createElement("section");host.id="npc-manager-bulkbar";host.className="npc-manager-bulkbar";host.setAttribute("aria-label","Ações em lote");
  list.parentElement.insertBefore(host,list);
 }
 if(host.dataset.bound==="1")return;
 host.dataset.bound="1";
 var selectLabel=document.createElement("label");selectLabel.className="npc-bulk-select-all";
 var all=document.createElement("input");all.type="checkbox";all.id="npc-select-visible";
 var allText=document.createElement("span");allText.textContent="Selecionar visíveis";selectLabel.append(all,allText);
 var count=document.createElement("strong");count.id="npc-selected-count";count.className="npc-selected-count";count.textContent="0 selecionados";
 var folder=document.createElement("select");folder.id="npc-bulk-folder";folder.setAttribute("aria-label","Pasta de destino dos NPCs selecionados");
 var actions=document.createElement("div");actions.className="npc-bulk-actions";
 function action(id,label,handler,cls){
  var button=makeButton(label,handler,"npc-bulk-button "+(cls||""));button.id=id;actions.append(button);return button;
 }
 action("npc-bulk-scene","Colocar em cena",function(){bulkStatus("scene");});
 action("npc-bulk-session","Incluir na sessão",function(){bulkStatus("session");});
 action("npc-bulk-archive","Arquivar",function(){bulkStatus("archive");},"warning");
 action("npc-bulk-add-folder","Adicionar à pasta",bulkAddFolder);
 action("npc-bulk-remove-folder","Remover desta pasta",bulkRemoveFolder);
 action("npc-bulk-delete","Excluir selecionados",bulkDelete,"danger");
 host.append(selectLabel,count,folder,actions);
 all.addEventListener("change",function(){
  Array.from(list.querySelectorAll(".npc-list-item:not([hidden])")).forEach(function(item){
   if(all.checked)selectedIds.add(item.dataset.npcId);else selectedIds.delete(item.dataset.npcId);
  });
  syncSelection();
 });
}
function updateBulkBar(){
 var host=byId("npc-manager-bulkbar");if(!host)return;
 var count=byId("npc-selected-count"),folder=byId("npc-bulk-folder"),all=byId("npc-select-visible"),selected=selectedNpcs();
 if(count)count.textContent=selected.length+" selecionado(s)";
 if(folder){
  var previous=folder.value;folder.replaceChildren();
  var placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="Adicionar a uma pasta...";folder.append(placeholder);
  folders.forEach(function(item){var option=document.createElement("option");option.value=item.id;option.textContent=item.nome;folder.append(option);});
  folder.value=folders.some(function(item){return item.id===previous;})?previous:"";
  folder.disabled=!selected.length||!folders.length;
 }
 ["npc-bulk-scene","npc-bulk-session","npc-bulk-archive","npc-bulk-add-folder","npc-bulk-remove-folder","npc-bulk-delete"].forEach(function(id){
  var button=byId(id);if(button)button.disabled=!selected.length;
 });
 var remove=byId("npc-bulk-remove-folder");if(remove)remove.disabled=!selected.length||!activeFolder;
 if(all){
  var visible=Array.from(byId("npc-lista").querySelectorAll(".npc-list-item:not([hidden])"));
  var chosen=visible.filter(function(item){return selectedIds.has(item.dataset.npcId);}).length;
  all.checked=visible.length>0&&chosen===visible.length;all.indeterminate=chosen>0&&chosen<visible.length;all.disabled=!visible.length;
 }
}
function syncSelection(){
 var list=byId("npc-lista");if(!list)return;
 Array.from(list.querySelectorAll(".npc-list-item")).forEach(function(item){
  var checked=selectedIds.has(item.dataset.npcId),box=item.querySelector(".npc-list-select");
  if(box)box.checked=checked;
  item.classList.toggle("selected",checked);
 });
 updateBulkBar();
}
function applyFilters(){
 var list=byId("npc-lista");if(!list)return;
 var search=byId("npc-manager-search"),query=search?search.value.trim().toLocaleLowerCase("pt-BR"):"";
 var relation=byId("npc-manager-relation"),nature=byId("npc-manager-nature");
 var rel=relation?relation.value:"todos",nat=nature?nature.value:"todas";
 var stateTools=byId("npc-manager-state-tools");
 var active=stateTools&&stateTools.querySelector("[data-npc-manager-filter].active");
 var stateFilter=active?active.dataset.npcManagerFilter:"todos";
 var scoped=npcs.filter(function(npc){return !activeFolder||(Array.isArray(npc.pastas)&&npc.pastas.indexOf(activeFolder)>=0);});
 Array.from(list.querySelectorAll(".npc-list-item")).forEach(function(item){
  var npc=npcs.find(function(entry){return entry.id===item.dataset.npcId;});if(!npc)return;
  var stateOk=stateFilter==="todos"||stateOf(npc)===stateFilter;
  var relationOk=rel==="todos"||npc.relacao===rel;
  var natureOk=nat==="todas"||npc.natureza===nat;
  var folderOk=!activeFolder&&(true)||activeFolder&&(Array.isArray(npc.pastas)&&npc.pastas.indexOf(activeFolder)>=0);
  var text=(item.dataset.npcSearch||"").toLocaleLowerCase("pt-BR");
  item.hidden=!(stateOk&&relationOk&&natureOk&&folderOk&&(!query||text.indexOf(query)>=0));
 });
 var visible=list.querySelectorAll(".npc-list-item:not([hidden])").length;
 var counter=byId("npc-manager-visible-count");if(counter)counter.textContent=visible+" de "+scoped.length+" NPCs";
 updateBulkBar();
}
function decorateList(){
 var host=byId("npc-lista");if(!host)return;
 Array.from(host.querySelectorAll(".npc-list-item")).forEach(function(item){
  var id=item.dataset.npcId,npc=npcs.find(function(entry){return entry.id===id;});if(!npc)return;
  var metaText=[npc.especie,npc.funcao,npc.origem,npc.cidade].filter(Boolean).join(" · ");
  var avatar=document.createElement("span");avatar.className="npc-list-avatar";
  if(npc.avatarData){var image=document.createElement("img");image.src=npc.avatarData;image.alt="";avatar.append(image);}
  else avatar.textContent=avatarFor(npc);
  var checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.className="npc-list-select";checkbox.checked=selectedIds.has(id);checkbox.setAttribute("aria-label","Selecionar "+npc.nome);
  checkbox.addEventListener("click",function(event){event.stopPropagation();});
  checkbox.addEventListener("change",function(){
   if(checkbox.checked)selectedIds.add(id);else selectedIds.delete(id);
   item.classList.toggle("selected",checkbox.checked);updateBulkBar();
  });
  var identity=document.createElement("div");identity.className="npc-list-identity";
  var title=document.createElement("strong");title.textContent=npc.nome;
  var meta=document.createElement("small");meta.textContent=metaText||({aliado:"Aliado",inimigo:"Inimigo",neutro:"Neutro"})[npc.relacao]||"NPC";
  identity.append(title,meta);
  var state=stateOf(npc),label=state==="combate"?"Em combate":state==="cena"?"Em cena":state==="arquivado"?"Arquivado":"";
  if(label){
   var status=document.createElement("span");status.className="npc-list-state "+(state==="combate"?"in-combat":state==="cena"?"in-scene":state==="arquivado"?"is-archived":"");status.textContent=label;identity.append(status);
  }
  item.dataset.npcState=state;item.dataset.npcRelation=npc.relacao||"neutro";item.dataset.npcNature=npc.natureza||"nao-definido";
  item.dataset.npcSearch=[npc.nome,npc.especie,npc.funcao,npc.relacao,npc.natureza,npc.origem,npc.cidade,state].filter(Boolean).join(" ").toLocaleLowerCase("pt-BR");
  item.replaceChildren(checkbox,avatar,identity);
  item.classList.toggle("selected",selectedIds.has(id));
  item.tabIndex=0;item.setAttribute("role","button");item.setAttribute("aria-label","Abrir ficha de "+npc.nome);
  item.onclick=function(event){
   if(event.target.closest("input,button,select,label"))return;
   preencherEditorNpc(npc);
  };
  item.onkeydown=function(event){
   if(event.target!==item)return;
   if(event.key==="Enter"||event.key===" "){event.preventDefault();preencherEditorNpc(npc);}
  };
 });
}
function bulkStatus(action){
 var selected=selectedNpcs();if(!selected.length)return;
 var old=selected.map(function(npc){return {id:npc.id,emCena:!!npc.emCena,arquivado:!!npc.arquivado};});
 var changed=0,blocked=0;
 selected.forEach(function(npc){
  if(npc.emCombate){blocked++;return;}
  if(action==="scene"&&(!npc.emCena||npc.arquivado)){npc.emCena=true;npc.arquivado=false;changed++;}
  else if(action==="session"&&npc.arquivado){npc.emCena=false;npc.arquivado=false;changed++;}
  else if(action==="archive"&&!npc.arquivado){npc.emCena=false;npc.arquivado=true;changed++;}
 });
 if(!changed){notify("Nenhum NPC precisava dessa alteração.", "info");return;}
 if(!salvarNpcs()){
  old.forEach(function(entry){var npc=npcs.find(function(n){return n.id===entry.id;});if(npc){npc.emCena=entry.emCena;npc.arquivado=entry.arquivado;}});
  return;
 }
 clearSelection();refreshLibrary();
 notify(changed+" NPC(s) atualizado(s)."+(blocked?" "+blocked+" em combate foram ignorados.":""),"info");
}
function bulkAddFolder(){
 var id=byId("npc-bulk-folder").value,folder=folders.find(function(item){return item.id===id;});
 if(!folder){notify("Escolha uma pasta antes de adicionar os NPCs.","info");return;}
 var selected=selectedNpcs(),old=selected.map(function(npc){return {id:npc.id,pastas:Array.isArray(npc.pastas)?npc.pastas.slice():[]};});
 selected.forEach(function(npc){npc.pastas=Array.isArray(npc.pastas)?npc.pastas:[];if(npc.pastas.indexOf(id)<0)npc.pastas.push(id);});
 if(!salvarNpcs()){
  old.forEach(function(entry){var npc=npcs.find(function(n){return n.id===entry.id;});if(npc)npc.pastas=entry.pastas;});return;
 }
 clearSelection();refreshLibrary();notify(selected.length+" NPC(s) adicionados à pasta "+folder.nome+".");
}
function bulkRemoveFolder(){
 if(!activeFolder)return;
 var selected=selectedNpcs(),old=selected.map(function(npc){return {id:npc.id,pastas:Array.isArray(npc.pastas)?npc.pastas.slice():[]};});
 selected.forEach(function(npc){npc.pastas=(Array.isArray(npc.pastas)?npc.pastas:[]).filter(function(id){return id!==activeFolder;});});
 if(!salvarNpcs()){
  old.forEach(function(entry){var npc=npcs.find(function(n){return n.id===entry.id;});if(npc)npc.pastas=entry.pastas;});return;
 }
 clearSelection();refreshLibrary();notify(selected.length+" NPC(s) removidos desta pasta.");
}
function bulkDelete(){
 var selected=selectedNpcs();if(!selected.length)return;
 var eligible=selected.filter(function(npc){return !npc.emCombate;}),blocked=selected.length-eligible.length;
 if(!eligible.length){notify("Remova os NPCs da iniciativa antes de excluí-los.","info");return;}
 if(!confirm("Excluir "+eligible.length+" NPC(s) selecionado(s)? Essa ação não pode ser desfeita."))return;
 var ids=new Set(eligible.map(function(npc){return npc.id;}));
 var previous=npcs;
 npcs=npcs.filter(function(npc){return !ids.has(npc.id);});
 if(!salvarNpcs()){npcs=previous;return;}
 if(eligible.some(function(npc){return byId("npc-id").value===npc.id;}))limparNpc();
 clearSelection();refreshLibrary();
 notify(eligible.length+" NPC(s) excluídos."+(blocked?" "+blocked+" em combate permaneceram protegidos.":""),"info");
}
function notify(message,kind){
 if(window.mostrarAvisoMesa)window.mostrarAvisoMesa(message,kind||"info");
 else console.info(message);
}
var baseListNpc= listarNpcs;
listarNpcs=function(){
 baseListNpc();
 buildExtraFilters();
 buildBulkBar();
 decorateList();
 applyFilters();
 syncSelection();
};
bindFolderDialog();
renderFolders();
listarNpcs();
})();