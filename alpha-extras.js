// Correções do histórico. Precisa rodar antes do restante deste arquivo.
(function () {
  const lista = document.querySelector(".hist ol");
  if (!lista) return;
  const limite = document.getElementById("max-skills");
  if (limite) limite.title = "Clique para mudar o limite";

  // "Importada ou restaurada" só quando foi você: atualização de outro PC não conta.
  let manual = false;
  window.addEventListener("change", e => { if (e.target.id === "import-file") manual = true; }, true);
  window.addEventListener("click", e => { if (e.target.closest?.("#btn-reset")) manual = true; }, true);
  const salvar = window.saveState;
  window.saveState = function () {
    const antes = state.registroEventos?.[0]?.id;
    salvar();
    const novo = state.registroEventos?.[0];
    if (!novo || novo.id === antes || novo.tipo !== "importação") return;
    if (manual) { manual = false; return; }
    state.registroEventos.shift();
    salvar();
  };

  // Desativa o Desfazer bloqueado e explica o motivo.
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const ler = p => p.reduce((o, k) => o?.[k], state);
  const cruzam = (a, b) => a.every((k, i) => i >= b.length || k === b[i]);
  new MutationObserver(() => {
    lista.querySelectorAll("button.hist-undo").forEach(botao => {
      const h = state.historico || [];
      const i = h.findIndex(e => String(e.id) === botao.dataset.undoId);
      if (i < 0 || h[i].c.every(([p, , depois]) => igual(ler(p), depois))) return;
      const trava = h.slice(0, i).find(n => n.c.some(([a]) => h[i].c.some(([b]) => cruzam(a, b))));
      const evento = trava && state.registroEventos?.find(x => x.undoId === trava.id);
      const aviso = document.createElement("small");
      aviso.style.display = "block";
      aviso.textContent = trava
        ? `🔒 Desfaça primeiro${trava.r !== h[i].r ? ` (aba ${trava.r === "master" ? "Mestre" : "Jogador"})` : ""}: ${evento?.descricao || "a alteração mais recente"}`
        : "🔒 Este dado mudou depois (talvez em outro PC). Não dá para desfazer.";
      botao.disabled = true;
      botao.style.cssText = "opacity:.4;cursor:not-allowed";
      botao.after(aviso);
    });
  }).observe(lista, { childList: true });
})();

