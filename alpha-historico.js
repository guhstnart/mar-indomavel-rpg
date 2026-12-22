// Histórico com desfazer. Carregar depois de alpha-ficha.js.
// Fica em state.historico, então já entra no Exportar/Importar JSON.
(function () {
  const app = document.getElementById("sheet-app");
  if (!app || typeof window.saveState !== "function") return;
  const salvar = window.saveState;
  const clone = v => v === undefined ? v : structuredClone(v);
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const foto = () => { const s = clone(state); delete s.historico; return s; };
  const papel = () => sessionStorage.getItem(AUTH_SESSION_KEY) === "master" ? "master" : "player";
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
    if (state !== ref) { ref = state; antes = foto(); salvar(); desenhar(); return; }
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
      } else h.unshift({ t, r, c });
      h.length = Math.min(h.length, 100);
    }
    salvar(); desenhar();
  };

  const ler = p => p.reduce((o, k) => o?.[k], state);

  function desfazer(entrada) {
    if (!entrada.c.every(([p, , novo]) => igual(ler(p), novo))) {
      alert("Não dá para desfazer com segurança: esse dado mudou depois. Nada foi alterado.");
      return;
    }
    entrada.c.forEach(([p, velho]) => {
      const pai = ler(p.slice(0, -1)), k = p[p.length - 1];
      if (velho === undefined) delete pai[k]; else pai[k] = clone(velho);
    });
    state.historico.splice(state.historico.indexOf(entrada), 1);
    antes = foto(); salvar(); init(); desenhar();
  }

  const css = document.createElement("style");
  css.textContent = `
.hist{position:fixed;top:12px;right:12px;z-index:900;max-width:min(340px,calc(100vw - 24px));text-align:right;font-size:13px;color:#eee}
.hist button{background:#1b1116;color:#f3d9a4;border:1px solid #8b2e2e;border-radius:6px;padding:6px 10px;cursor:pointer}
.hist ol{list-style:none;margin:6px 0 0;padding:6px;width:320px;max-width:100%;max-height:60vh;overflow:auto;text-align:left;background:#120c10f2;border:1px solid #8b2e2e;border-radius:8px}
.hist li{padding:8px;border-bottom:1px solid #ffffff1f;overflow-wrap:anywhere}
.hist small{display:block;opacity:.65}`;
  document.head.appendChild(css);

  const caixa = document.createElement("aside");
  caixa.className = "hist";
  caixa.innerHTML = '<button type="button" aria-expanded="false">📜 Histórico</button><ol hidden></ol>';
  app.appendChild(caixa);
  const botao = caixa.firstChild, lista = caixa.lastChild;
  botao.onclick = () => {
    lista.hidden = !lista.hidden;
    botao.setAttribute("aria-expanded", !lista.hidden);
    desenhar();
  };

  const txt = v => {
    if (v === undefined || v === "") return "vazio";
    if (Array.isArray(v)) return v.map(i => i?.name || i?.nome || txt(i)).join(", ") || "vazio";
    const s = typeof v === "object" ? JSON.stringify(v) : String(v);
    return s.length > 80 ? s.slice(0, 80) + "…" : s;
  };
  const nome = p => p.map(k => /^\d+$/.test(k) ? "#" + (+k + 1) : k).join(" › ");
  const novoEl = (tag, texto) => { const e = document.createElement(tag); e.textContent = texto; return e; };

  function desenhar() {
    if (lista.hidden) return;
    const itens = (state.historico || []).filter(e => e.r === "player" || papel() === "master");
    lista.replaceChildren(...itens.map(e => {
      const li = document.createElement("li");
      li.append(novoEl("small", (e.r === "master" ? "👑 " : "") + new Date(e.t).toLocaleString("pt-BR")));
      e.c.forEach(([p, a, b]) => li.append(novoEl("div", `${nome(p)}: ${txt(a)} → ${txt(b)}`)));
      const b = novoEl("button", "Desfazer");
      b.type = "button"; b.onclick = () => desfazer(e);
      li.append(b);
      return li;
    }));
    if (!itens.length) lista.append(novoEl("li", "Nenhuma alteração ainda."));
  }
  new MutationObserver(desenhar).observe(app, { subtree: true, attributeFilter: ["hidden"], childList: false });
})();
