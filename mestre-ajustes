// Ajustes de combate. Carregar depois de mestre-combate.js.
(function () {
  "use strict";
  const painel = document.getElementById("battle-panel"), corpo = document.getElementById("battle-body");
  if (!painel || !corpo) return;
  const palco = painel.parentElement, area = document.querySelector(".workspace");

  // 1) O redesenho não fecha mais o que você abriu nem apaga a quantidade digitada.
  const abertos = new Set(), digitado = new Map();
  let foco = null;
  const chaveDetalhe = d => [d.closest(".npc-combat-card")?.querySelector(".npc-card-name")?.textContent,
    d.querySelector(":scope > summary > span, :scope > summary > strong")?.textContent].join("|");
  const quantidade = e => e.target.matches?.('input[placeholder="Qtd."]');
  document.addEventListener("toggle", e => {
    const d = e.target;
    if (d.isConnected && d.closest("#battle-panel, #npcs-combate")) abertos[d.open ? "add" : "delete"](chaveDetalhe(d));
  }, true);
  document.addEventListener("input", e => {
    if (!quantidade(e)) return;
    foco = e.target.getAttribute("aria-label");
    digitado.set(foco, e.target.value);
  }, true);
  document.addEventListener("pointerdown", e => { if (!quantidade(e)) foco = null; }, true);
  // Depois de aplicar dano ou cura, o campo volta a ficar vazio.
  document.addEventListener("click", e => {
    const caixa = e.target.closest?.(".battle-resource-negative, .battle-resource-positive")?.closest(".battle-resource-fields");
    const campo = caixa?.querySelector('input[placeholder="Qtd."]');
    if (campo?.value) { digitado.delete(campo.getAttribute("aria-label")); foco = null; }
  }, true);

  // 2) Com combate ativo, o painel vai para o topo.
  function posicionar() {
    const ativo = !!corpo.querySelector(".battle-current-bar");
    if (ativo && area && painel.parentElement !== area) area.prepend(painel);
    else if (!ativo && painel.parentElement !== palco) palco.append(painel);
  }
  function restaurar() {
    posicionar();
    document.querySelectorAll("#battle-panel details, #npcs-combate details").forEach(d => {
      if (abertos.has(chaveDetalhe(d))) d.open = true;
    });
    painel.querySelectorAll('input[placeholder="Qtd."]').forEach(campo => {
      const chave = campo.getAttribute("aria-label");
      if (digitado.has(chave)) campo.value = digitado.get(chave);
      if (chave === foco && document.activeElement === document.body) campo.focus({ preventScroll: true });
    });
  }
  const observar = new MutationObserver(restaurar);
  [corpo, document.getElementById("npcs-combate")].forEach(no => no && observar.observe(no, { childList: true, subtree: true }));

  // 3) Sem o aviso "Comando acionado", que cobria a mensagem de verdade.
  botaoNpc = function (texto, acao, classe = "") {
    const b = el("button", texto, classe);
    b.type = "button";
    b.addEventListener("click", () => acao());
    return b;
  };
  renderNpcsCombate(); renderNpcsGuardados(); listarNpcs();
  posicionar();
})();

// Interface: uma única escala de tamanhos para toda a Mesa.
(function () {
  "use strict";
  const st = document.createElement("style");
  st.textContent = `:root{--alt:38px;--alt-p:32px;--alt-g:44px}
#app button,#app a.btn,dialog button,#login button{min-height:var(--alt)!important;padding:6px 14px!important;font:600 13px/1.25 "Segoe UI",system-ui,sans-serif!important;border-radius:8px!important}
#app input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),#app select,dialog input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),dialog select{min-height:var(--alt)!important;font-size:14px!important;border-radius:8px!important}
/* Quadrados: passos, ordem e fechar */
#app .battle-row-controls button,#app .npc-vital-controls button,#app .battle-resource-fields button,#app .npc-order-tools button,#npc-fechar,#npc-skill-close,.npc-order-tools button{width:36px!important;min-width:36px!important;height:36px!important;min-height:36px!important;padding:0!important;font-size:16px!important}
/* Etiquetas e ações secundárias */
#app .cond-manage-btn,#app .cond-condition-btn,#app .battle-effect-button,#app .battle-effect-tag,.battle-encounter-selected-chip,#app .npc-quiet-button{min-height:var(--alt-p)!important;padding:4px 10px!important;font-size:12px!important}
/* Ação principal do combate */
#app .battle-current-bar .battle-actions button{min-height:var(--alt-g)!important}
/* Dados: botões iguais em grade */
#app .gm-sidebar .dados{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
#app .gm-sidebar .dados button{min-width:0!important;padding:0!important}
#app .gm-sidebar .dados .livre{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px}
#app .gm-sidebar .dados .livre button{padding:0 12px!important}
#app .gm-sidebar .dados .livre input{width:100%;min-width:0}
/* Resumo dos NPCs mais baixo */
#app .npc-state-overview{gap:8px}#app .npc-state-card{padding:8px 12px}#app .npc-state-card small{display:none}
#app .acoes,#app .npc-card-actions{align-items:stretch}
@media(max-width:620px){:root{--alt:44px;--alt-p:40px}
#app .battle-row-controls button,#app .npc-vital-controls button,#app .battle-resource-fields button,.npc-order-tools button{width:40px!important;min-width:40px!important;height:40px!important;min-height:40px!important}}`;
  document.head.append(st);

  // Confirmar antes de tirar alguém do combate.
  const parar = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  let sujo = false;
  const podeDescartar = () => !sujo || confirm("Há alterações não salvas neste NPC. Descartar?");
  document.addEventListener("click", e => {
    const b = e.target.closest?.("button");
    if (!b) return;
    const rotulo = b.getAttribute("aria-label") || "";
    if (b.closest(".battle-row-controls") && rotulo.startsWith("Remover ")) {
      if (!confirm(rotulo + "?")) parar(e);
      return;
    }
    // Avisar antes de perder um NPC editado e não salvo.
    if (["npc-novo", "npc-limpar", "npc-fechar"].includes(b.id) || b.textContent === "Abrir / editar") {
      if (podeDescartar()) sujo = false; else parar(e);
    } else if (b.closest("#npc-skills-list") && b.textContent === "Excluir") sujo = true;
    else if (b.id === "npc-crop-save" || b.id === "npc-avatar-remove") sujo = true;
  }, true);
  const marcar = e => { if (e.target.closest?.("#npc-form")) sujo = true; };
  document.addEventListener("input", marcar, true);
  document.addEventListener("change", marcar, true);
  document.addEventListener("submit", e => {
    if (e.target.id === "npc-form") sujo = false;
    if (e.target.id === "npc-skill-form") sujo = true;
  }, true);
  document.getElementById("npcs-dialog")?.addEventListener("cancel", e => {
    if (podeDescartar()) sujo = false; else e.preventDefault();
  });
})();