// Som de dano, condições, barra do celular.
(function () {
  const novo = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const audioDano = new Audio("dano.mp3");
  function somDano() {
    let vol = .6;
    try { const v = JSON.parse(localStorage.getItem("mi-som")); if (typeof v.vol === "number") vol = v.vol; } catch (e) {}
    if (!vol) return;
    audioDano.volume = Math.min(1, vol);
    audioDano.currentTime = 0;
    audioDano.play().catch(() => {});
  }

  document.head.appendChild(novo("style", { textContent: `.extra{margin:12px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.extra button,.extra input{font:600 13px system-ui;background:#232127;color:#eee;border:1px solid #ffffff30;border-radius:8px;padding:7px 10px}
.tag{display:inline-flex;gap:6px;align-items:center;border:2px solid;border-radius:20px;padding:3px 6px 3px 12px}.tag button{padding:1px 8px}
.extra input[type=color]{width:36px;height:36px;padding:3px;border-radius:50%;cursor:pointer}.extra input[type=color]::-webkit-color-swatch-wrapper{padding:0}.extra input[type=color]::-webkit-color-swatch{border:0;border-radius:50%}.extra input[type=color]::-moz-color-swatch{border:0;border-radius:50%}
.combo{position:relative}.combo>input{width:250px}.menu{position:absolute;top:100%;left:0;z-index:850;min-width:300px;max-height:260px;overflow:auto;background:#17151a;border:1px solid #b8282f;border-radius:10px;padding:8px}.menu div{display:flex;gap:6px;margin:4px 0}.menu div button:first-child{flex:1;text-align:left;border-width:2px}.menu input{width:60px}
.extra button.ico{min-width:36px;min-height:36px}
#max-skills{width:2.2ch!important;padding:0!important;background:transparent;border:0;border-bottom:2px dotted #e5b84b80;border-radius:0;color:inherit;font:inherit;letter-spacing:inherit;appearance:textfield;-moz-appearance:textfield}#max-skills::-webkit-inner-spin-button{display:none}
.rapida{display:none}@media(max-width:700px){body{padding-bottom:64px}.rapida{display:flex;position:fixed;bottom:0;left:0;right:0;z-index:800;justify-content:space-around;align-items:center;background:#151317f5;border-top:1px solid #b8282f;padding:10px 6px;color:#eee;font:600 13px system-ui}}` }));

  const app = document.getElementById("sheet-app");
  const painel = novo("div");
  painel.innerHTML = '<div class="extra"><div class="combo"><input id="c-nome" placeholder="Condição (clique para ver as salvas)" autocomplete="off"><div class="menu" hidden></div></div><input id="c-turnos" type="number" min="1" value="3" style="width:70px" aria-label="Turnos" title="Turnos"><input id="c-cor" type="color" value="#4caf50" aria-label="Cor"><input id="c-desc" placeholder="Descrição (opcional)"></div><div class="extra"></div>';
  const [form, tags] = painel.children;
  const bt = (textContent, onclick, title = "") => novo("button", { type: "button", textContent, onclick, title });
  // Botão só com símbolo; o nome aparece ao manter o mouse em cima.
  const ico = (simbolo, rotulo, onclick) => {
    const b = bt(simbolo, onclick); b.className = "ico"; b.setAttribute("aria-label", rotulo);
    b.title = rotulo;
    return b;
  };
  const antigo = document.getElementById("temp-status");
  if (!antigo) return;
  antigo.after(painel); antigo.hidden = true;
  const combo = form.firstChild, [nome, menu] = combo.children;
  const [, turnos, cor, desc] = form.children;
  const mudar = fn => { fn(); saveState(); desenhar(); };
  const ICONES = { envenenado: "☠️", encharcado: "💧", paralisado: "⚡", queimando: "🔥", sangrando: "🩸", atordoado: "💫", congelado: "❄️" };
  // 0 turnos = permanente (até curar): não conta turno nem expira.
  const gastar = c => c.turnos > 1 ? [{ ...c, turnos: c.turnos - 1 }] : c.turnos === 1 ? [] : [c];
  const lerForm = () => ({ nome: nome.value.trim(), turnos: Math.max(1, +turnos.value || 1), cor: cor.value, desc: desc.value.trim() });
  const criar = c => mudar(() => state.condicoes = [...(state.condicoes || []), c]);
  const limpar = () => { nome.value = desc.value = ""; editando = null; menu.hidden = true; };
  let editando = null;
  form.append(
    ico("＋", "Adicionar condição", () => { const c = lerForm(); if (c.nome) { criar(c); limpar(); } }),
    ico("💾", "Salvar predefinição", () => {
      const p = lerForm();
      if (!p.nome) return nome.focus();
      mudar(() => state.predefinicoes = [...(state.predefinicoes || []).filter(q => q.nome !== p.nome && q.nome !== editando), p]);
      limpar();
    }),
    ico("⏭", "Passar um turno", () => mudar(() => state.condicoes = (state.condicoes || []).flatMap(gastar))));

  function abrirMenu() {
    const lista = state.predefinicoes || [];
    menu.replaceChildren(...(lista.length ? lista.map(p => {
      const linha = novo("div");
      const n = novo("input", { type: "number", min: 1, value: p.turnos, title: "Turnos ao criar" });
      const usar = bt(p.nome, () => { criar({ ...p, turnos: Math.max(1, +n.value || p.turnos), desc: desc.value.trim() || p.desc || "" }); limpar(); }, p.desc || "Criar");
      usar.style.borderColor = p.cor;
      linha.append(usar, n,
        bt("✎", () => { editando = p.nome; nome.value = p.nome; turnos.value = p.turnos; cor.value = p.cor; desc.value = p.desc || ""; menu.hidden = true; }, "Editar e salvar com 💾"),
        bt("🗑", () => { mudar(() => state.predefinicoes = state.predefinicoes.filter(q => q.nome !== p.nome)); abrirMenu(); }, "Excluir"));
      return linha;
    }) : [novo("small", { textContent: "Nenhuma salva. Preencha os campos e use 💾." })]));
    menu.hidden = false;
  }
  nome.onfocus = nome.onclick = abrirMenu;
  document.addEventListener("pointerdown", e => { if (!combo.contains(e.target) && !menu.hidden) menu.hidden = true; });

  const rapida = novo("div", { className: "rapida" });
  app.appendChild(rapida);

  function desenhar() {
    tags.replaceChildren(...(state.condicoes || []).map((c, i) => {
      const t = novo("span", { className: "tag" });
      t.style.borderColor = c.cor; t.title = c.desc || "";
      const b = (texto, fn, titulo) => novo("button", { type: "button", textContent: texto, title: titulo, onclick: () => mudar(fn) });
      t.append(`${ICONES[c.nome.toLowerCase()] || "✦"} ${c.nome} · ${c.turnos > 0 ? c.turnos + "t" : "∞"}`,
        b("−", () => state.condicoes = state.condicoes.flatMap((x, j) => j === i ? gastar(x) : [x]), "Menos um turno"),
        b("+", () => state.condicoes[i].turnos = c.turnos + 1, "Mais um turno"),
        b("×", () => state.condicoes = state.condicoes.filter((_, j) => j !== i), "Excluir"));
      return t;
    }));
    rapida.replaceChildren(...[`❤ ${state.hpAtual}/${state.hpMax}`, `⚡ ${state.stAtual}/${state.stMax}`, `🛡 ${state.ca}`].map(x => novo("span", { textContent: x })),
      novo("button", { type: "button", textContent: "⚔ Ataque", onclick: () => document.getElementById("btn-ataque-basico").click() }));
  }

  let hp = state.hpAtual;
  const salvar = window.saveState;
  window.saveState = function () {
    salvar();
    if (+state.hpAtual < +hp) somDano();
    hp = state.hpAtual;
    desenhar();
  };
  const iniciar = window.init;
  window.init = function () { iniciar(); hp = state.hpAtual; desenhar(); };
  desenhar();
})();
