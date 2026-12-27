// Histórico com desfazer. Carregar depois de alpha-ficha.js.
// Fica em state.historico, então já entra no Exportar/Importar JSON.
(function () {
  const app = document.getElementById("sheet-app");
  if (!app || typeof window.saveState !== "function") return;
  const salvar = window.saveState;
  const clone = v => v === undefined ? v : structuredClone(v);
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const foto = () => { const s = clone(state); delete s.historico; delete s.registroEventos; return s; };
  const papel = () => sessionStorage.getItem(AUTH_SESSION_KEY) === "master" ? "master" : "player";
  const eventos = () => {
    if (!Array.isArray(state.registroEventos)) state.registroEventos = [];
    return state.registroEventos;
  };
  window.registrarEvento = function (tipo, descricao, detalhes = {}) {
    const lista = eventos();
    lista.unshift({ id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()), t: Date.now(), r: papel(), tipo: String(tipo || "alteração"), descricao: String(descricao || "Evento registrado"), detalhes: clone(detalhes) });
    lista.length = Math.min(lista.length, 500);
    window.saveState();
    desenhar();
  };
  let ref = state, antes = foto();

  const obj = v => v !== null && typeof v === "object";
  function diff(a, b, caminho, out) {
    if (igual(a, b)) return out;
    const desce = obj(a) && obj(b) && Array.isArray(a) === Array.isArray(b) &&
      (!Array.isArray(a) || a.length === b.length);
    if (desce) new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => diff(a[k], b[k], [...caminho, k], out));
    else out.push([caminho, clone(a), clone(b)]);
    return out;
  }

  window.saveState = function () {
    // Importar/restaurar troca o objeto inteiro: não é uma edição.
    if (state !== ref) {
      ref = state; antes = foto();
      const lista = eventos();
      lista.unshift({ id: String(Date.now()) + "-import", t: Date.now(), r: papel(), tipo: "importação", descricao: "Ficha importada ou restaurada" });
      lista.length = Math.min(lista.length, 500);
      salvar(); desenhar(); return;
    }
    const agora = foto(), c = diff(antes, agora, [], []);
    antes = agora;
    if (c.length) {
      const h = state.historico || (state.historico = []);
      const u = h[0], t = Date.now(), r = papel();
      // Junta a digitação contínua no mesmo campo.
      if (u && u.r === r && t - u.t < 4000 && c.length === 1 && u.c.length === 1 &&
          typeof c[0][2] === "string" && igual(u.c[0][0], c[0][0])) {
        u.c[0][2] = c[0][2]; u.t = t;
        if (igual(u.c[0][1], u.c[0][2])) h.shift();
      } else h.unshift({ id: String(t) + "-" + Math.random().toString(36).slice(2), t, r, c });
      h.length = Math.min(h.length, 100);
      const lista = eventos();
      lista.unshift({ id: String(t) + "-" + Math.random().toString(36).slice(2), undoId: h[0]?.id || null, t, r, tipo: "alteração", descricao: frases(c).join(" | "), detalhes: { quantidade: c.length } });
      lista.length = Math.min(lista.length, 500);
    }
    salvar(); desenhar();
  };

  const ler = p => p.reduce((o, k) => o?.[k], state);

  function localizarDesfazer(id) {
    return (state.historico || []).find(e => String(e.id) === String(id)) || null;
  }
  function executarDesfazer(id, botao) {
    const entrada = localizarDesfazer(id);
    if (!entrada) {
      alert("Esta alteração não está mais disponível para desfazer. Atualize o histórico.");
      return;
    }
    if (botao) { botao.disabled = true; botao.textContent = "Desfazendo…"; }
    desfazer(entrada);
  }


  function desfazer(entrada) {
    try {
      if (!entrada || !(state.historico || []).includes(entrada)) {
        alert("Esta ação não está mais disponível para desfazer.");
        return;
      }
      if (!entrada.c.every(([p, , novo]) => igual(ler(p), novo))) {
        alert("Não foi possível desfazer: este dado mudou depois da ação. Nenhum valor foi alterado.");
        return;
      }
      const resumo = frases(entrada.c).join(" | ");
      entrada.c.forEach(([p, velho]) => {
        const pai = ler(p.slice(0, -1)), k = p[p.length - 1];
        if (!pai || typeof pai !== "object") throw new Error("O campo original não está mais disponível.");
        if (velho === undefined) delete pai[k]; else pai[k] = clone(velho);
      });
      state.historico.splice(state.historico.indexOf(entrada), 1);
      const t = Date.now();
      const eventoOriginal = eventos().find(e => e.undoId === entrada.id);
      if (eventoOriginal) eventoOriginal.desfeito = true;
      eventos().unshift({
        id: String(t) + "-undo-" + Math.random().toString(36).slice(2),
        t, r: papel(), tipo: "desfazer", descricao: "Desfez: " + resumo
      });
      eventos().length = Math.min(eventos().length, 500);
      antes = foto();
      window.saveState();
      if (typeof init === "function") init();
      desenhar();
    } catch (erro) {
      console.error("Erro ao desfazer alteração:", erro);
      alert("Ocorreu um erro ao desfazer esta alteração. Nenhum outro dado foi modificado. Confira o console ou avise o mestre.");
    }
  }

  const css = document.createElement("style");
  css.textContent = `
.hist{position:fixed;right:16px;top:16px;z-index:900;color:#eee;font-size:13px}
.hist>button{display:grid;place-items:center;width:52px;height:52px;margin-left:auto;border-radius:50%;background:#1b1116;color:#f3d9a4;border:2px solid #b8282f;box-shadow:0 4px 14px #0009;cursor:pointer}
.hist ol{list-style:none;margin:8px 0 0;padding:4px 12px;width:min(340px,calc(100vw - 56px));max-height:60vh;overflow:auto;background:#151317f7;border:1px solid #b8282f;border-radius:12px}
.hist li{padding:10px 0;border-bottom:1px solid #ffffff1a;overflow-wrap:anywhere}.hist li div{margin:4px 0;line-height:1.4}
.hist small{color:#e0b35a}.hist li button{background:none;border:1px solid #ffffff40;border-radius:6px;color:#eee;padding:5px 12px;cursor:pointer}.hist li button.hist-undo{display:inline-flex;align-items:center;justify-content:center;margin-top:7px;background:#4b2026;border-color:#bd7777;color:#ffe5d0;font-weight:700}.hist li button.hist-undo:hover{background:#713039}.hist li button.hist-undo:disabled{opacity:.65;cursor:wait}`;
  document.head.appendChild(css);

  const caixa = document.createElement("aside");
  caixa.className = "hist";
  caixa.innerHTML = '<button type="button" aria-expanded="false" aria-label="Histórico de alterações" title="Histórico de alterações"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v13M6 9h3M6 12h3M15 9h3M15 12h3"/></svg></button><ol hidden></ol>';
  app.appendChild(caixa);
  const botao = caixa.firstChild, lista = caixa.lastChild;
  botao.onclick = () => {
    lista.hidden = !lista.hidden;
    botao.setAttribute("aria-expanded", !lista.hidden);
    desenhar();
  };

  lista.addEventListener("click", ev => {
    const alvo = ev.target instanceof Element ? ev.target.closest("button[data-undo-id]") : null;
    if (!alvo || !lista.contains(alvo)) return;
    ev.preventDefault();
    ev.stopPropagation();
    executarDesfazer(alvo.dataset.undoId, alvo);
  }, true);

  const txt = v => {
    if (v === undefined || v === "") return "vazio";
    if (Array.isArray(v)) return v.map(i => i?.name || i?.nome || txt(i)).join(", ") || "vazio";
    const s = typeof v === "object" ? JSON.stringify(v) : String(v);
    return s.length > 80 ? s.slice(0, 80) + "…" : s;
  };
  const NOMES = { condicoes: "Condições", turnos: "turnos", hpAtual: "HP atual", hpMax: "HP máximo", stAtual: "Estamina atual", stMax: "Estamina máxima", attributes: "Atributo", base: "valor", bonus: "bônus", enabledSkills: "Habilidades ativas", memorySkills: "Memória", learnableSkills: "A aprender", galeria: "Galeria", retratoId: "Retrato", fundoId: "Imagem de fundo", moonPhase: "Fase da lua", name: "nome", desc: "descrição" };
  const nome = p => p.map(k => /^\d+$/.test(k) ? "#" + (+k + 1) : NOMES[k] || k).join(" · ");
  function frases(mudancas) {
    return mudancas.flatMap(([p, a, b]) => {
      const rotulo = nome(p);
      if (/Id$/.test(p.at(-1))) return [`${rotulo}: ${b ? "imagem trocada" : "voltou ao padrão"}`];
      if (Array.isArray(a) || Array.isArray(b)) {
        const itens = l => (l || []).map(i => i?.name || i?.nome || txt(i));
        const antigos = itens(a), novos = itens(b);
        const out = [...novos.filter(x => !antigos.includes(x)).map(x => `➕ ${x} entrou em ${rotulo}`),
          ...antigos.filter(x => !novos.includes(x)).map(x => `➖ ${x} saiu de ${rotulo}`)];
        return out.length ? out : [`${rotulo}: lista editada`];
      }
      return [`${rotulo}: ${txt(a)} → ${txt(b)}`];
    });
  }
  const novoEl = (tag, texto) => { const e = document.createElement(tag); e.textContent = texto; return e; };

  let aba = "player";
  function desenhar() {
    if (lista.hidden) return;
    const papelAtual = papel();
    const itens = (state.historico || []).filter(e => e.r === (papelAtual === "master" ? aba : "player"));
    const registros = eventos().filter(e => e.r === (papelAtual === "master" ? aba : "player"));
    const cabecalho = novoEl("li", "REGISTRO DE EVENTOS");
    cabecalho.style.cssText = "font-weight:700;color:#e0b35a;letter-spacing:1px";
    const conteudo = [];
    if (papelAtual === "master") {
      const abas = document.createElement("li");
      [["player", "Jogador"], ["master", "👑 Mestre"]].forEach(([r, t]) => {
        const b = novoEl("button", (aba === r ? "● " : "") + t);
        b.type = "button";
        b.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); aba = r; desenhar(); };
        abas.append(b, " ");
      });
      conteudo.push(abas);
    }
    conteudo.push(cabecalho);
    registros.forEach(e => {
      const li = document.createElement("li");
      li.append(novoEl("small", (e.tipo || "evento").toUpperCase() + " · " + new Date(e.t).toLocaleString("pt-BR")));
      li.append(novoEl("div", e.descricao));
      const entrada = e.undoId
        ? itens.find(x => x.id === e.undoId)
        : itens.find(x => x.t === e.t && x.r === e.r);
      if (entrada && !e.desfeito) {
        if (!entrada.id) entrada.id = "hist-" + String(entrada.t) + "-" + Math.random().toString(36).slice(2);
        const b = novoEl("button", "Desfazer");
        b.type = "button";
        b.className = "hist-undo";
        b.dataset.undoId = String(entrada.id);
        b.setAttribute("aria-label", "Desfazer esta alteração");
        li.append(b);
      } else if (e.desfeito) {
        const status = novoEl("small", "✓ Ação desfeita");
        status.style.color = "#9bd49b";
        li.append(status);
      }
      conteudo.push(li);
    });
    if (!registros.length) conteudo.push(novoEl("li", "Nenhum evento registrado ainda."));
    lista.replaceChildren(...conteudo);
  }
  // Fica logo abaixo do cabeçalho e sobe junto até o topo ao rolar.
  const barra = document.getElementById("btn-lock")?.closest("header, .topbar, .app-header");
  const posicionar = () => caixa.style.top = Math.max(16, (barra?.getBoundingClientRect().bottom || 80) + 12) + "px";
  addEventListener("scroll", posicionar, { passive: true }); addEventListener("resize", posicionar);
  new MutationObserver(posicionar).observe(app, { attributeFilter: ["hidden"] }); posicionar();
  new MutationObserver(desenhar).observe(app, { subtree: true, attributeFilter: ["hidden"], childList: false });
})();

// Aviso de HP baixo: pulsa com 25% ou menos.
(function () {
  const barra = document.getElementById("hp-bar");
  if (!barra) return;
  const st = document.createElement("style");
  st.textContent = "#hp-bar.baixo{background:#ff2b2b;animation:hp-baixo .9s ease-in-out infinite}@keyframes hp-baixo{50%{opacity:.35;box-shadow:0 0 16px #ff2b2b}}";
  document.head.appendChild(st);
  const ver = () => barra.classList.toggle("baixo", state.hpAtual <= state.hpMax * .25);
  new MutationObserver(ver).observe(barra, { attributeFilter: ["style"] });
  ver();
})();
