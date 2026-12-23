// Som de dano, condições, habilidades de um clique e barra do celular.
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
.rapida{display:none}@media(max-width:700px){body{padding-bottom:64px}.rapida{display:flex;position:fixed;bottom:0;left:0;right:0;z-index:800;justify-content:space-around;align-items:center;background:#151317f5;border-top:1px solid #b8282f;padding:10px 6px;color:#eee;font:600 13px system-ui}}` }));

  const app = document.getElementById("sheet-app");
  const painel = novo("div");
  painel.innerHTML = '<div class="extra"><input id="c-nome" placeholder="Condição (ex.: Envenenado)"><input id="c-turnos" type="number" min="1" value="3" style="width:70px" aria-label="Turnos"><input id="c-cor" type="color" value="#4caf50" aria-label="Cor"><button type="button">＋ Adicionar</button></div><div class="extra"></div><div class="extra"></div>';
  const [form, tags, skills] = painel.children;
  const antigo = document.getElementById("temp-status");
  if (!antigo) return;
  antigo.after(painel); antigo.hidden = true;
  const [nome, turnos, cor, add] = form.children;
  const mudar = fn => { fn(); saveState(); desenhar(); };
  const ICONES = { envenenado: "☠️", encharcado: "💧", paralisado: "⚡", queimando: "🔥", sangrando: "🩸", atordoado: "💫", congelado: "❄️" };
  add.onclick = () => {
    const n = nome.value.trim();
    if (!n) return;
    mudar(() => state.condicoes = [...(state.condicoes || []), { nome: n, turnos: +turnos.value || 1, cor: cor.value }]);
    nome.value = "";
  };

  const rapida = novo("div", { className: "rapida" });
  app.appendChild(rapida);

  function desenhar() {
    tags.replaceChildren(...(state.condicoes || []).map((c, i) => {
      const t = novo("span", { className: "tag" });
      t.style.borderColor = c.cor;
      const b = (texto, fn, titulo) => novo("button", { type: "button", textContent: texto, title: titulo, onclick: () => mudar(fn) });
      t.append(`${ICONES[c.nome.toLowerCase()] || "✦"} ${c.nome} · ${c.turnos}t`,
        b("−", () => state.condicoes[i].turnos = Math.max(0, c.turnos - 1), "Menos um turno"),
        b("+", () => state.condicoes[i].turnos = c.turnos + 1, "Mais um turno"),
        b("×", () => state.condicoes = state.condicoes.filter((_, j) => j !== i), "Excluir"));
      return t;
    }));
    skills.replaceChildren(...(state.enabledSkills || []).flatMap(s => {
      const custo = String(s.cost).match(/(\d+)\s*(?:de\s+)?(st\b|estamina)/i);
      if (!custo) return [];
      const dado = String(s.desc).match(/(\d*)d(\d+)(\s*\+\s*\d+)?/i);
      return novo("button", { type: "button", textContent: `⚡ ${s.name} (${custo[1]} ST)`, onclick: () => {
        if (state.stAtual < +custo[1]) return alert("Estamina insuficiente.");
        mudar(() => state.stAtual -= +custo[1]);
        init();
        if (!dado) return;
        const qtd = +dado[1] || 1, mod = +(dado[3] || "").replace(/[\s+]/g, "");
        const v = Array.from({ length: qtd }, () => 1 + Math.floor(Math.random() * +dado[2]));
        const soma = v.reduce((a, x) => a + x, 0);
        showDiceResult(`${s.name} — ${qtd}d${dado[2]} (${qtd > 1 ? v.join(" + ") + " = " : ""}${soma})${mod ? " +" + mod : ""} = ${soma + mod}`, `${s.name}: ${soma + mod}`);
      } });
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
