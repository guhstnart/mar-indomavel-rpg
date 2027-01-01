/* Biblioteca de NPCs: pastas, pesquisa, seleção múltipla e estados da sessão. */
(function(){
"use strict";
var FOLDERS_KEY="mi_mestre_npc_pastas_v1";
var folders=[];
var activeFolder="";
var selectedIds=new Set();
var COMBAT_HIERARCHY={
 figurante:{label:"Figurante",search:"figurante ambientação cenário pedestre guarda portão"},
 lacaio:{label:"Lacaio (Minion)",search:"lacaio minion inimigo fraco bando dano acerto"},
 comum:{label:"Comum (Soldado)",search:"comum soldado inimigo padrão ficha básica"},
 elite:{label:"Elite (Veterano)",search:"elite veterano vida habilidade especial equipamento"},
 subchefe:{label:"Sub-chefe (Tenente / Mini-Boss)",search:"sub-chefe subchefe tenente mini-boss mini boss líder guardião"},
 chefe:{label:"Chefe (Boss)",search:"chefe boss masmorra arco fases ações extras"},
 calamidade:{label:"Calamidade (Lendário / World Boss)",search:"calamidade lendário world boss entidade colossal ritual fraqueza fuga"}
};
var NARRATIVE_HIERARCHY={
 servico:{label:"Serviço (Mercador / Ferreiro)",search:"serviço servico mercador ferreiro vende itens cura boatos"},
 contato:{label:"Contato (Informante / Contratante)",search:"contato informante contratante missão missões pistas investigação"},
 apoio:{label:"Apoio (Escudeiro / Mascote)",search:"apoio escudeiro mascote viagem testes bônus bonus"},
 parceiro:{label:"Parceiro (Aliado)",search:"parceiro aliado luta ficha simplificada"},
 patrono:{label:"Patrono (Mentor)",search:"patrono mentor treina financia protege"},
 rival:{label:"Rival (Nêmesis)",search:"rival nêmesis nemesis competidor inimigo pessoal"},
 antagonista:{label:"Antagonista (Vilão Principal / BBEG)",search:"antagonista vilão principal bbeg cérebro campanha"}
};
function hierarchySearch(npc){
 var combat=COMBAT_HIERARCHY[npc.hierarquiaCombate],narrative=NARRATIVE_HIERARCHY[npc.hierarquiaNarrativa];
 return [npc.hierarquiaCombate,combat&&combat.label,combat&&combat.search,npc.hierarquiaNarrativa,narrative&&narrative.label,narrative&&narrative.search].filter(Boolean).join(" ");
}
try{
 var raw=JSON.parse(localStorage.getItem(FOLDERS_KEY)||"[]");
 if(Array.isArray(raw))folders=raw.filter(function(f){return f&&f.id&&f.nome;}).map(function(f){return {id:String(f.id),nome:String(f.nome),cor:/^#[0-9a-f]{6}$/i.test(f.cor||"")?f.cor:"#a7834b"};});
}catch(error){folders=[];}
function byId(id){return document.getElementById(id);}
function makeButton(label,handler,cls){
 var button=document.createElement("button");button.type="button";button.textContent=label;button.className=cls||"";button.addEventListener("click",handler);return button;
}
function saveFolders(){
 try{localStorage.setItem(FOLDERS_KEY,JSON.stringify(folders));window.miQueueNpcCloudSave?.("folders");return true;}
 catch(error){alert("Não foi possível salvar as pastas neste navegador.");return false;}
}
function isInBattle(npc){
 return !!(npc&&(npc.emCombate||(window.MI_COMBAT_API&&window.MI_COMBAT_API.isNpcInBattle(npc.id))));
}
function stateOf(npc){
 return isInBattle(npc)?"combate":npc.arquivado?"arquivado":npc.emCena?"cena":"guardado";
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
  search.placeholder="Nome, função, espécie, ameaça, papel narrativo ou origem...";
  search.setAttribute("aria-label","Pesquisar NPCs por nome, função, espécie, hierarquia de combate ou narrativa, origem e localidade");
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
 var combat=selectFilter("npc-manager-combat-hierarchy","Filtrar NPCs por hierarquia de combate",[["todas","Todas as ameaças"],["figurante","Figurante"],["lacaio","Lacaio (Minion)"],["comum","Comum (Soldado)"],["elite","Elite (Veterano)"],["subchefe","Sub-chefe"],["chefe","Chefe (Boss)"],["calamidade","Calamidade"]]);
 var narrative=selectFilter("npc-manager-narrative-hierarchy","Filtrar NPCs por hierarquia narrativa",[["todas","Todos os papéis"],["servico","Serviço"],["contato","Contato"],["apoio","Apoio"],["parceiro","Parceiro"],["patrono","Patrono"],["rival","Rival"],["antagonista","Antagonista"]]);
 extra.replaceChildren(relation,nature,combat,narrative);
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
 action("npc-bulk-remove-combat","Retirar da iniciativa",bulkRemoveFromInitiative,"warning");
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
 var selectedInBattle=selected.filter(isInBattle).length;
 ["npc-bulk-scene","npc-bulk-session","npc-bulk-archive","npc-bulk-delete"].forEach(function(id){
  var button=byId(id);if(button)button.disabled=!selected.length||selectedInBattle>0;
 });
 ["npc-bulk-add-folder","npc-bulk-remove-folder"].forEach(function(id){
  var button=byId(id);if(button)button.disabled=!selected.length;
 });
 var removeCombat=byId("npc-bulk-remove-combat");if(removeCombat)removeCombat.disabled=!selectedInBattle;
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
 var combat=byId("npc-manager-combat-hierarchy"),narrative=byId("npc-manager-narrative-hierarchy");
 var rel=relation?relation.value:"todos",nat=nature?nature.value:"todas";
 var combatValue=combat?combat.value:"todas",narrativeValue=narrative?narrative.value:"todas";
 var stateTools=byId("npc-manager-state-tools");
 var active=stateTools&&stateTools.querySelector("[data-npc-manager-filter].active");
 var stateFilter=active?active.dataset.npcManagerFilter:"todos";
 var scoped=npcs.filter(function(npc){return !activeFolder||(Array.isArray(npc.pastas)&&npc.pastas.indexOf(activeFolder)>=0);});
 Array.from(list.querySelectorAll(".npc-list-item")).forEach(function(item){
  var npc=npcs.find(function(entry){return entry.id===item.dataset.npcId;});if(!npc)return;
  var stateOk=stateFilter==="todos"||stateOf(npc)===stateFilter;
  var relationOk=rel==="todos"||npc.relacao===rel;
  var natureOk=nat==="todas"||npc.natureza===nat;
  var combatOk=combatValue==="todas"||npc.hierarquiaCombate===combatValue;
  var narrativeOk=narrativeValue==="todas"||npc.hierarquiaNarrativa===narrativeValue;
  var folderOk=!activeFolder&&(true)||activeFolder&&(Array.isArray(npc.pastas)&&npc.pastas.indexOf(activeFolder)>=0);
  var text=(item.dataset.npcSearch||"").toLocaleLowerCase("pt-BR");
  item.hidden=!(stateOk&&relationOk&&natureOk&&combatOk&&narrativeOk&&folderOk&&(!query||text.indexOf(query)>=0));
 });
 var visible=list.querySelectorAll(".npc-list-item:not([hidden])").length;
 var counter=byId("npc-manager-visible-count");if(counter)counter.textContent=visible+" de "+scoped.length+" NPCs";
 updateBulkBar();
}
function decorateList(){
 var host=byId("npc-lista");if(!host)return;
 Array.from(host.querySelectorAll(".npc-list-item")).forEach(function(item){
  var id=item.dataset.npcId,npc=npcs.find(function(entry){return entry.id===id;});if(!npc)return;
  var avatar=document.createElement("span");avatar.className="npc-list-avatar";
  if(npc.avatarData){var image=document.createElement("img");image.src=npc.avatarData;image.alt="";avatar.append(image);}
  else avatar.textContent=avatarFor(npc);
  var selectHit=document.createElement("label");selectHit.className="npc-list-select-hit";selectHit.title="Selecionar "+npc.nome;
  var checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.className="npc-list-select";checkbox.checked=selectedIds.has(id);checkbox.setAttribute("aria-label","Selecionar "+npc.nome);
  checkbox.addEventListener("click",function(event){event.stopPropagation();});
  checkbox.addEventListener("change",function(){
   if(checkbox.checked)selectedIds.add(id);else selectedIds.delete(id);
   item.classList.toggle("selected",checkbox.checked);updateBulkBar();
  });
  selectHit.append(checkbox);
  var identity=document.createElement("div");identity.className="npc-list-identity";
  var title=document.createElement("strong");title.textContent=npc.nome;identity.append(title);
  var traits=document.createElement("div");traits.className="npc-list-traits";
  var relationNames={aliado:"Aliado",inimigo:"Inimigo",neutro:"Neutro"};
  var natureNames={humanoide:"Humanoide",criatura:"Criatura","nao-definido":"Natureza não definida"};
  var relation=document.createElement("span");relation.className="npc-list-trait relation-"+(npc.relacao||"neutro");relation.textContent=relationNames[npc.relacao]||"Neutro";
  var nature=document.createElement("span");nature.className="npc-list-trait";nature.textContent=natureNames[npc.natureza]||"Natureza não definida";
  traits.append(relation,nature);
  if(npc.hierarquiaCombate&&COMBAT_HIERARCHY[npc.hierarquiaCombate]){var threat=document.createElement("span");threat.className="npc-list-trait hierarchy-combat";threat.textContent="Ameaça · "+COMBAT_HIERARCHY[npc.hierarquiaCombate].label.split(" (")[0];threat.title=COMBAT_HIERARCHY[npc.hierarquiaCombate].label;traits.append(threat);}
  if(npc.hierarquiaNarrativa&&NARRATIVE_HIERARCHY[npc.hierarquiaNarrativa]){var role=document.createElement("span");role.className="npc-list-trait hierarchy-narrative";role.textContent="Narrativa · "+NARRATIVE_HIERARCHY[npc.hierarquiaNarrativa].label.split(" (")[0];role.title=NARRATIVE_HIERARCHY[npc.hierarquiaNarrativa].label;traits.append(role);}
  identity.append(traits);
  var details=[npc.especie,npc.funcao].filter(Boolean).join(" · ");
  if(details){var detail=document.createElement("small");detail.className="npc-list-detail";detail.textContent=details;identity.append(detail);}
  var location=[npc.origem?"Origem: "+npc.origem:"",npc.cidade?"Local: "+npc.cidade:""].filter(Boolean).join(" · ");
  if(location){var place=document.createElement("small");place.className="npc-list-detail npc-list-location";place.textContent=location;identity.append(place);}
  var state=stateOf(npc),label=state==="combate"?"Em combate":state==="cena"?"Em cena":state==="arquivado"?"Arquivado":"Guardado nesta sessão";
  var status=document.createElement("span");status.className="npc-list-state "+(state==="combate"?"in-combat":state==="cena"?"in-scene":state==="arquivado"?"is-archived":"is-stored");status.textContent=label;identity.append(status);
  item.dataset.npcState=state;item.dataset.npcRelation=npc.relacao||"neutro";item.dataset.npcNature=npc.natureza||"nao-definido";
  item.dataset.npcSearch=[npc.nome,npc.especie,npc.funcao,npc.relacao,npc.natureza,npc.origem,npc.cidade,state,hierarchySearch(npc)].filter(Boolean).join(" ").toLocaleLowerCase("pt-BR");
  item.replaceChildren(selectHit,avatar,identity);
  item.classList.toggle("selected",selectedIds.has(id));
  item.setAttribute("role","group");item.setAttribute("aria-label","NPC "+npc.nome);
  item.onclick=function(event){
   if(event.target.closest("input,button,select,label,a"))return;
   abrirEditorNpc(npc.id);
  };
 });
}
function bulkStatus(action){
 var selected=selectedNpcs();if(!selected.length)return;
 var old=selected.map(function(npc){return {id:npc.id,emCena:!!npc.emCena,arquivado:!!npc.arquivado};});
 var changed=0,blocked=0;
 selected.forEach(function(npc){
  if(isInBattle(npc)){blocked++;return;}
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
function bulkRemoveFromInitiative(){
 var selected=selectedNpcs();if(!selected.length)return;
 var api=window.MI_COMBAT_API;
 if(!api){notify("O sistema de combate ainda não está disponível.","info");return;}
 var count=api.removeNpcsFromBattle(selected.map(function(npc){return npc.id;}));
 clearSelection();refreshLibrary();
 if(!count)notify("Nenhum NPC selecionado estava na iniciativa ou precisava de recuperação.","info");
}
function bulkDelete(){
 var selected=selectedNpcs();if(!selected.length)return;
 var eligible=selected.filter(function(npc){return !isInBattle(npc);}),blocked=selected.length-eligible.length;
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
if(window.MI_COMBAT_API&&window.MI_COMBAT_API.reconcileNpcStates)window.MI_COMBAT_API.reconcileNpcStates();
bindFolderDialog();
renderFolders();
listarNpcs();
window.MI_NPC_LIBRARY_API={
 getFolders:function(){return folders.map(function(folder){return {id:folder.id,nome:folder.nome,cor:folder.cor};});},
 applyFoldersFromCloud:function(items){
  folders=(Array.isArray(items)?items:[]).filter(function(folder){return folder&&folder.id&&folder.nome;}).map(function(folder){return {id:String(folder.id),nome:String(folder.nome),cor:/^#[0-9a-f]{6}$/i.test(folder.cor||"")?folder.cor:"#a7834b"};});
  try{localStorage.setItem(FOLDERS_KEY,JSON.stringify(folders));}catch(error){console.warn("Não foi possível atualizar cópia local das pastas.",error);}
  if(activeFolder&&!folders.some(function(folder){return folder.id===activeFolder;}))activeFolder="";
  renderFolders();updateBulkBar();applyFilters();
 }
};
document.dispatchEvent(new Event("mi:npc-library-ready"));

var miNpcLibraryPolish=document.createElement("style");
miNpcLibraryPolish.id="mi-npc-library-polish";
miNpcLibraryPolish.textContent="\n/* Polimento do compêndio: biblioteca em largura total e ficha sob demanda. */\n.npc-manager{\n width:min(1380px,98vw);max-width:1380px;max-height:94vh;\n padding:0;overflow:auto;scrollbar-gutter:stable;\n background:linear-gradient(150deg,#171113,#0e0b0c 78%);\n border:1px solid #8e633d;box-shadow:0 24px 90px #000c;\n}\n.npc-manager-head{position:sticky;top:0;z-index:20;padding:17px 22px;background:linear-gradient(110deg,#30191f,#171113 72%);backdrop-filter:blur(14px)}\n.npc-manager-library{display:block;min-width:0;padding:18px 22px 24px}\n.npc-manager-side{display:block;width:100%;max-width:none;max-height:none;overflow:visible;padding:0;border:0;background:none}\n.npc-manager-library .npc-side-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 12px;font-size:15px}\n.npc-manager-library .npc-side-heading>strong{font:20px Georgia,serif;color:#f0e2cd}\n.npc-manager-library .npc-side-heading>button{min-height:39px;padding:8px 14px;font-size:13px}\n.npc-manager-state-tools{display:grid;grid-template-columns:minmax(240px,1.35fr) minmax(0,1.8fr);gap:9px 12px;align-items:center;margin:0 0 11px}\n.npc-manager-search{width:100%;min-height:43px;padding:10px 13px;font-size:13px}\n.npc-manager-state-filters{display:flex;flex-wrap:wrap;gap:7px}\n.npc-manager-state-filter{min-height:37px;padding:7px 11px;font-size:12px}\n.npc-manager-extra-filters{grid-column:1/-1;display:flex;gap:8px}\n.npc-manager-filter-select{min-width:170px;max-width:230px;min-height:37px}\n.npc-manager-visible-count{grid-column:1/-1;margin-top:-3px}\n.npc-manager-bulkbar{\n display:flex;flex-wrap:wrap;align-items:center;gap:10px;\n margin:0 0 13px;padding:11px 12px;\n border:1px solid #a7834b55;border-radius:11px;\n background:linear-gradient(110deg,#1b1416,#100c0e);\n}\n.npc-bulk-select-all{\n display:inline-flex;align-items:center;gap:10px;min-height:42px;\n padding:7px 12px;border:1px solid #a7834b66;border-radius:9px;\n background:#a7834b12;color:#f0dfc0;font-size:13px;font-weight:750;\n cursor:pointer;user-select:none;\n}\n.npc-bulk-select-all:hover{background:#a7834b22;border-color:#d0a15e}\n.npc-selected-count{font-size:13px;padding:0 4px}\n.npc-manager-bulkbar select{min-width:190px;min-height:39px;font-size:12px}\n.npc-bulk-actions{display:flex;flex-wrap:wrap;gap:7px}\n.npc-bulk-button{min-height:36px;padding:7px 11px;font-size:12px;border-radius:8px}\n.npc-manager-list{\n display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,310px),1fr));\n gap:12px;align-items:stretch;\n}\n.npc-list-item{\n display:grid;grid-template-columns:42px 58px minmax(0,1fr);\n grid-template-areas:\"select avatar identity\";\n align-items:start;gap:10px;min-width:0;min-height:142px;\n padding:14px;border:1px solid #ffffff1c;border-left:3px solid #8e6b48;\n border-radius:12px;background:linear-gradient(145deg,#20171a,#120e10);\n cursor:pointer;transition:border-color .16s,background .16s,box-shadow .16s,transform .16s;\n}\n.npc-list-item:hover{transform:translateY(-1px);border-color:#b58c4d88;background:linear-gradient(145deg,#2a1c20,#171113);box-shadow:0 8px 22px #0004}\n.npc-list-item.selected{border-color:#d0a15e;border-left-color:#e0b86e;background:linear-gradient(135deg,#38251f,#1b1416);box-shadow:inset 3px 0 #d5a65d,0 5px 18px #0004}\n.npc-list-select-hit{grid-area:select;display:grid;place-items:center;min-width:40px;min-height:48px;margin:-3px;cursor:pointer}\n.npc-list-select{\n appearance:none;-webkit-appearance:none;position:relative;\n display:grid;place-items:center;width:25px;height:25px;margin:0;\n border:1.5px solid #a7834b;border-radius:7px;\n background:linear-gradient(145deg,#171113,#0b090a);\n cursor:pointer;transition:background .15s,border-color .15s,box-shadow .15s;\n}\n.npc-list-select:after{\n content:\"\";width:6px;height:11px;margin-top:-3px;\n border:solid #24170e;border-width:0 2.5px 2.5px 0;\n transform:rotate(45deg) scale(0);transition:transform .12s;\n}\n.npc-list-select:checked{background:linear-gradient(145deg,#e5c27c,#b58c4d);border-color:#f0d89c;box-shadow:0 0 0 3px #d5a65d22}\n.npc-list-select:checked:after{transform:rotate(45deg) scale(1)}\n.npc-list-select:focus-visible{outline:3px solid #f1d18a;outline-offset:3px}\n.npc-list-avatar{grid-area:avatar;width:58px;height:58px;border-radius:12px;font-size:25px}\n.npc-list-identity{grid-area:identity;display:grid;align-content:start;justify-items:start;gap:7px;min-width:0}\n.npc-list-identity>strong{font:20px/1.2 Georgia,serif;color:#f6e9df;overflow-wrap:anywhere;word-break:normal}\n.npc-list-traits{display:flex;flex-wrap:wrap;gap:6px}\n.npc-list-trait{display:inline-flex;align-items:center;min-height:23px;padding:3px 8px;border:1px solid #ffffff20;border-radius:20px;background:#ffffff08;color:#d8c9c5;font-size:10px;font-weight:750}\n.npc-list-trait.relation-aliado{color:#9ad8b0;border-color:#4d9b7077;background:#4d9b7020}\n.npc-list-trait.relation-inimigo{color:#ffabb1;border-color:#b63d4680;background:#b63d4620}\n.npc-list-trait.relation-neutro{color:#e7cd8d;border-color:#a8864380;background:#a8864320}\n.npc-list-detail{display:block;margin:0!important;color:#c1b3b1;font-size:12px;line-height:1.4;overflow-wrap:anywhere}\n.npc-list-location{color:#9f9293}\n.npc-list-state{display:inline-flex;align-items:center;min-height:23px;padding:3px 8px;border-radius:20px;font-size:10px;font-weight:800}\n.npc-list-state.is-stored{color:#dfc38d;border-color:#927144;background:#92714420}\n.npc-list-state.is-archived{color:#cbb9ec;border-color:#7960a5;background:#7960a522}\n.npc-list-open{min-height:31px;padding:5px 9px;border:1px solid #a7834b55;border-radius:7px;background:#a7834b13;color:#e9d09a;font-size:11px;font-weight:750}\n.npc-list-open:hover{background:#a7834b28;border-color:#d0a15e}\n.npc-empty-library{display:grid;justify-items:center;gap:8px;grid-column:1/-1;padding:32px;border:1px dashed #ffffff24;border-radius:12px;text-align:center;color:#b9abad}\n.npc-editor-dialog{\n width:min(1120px,96vw);max-width:1120px;max-height:94vh;padding:0;overflow:auto;\n border:1px solid #a7834b;background:linear-gradient(150deg,#1b1417,#100c0e);\n color:#f1e9e4;border-radius:15px;box-shadow:0 24px 90px #000c;\n}\n.npc-editor-dialog::backdrop{background:#000b;backdrop-filter:blur(3px)}\n.npc-editor-dialog>.npc-editor{display:block;min-width:0;padding:20px 24px 24px}\n.npc-editor-heading{position:sticky;top:-20px;z-index:8;padding:3px 0 14px;background:linear-gradient(180deg,#1b1417 80%,#1b141700);align-items:center}\n.npc-editor-heading-actions{display:flex;align-items:center;gap:10px}\n.npc-editor-heading-actions>button{width:38px;height:38px;padding:0;font-size:16px}\n.npc-editor-dialog .npc-form{max-width:none}\n.npc-editor-dialog .npc-form-section{min-width:0}\n@media(max-width:1000px){\n .npc-manager-state-tools{grid-template-columns:1fr}\n .npc-manager-extra-filters{grid-column:auto}\n .npc-manager-visible-count{grid-column:auto}\n}\n@media(max-width:700px){\n .npc-manager{width:100vw;max-width:100vw;max-height:96vh;border-radius:13px 13px 0 0}\n .npc-manager-head{padding:14px 15px}\n .npc-manager-folders{margin:10px 12px 0}\n .npc-manager-library{padding:13px 12px 18px}\n .npc-manager-state-filters{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n .npc-manager-state-filter{width:100%;min-height:39px}\n .npc-manager-extra-filters{display:grid;grid-template-columns:1fr 1fr}\n .npc-manager-filter-select{max-width:none;min-width:0;width:100%}\n .npc-manager-bulkbar{align-items:stretch;gap:8px}\n .npc-bulk-select-all{width:100%;justify-content:flex-start}\n .npc-manager-bulkbar select{width:100%;max-width:none}\n .npc-bulk-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}\n .npc-bulk-actions button{width:100%;min-height:39px}\n .npc-manager-list{grid-template-columns:1fr;gap:9px}\n .npc-list-item{grid-template-columns:38px 50px minmax(0,1fr);gap:8px;padding:12px;min-height:128px}\n .npc-list-avatar{width:50px;height:50px}\n .npc-list-identity>strong{font-size:18px}\n .npc-editor-dialog{width:100vw;max-width:100vw;max-height:96vh;border-radius:13px 13px 0 0}\n .npc-editor-dialog>.npc-editor{padding:15px 12px 20px}\n .npc-editor-heading{top:-15px}\n .npc-editor-heading h3{font-size:21px}\n}\n@media(max-width:420px){\n .npc-list-item{grid-template-columns:34px 44px minmax(0,1fr);gap:7px;padding:10px}\n .npc-list-avatar{width:44px;height:44px}\n .npc-list-identity>strong{font-size:16px}\n .npc-list-detail{font-size:11px}\n .npc-bulk-actions{grid-template-columns:1fr 1fr}\n .npc-editor-heading-actions{gap:6px}\n .npc-editor-heading-actions .npc-local-chip{font-size:9px}\n}\n";
miNpcLibraryPolish.textContent += ".npc-bulk-select-all input[type=checkbox]{appearance:none;-webkit-appearance:none;position:relative;display:grid;place-items:center;width:25px;height:25px;margin:0;border:1.5px solid #a7834b;border-radius:7px;background:linear-gradient(145deg,#171113,#0b090a);cursor:pointer;transition:background .15s,border-color .15s,box-shadow .15s}\n.npc-bulk-select-all input[type=checkbox]:after{content:\"\";width:6px;height:11px;margin-top:-3px;border:solid #24170e;border-width:0 2.5px 2.5px 0;transform:rotate(45deg) scale(0);transition:transform .12s}\n.npc-bulk-select-all input[type=checkbox]:checked{background:linear-gradient(145deg,#e5c27c,#b58c4d);border-color:#f0d89c;box-shadow:0 0 0 3px #d5a65d22}\n.npc-bulk-select-all input[type=checkbox]:checked:after{transform:rotate(45deg) scale(1)}\n.npc-bulk-select-all input[type=checkbox]:focus-visible{outline:3px solid #f1d18a;outline-offset:3px}";
document.head.append(miNpcLibraryPolish);
miNpcLibraryPolish.textContent += "\n.npc-list-item{grid-template-columns:44px 68px minmax(0,1fr);min-height:164px;gap:12px;padding:15px}\n.npc-list-avatar{width:68px;height:68px;font-size:27px;border-radius:13px}\n.npc-list-identity{gap:8px}\n.npc-list-identity>strong{font-size:22px;line-height:1.24}\n.npc-list-item:hover{box-shadow:0 10px 26px #0005}\n.npc-list-open{display:none!important}\n@media(max-width:700px){.npc-list-item{grid-template-columns:40px 56px minmax(0,1fr);min-height:146px;gap:9px;padding:13px}.npc-list-avatar{width:56px;height:56px}.npc-list-identity>strong{font-size:19px}}\n@media(max-width:420px){.npc-list-item{grid-template-columns:36px 50px minmax(0,1fr);min-height:136px;gap:8px;padding:11px}.npc-list-avatar{width:50px;height:50px}.npc-list-identity>strong{font-size:17px}}\n";

/* Refinamento 2: editor em duas colunas e superfícies em grafite naval. */
miNpcLibraryPolish.textContent += "\n.npc-manager{background:linear-gradient(150deg,#192630,#10171d 78%)}\n.npc-manager-head{background:linear-gradient(110deg,#202c36,#151e26 72%)}\n.npc-manager-bulkbar{background:linear-gradient(110deg,#1b2730,#111920)}\n.npc-list-item{background:linear-gradient(145deg,#202b34,#141c23)}\n.npc-list-item:hover{background:linear-gradient(145deg,#293640,#19232b)}\n.npc-list-item.selected{background:linear-gradient(135deg,#30362f,#1b252b)}\n.npc-editor-dialog{background:linear-gradient(150deg,#1a252e,#10171d)}\n.npc-editor-heading{background:linear-gradient(180deg,#1a252e 80%,#1a252e00)}\n.npc-editor-dialog .npc-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:\"identification resources\" \"attributes skills\" \"additional additional\" \"actions actions\";align-items:start;gap:12px}\n.npc-editor-dialog .npc-form-section{min-width:0;align-self:start;background:linear-gradient(145deg,#17232b,#111920);border-color:#2d3b46}\n#npc-identification-section{grid-area:identification}\n#npc-resources-section{grid-area:resources}\n#npc-attributes-section{grid-area:attributes}\n#npc-skills-section{grid-area:skills}\n#npc-additional-section{grid-area:additional}\n.npc-editor-dialog .npc-form-actions{grid-area:actions;display:flex;justify-content:flex-end;gap:9px}\n#npc-additional-section textarea{min-height:112px}\n@media(max-width:700px){.npc-editor-dialog .npc-form{grid-template-columns:minmax(0,1fr);grid-template-areas:\"identification\" \"resources\" \"attributes\" \"skills\" \"additional\" \"actions\";gap:10px}.npc-editor-dialog .npc-form-actions{justify-content:stretch}.npc-editor-dialog .npc-form-actions>*{flex:1}}";


/* Hierarquias de NPC: filtros, etiquetas e layout do editor. */
miNpcLibraryPolish.textContent += "\n.npc-manager-extra-filters{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}\n.npc-manager-filter-select{width:100%;min-width:0;max-width:none}\n.npc-list-trait.hierarchy-combat{color:#ffb0b7;border-color:#a9415277;background:#a9415222}\n.npc-list-trait.hierarchy-narrative{color:#c9b9f0;border-color:#7960a577;background:#7960a522}\n.npc-editor-dialog .npc-form{grid-template-areas:\"identification resources\" \"hierarchy hierarchy\" \"attributes skills\" \"additional additional\" \"actions actions\"}\n#npc-hierarchy-section{grid-area:hierarchy}\n.npc-hierarchy-guide{margin-top:10px;padding:9px 10px;border:1px solid #ffffff18;border-radius:8px;background:#0002}\n.npc-hierarchy-guide>summary{cursor:pointer;color:#e7ca8e;font-size:11px;font-weight:750}\n.npc-hierarchy-guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:10px}\n.npc-hierarchy-guide-grid section{min-width:0}\n.npc-hierarchy-guide-grid strong{display:block;color:#e7ca8e;font-size:11px;margin-bottom:5px}\n.npc-hierarchy-guide-grid ul{margin:0;padding-left:17px;color:#c9bebd;font-size:10px;line-height:1.5}\n.npc-hierarchy-guide-grid li+li{margin-top:4px}\n@media(max-width:700px){.npc-manager-extra-filters{grid-template-columns:repeat(2,minmax(0,1fr))}.npc-editor-dialog .npc-form{grid-template-areas:\"identification\" \"hierarchy\" \"resources\" \"attributes\" \"skills\" \"additional\" \"actions\"}.npc-hierarchy-guide-grid{grid-template-columns:1fr}}\n";

})();