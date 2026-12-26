// Som de dano, condições, barra do celular.
(function () {
  const novo = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  function somDano() {
    try {
      let vol = .6;
      try { const v = JSON.parse(localStorage.getItem("mi-som")); if (typeof v.vol === "number") vol = v.vol; } catch (e) {}
      if (!vol) return;
      const c = new AudioContext(), t = c.currentTime, f = c.createBiquadFilter(), g = c.createGain();
      f.type = "lowpass"; f.frequency.value = 850;
      g.gain.setValueAtTime(vol * vol * .7, t); g.gain.exponentialRampToValueAtTime(.001, t + .32);
      f.connect(g).connect(c.destination);
      const o = c.createOscillator(); o.type = "square";
      o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(55, t + .25);
      const b = c.createBuffer(1, c.sampleRate * .15, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const r = c.createBufferSource(); r.buffer = b;
      o.connect(f); r.connect(f); o.start(); r.start(); o.stop(t + .32);
      setTimeout(() => c.close(), 600);
    } catch (e) {}
  }

  document.head.appendChild(novo("style", { textContent: `.extra{margin:12px 0;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.extra button,.extra input{font:600 13px system-ui;background:#232127;color:#eee;border:1px solid #ffffff30;border-radius:8px;padding:7px 10px}
.tag{display:inline-flex;gap:6px;align-items:center;border:2px solid;border-radius:20px;padding:3px 6px 3px 12px}.tag button{padding:1px 8px}
.extra input[type=color]{width:36px;height:36px;padding:3px;border-radius:50%;cursor:pointer}.extra input[type=color]::-webkit-color-swatch-wrapper{padding:0}.extra input[type=color]::-webkit-color-swatch{border:0;border-radius:50%}.extra input[type=color]::-moz-color-swatch{border:0;border-radius:50%}
.combo{position:relative}.combo>input{width:250px}.menu{position:absolute;top:100%;left:0;z-index:850;min-width:300px;max-height:260px;overflow:auto;background:#17151a;border:1px solid #b8282f;border-radius:10px;padding:8px}.menu div{display:flex;gap:6px;margin:4px 0}.menu div button:first-child{flex:1;text-align:left;border-width:2px}.menu input{width:60px}
.extra button.ico{display:inline-flex;align-items:center;min-height:36px}.ico span{max-width:0;overflow:hidden;white-space:nowrap;transition:max-width .3s,margin .3s}.ico:hover span,.ico:focus-visible span{max-width:180px;margin-left:8px}
.rapida{display:none}@media(max-width:700px){body{padding-bottom:64px}.rapida{display:flex;position:fixed;bottom:0;left:0;right:0;z-index:800;justify-content:space-around;align-items:center;background:#151317f5;border-top:1px solid #b8282f;padding:10px 6px;color:#eee;font:600 13px system-ui}}` }));

  const app = document.getElementById("sheet-app");
  const painel = novo("div");
  painel.innerHTML = '<div class="extra"><div class="combo"><input id="c-nome" placeholder="Condição (clique para ver as salvas)" autocomplete="off"><div class="menu" hidden></div></div><input id="c-turnos" type="number" min="1" value="3" style="width:70px" aria-label="Turnos" title="Turnos"><input id="c-cor" type="color" value="#4caf50" aria-label="Cor"><input id="c-desc" placeholder="Descrição (opcional)"></div><div class="extra"></div>';
  const [form, tags] = painel.children;
  const bt = (textContent, onclick, title = "") => novo("button", { type: "button", textContent, onclick, title });
  // Botão só com símbolo; o nome abre para a direita ao passar o mouse.
  const ico = (simbolo, rotulo, onclick) => {
    const b = bt(simbolo, onclick); b.className = "ico"; b.setAttribute("aria-label", rotulo);
    b.appendChild(novo("span", { textContent: rotulo }));
    return b;
  };
  const antigo = document.getElementById("temp-status");
  if (!antigo) return;
  antigo.after(painel); antigo.hidden = true;
  const combo = form.firstChild, [nome, menu] = combo.children;
  const [, turnos, cor, desc] = form.children;
  const mudar = fn => { fn(); saveState(); desenhar(); };
  const ICONES = { envenenado: "☠️", encharcado: "💧", paralisado: "⚡", queimando: "🔥", sangrando: "🩸", atordoado: "💫", congelado: "❄️" };
  const vivas = () => state.condicoes = (state.condicoes || []).filter(c => c.turnos > 0);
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
    ico("⏭", "Passar um turno", () => mudar(() => { state.condicoes = (state.condicoes || []).map(c => ({ ...c, turnos: c.turnos - 1 })); vivas(); })));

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
  document.addEventListener("pointerdown", e => { if (!combo.contains(e.target)) menu.hidden = true; });

  const rapida = novo("div", { className: "rapida" });
  app.appendChild(rapida);

  function desenhar() {
    tags.replaceChildren(...(state.condicoes || []).map((c, i) => {
      const t = novo("span", { className: "tag" });
      t.style.borderColor = c.cor; t.title = c.desc || "";
      const b = (texto, fn, titulo) => novo("button", { type: "button", textContent: texto, title: titulo, onclick: () => mudar(fn) });
      t.append(`${ICONES[c.nome.toLowerCase()] || "✦"} ${c.nome} · ${c.turnos}t`,
        b("−", () => { state.condicoes[i].turnos = c.turnos - 1; vivas(); }, "Menos um turno"),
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
