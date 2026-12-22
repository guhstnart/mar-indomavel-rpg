// Animação das rolagens. Só mostra o resultado que a ficha já calculou.
(function () {
  const mostrar = window.showDiceResult;
  if (typeof mostrar !== "function") return;
  const st = document.createElement("style");
  st.textContent = `.rola{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:#05070ee8;color:#f3e6c4;text-align:center;cursor:pointer;--c:#e0b35a}
.rola canvas{width:min(300px,80vw);filter:drop-shadow(0 0 24px var(--c))}.rola b{font-size:clamp(26px,7vw,44px);color:var(--c);text-shadow:0 0 18px var(--c)}
.rola.crit{--c:#3aa8ff}.rola.falha{--c:#ff3b3b}`;
  document.head.appendChild(st);

  const F = (1 + Math.sqrt(5)) / 2, V = [];
  for (const a of [-1, 1]) for (const b of [-F, F]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const perto = (a, b) => Math.abs(Math.hypot(...a.map((x, i) => x - b[i])) - 2) < .01;
  const faces = [];
  V.forEach((a, i) => V.forEach((b, j) => V.forEach((c, k) => {
    if (i < j && j < k && perto(a, b) && perto(b, c) && perto(a, c)) faces.push([a, b, c]);
  })));
  const rx = ([x, y, z], t) => [x, y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)];
  const ry = ([x, y, z], t) => [x * Math.cos(t) + z * Math.sin(t), y, -x * Math.sin(t) + z * Math.cos(t)];
  // Alinha uma face de frente para a tela ao parar.
  const m = [0, 1, 2].map(i => faces[0].reduce((s, p) => s + p[i], 0) / 3);
  const ay = -Math.atan2(m[0], m[2]), ax = Math.atan2(m[1], Math.hypot(m[0], m[2]));

  function desenhar(g, resto, numero) {
    g.clearRect(0, 0, 300, 300);
    faces.map(f => f.map(p => ry(rx(rx(ry(p, ay), ax), resto * 11), resto * 8)))
      .sort((a, b) => a.reduce((s, p) => s + p[2], 0) - b.reduce((s, p) => s + p[2], 0))
      .forEach(f => {
        g.beginPath();
        f.forEach((p, i) => g[i ? "lineTo" : "moveTo"](150 + p[0] * 68, 150 + p[1] * 68));
        g.closePath();
        g.fillStyle = `hsl(222 45% ${14 + Math.max(0, f.reduce((s, p) => s + p[2], 0)) * 5}%)`;
        g.fill(); g.strokeStyle = "#e0b35a"; g.lineWidth = 2; g.stroke();
      });
    g.fillStyle = "#fff"; g.font = "bold 40px serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(numero, 150, 152);
  }

  function som(notas, tipo) {
    try {
      let vol = .6;
      try { const v = JSON.parse(localStorage.getItem("mi-som")); if (typeof v.vol === "number") vol = v.vol; } catch (e) {}
      if (!vol) return;
      const c = new AudioContext();
      notas.forEach((hz, i) => {
        const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * .11;
        o.type = tipo; o.frequency.value = hz;
        g.gain.setValueAtTime(vol * vol * .2, t);
        g.gain.exponentialRampToValueAtTime(.0001, t + .4);
        o.connect(g).connect(c.destination); o.start(t); o.stop(t + .4);
      });
      setTimeout(() => c.close(), 1500);
    } catch (e) {}
  }

  window.showDiceResult = function (texto, curto) {
    mostrar(texto, curto);
    const simples = texto.match(/^Rolagem 1d(\d+): (\d+)$/);
    const d = simples ? null : texto.match(/(\d+)d(\d+) \(([^)]*)\)/);
    if (!simples && !d) return;
    const qtd = simples ? 1 : +d[1], lados = +(simples ? simples[1] : d[2]);
    const soma = simples ? +simples[2] : +d[3].split("=").pop();
    const total = simples ? soma : +texto.split("=").pop();
    const d20 = qtd === 1 && lados === 20;
    const classe = d20 && soma === 20 ? "crit" : d20 && soma === 1 ? "falha" : "";
    document.querySelector(".rola")?.remove();
    const el = document.createElement("div");
    el.className = "rola"; el.setAttribute("role", "status");
    el.innerHTML = '<div></div><canvas width="300" height="300"></canvas><b></b><div></div>';
    const [titulo, tela, fim, detalhe] = el.children;
    titulo.textContent = `${qtd}d${lados}`;
    tela.hidden = !d20;
    el.onclick = () => el.remove();
    document.body.appendChild(el);
    const dur = matchMedia("(prefers-reduced-motion: reduce)").matches || !d20 ? 1 : 1300;
    const g = tela.getContext("2d"), ini = performance.now();
    (function quadro(agora) {
      const t = Math.min(1, Math.max(0, (agora - ini) / dur)), resto = Math.pow(1 - t, 3);
      if (d20) desenhar(g, resto, t < .85 ? 1 + Math.floor(Math.random() * 20) : soma);
      if (t < 1) return requestAnimationFrame(quadro);
      if (classe) el.classList.add(classe);
      fim.textContent = classe === "crit" ? "SUCESSO CRÍTICO" : classe ? "FALHA CRÍTICA" : `Total: ${total}`;
      detalhe.textContent = `Natural ${soma} | Modificador ${total - soma >= 0 ? "+" : ""}${total - soma} | Total ${total}. ${texto}`;
      som(classe === "crit" ? [523, 659, 784, 1047] : classe ? [220, 165, 110] : [440, 660], classe === "falha" ? "sawtooth" : "triangle");
      setTimeout(() => el.remove(), classe ? 3500 : 2500);
    })(ini);
  };
})();
