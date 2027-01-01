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

// Som de dano e barra rápida para celular. As condições são geridas pelo painel compartilhado em ficha-mesa.js.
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

  const app = document.getElementById("sheet-app");
  if (!app || typeof state === "undefined") return;
  const rapida = novo("div", { className: "rapida", role: "group", "aria-label": "Resumo rápido do personagem" });
  app.appendChild(rapida);

  function desenhar() {
    const dados = [
      "❤ " + state.hpAtual + "/" + state.hpMax,
      "⚡ " + state.stAtual + "/" + state.stMax,
      "🛡 " + state.ca
    ];
    rapida.replaceChildren(...dados.map(texto => novo("span", { textContent: texto })));
    rapida.appendChild(novo("button", {
      type: "button",
      textContent: "⚔ Ataque",
      title: "Rolar ataque básico",
      onclick: () => document.getElementById("btn-ataque-basico")?.click()
    }));
  }

  let hp = state.hpAtual;
  const salvar = window.saveState;
  if (typeof salvar === "function") {
    window.saveState = function () {
      const result = salvar.apply(this, arguments);
      if (+state.hpAtual < +hp) somDano();
      hp = state.hpAtual;
      desenhar();
      return result;
    };
  }
  const iniciar = window.init;
  if (typeof iniciar === "function") {
    window.init = function () {
      const result = iniciar.apply(this, arguments);
      hp = state.hpAtual;
      desenhar();
      return result;
    };
  }
  desenhar();
})();
