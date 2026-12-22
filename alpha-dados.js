// Animação das rolagens. Só mostra o resultado que a ficha já calculou.
(function () {
  const mostrar = window.showDiceResult;
  if (typeof mostrar !== "function") return;
  const st = document.createElement("style");
  st.textContent = `.rola{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:#05070ee8;color:#f3e6c4;text-align:center;cursor:pointer;--c:#e0b35a}
.rola section{display:flex;flex-wrap:wrap;justify-content:center;max-width:900px;background:radial-gradient(circle,#e0b35a33,transparent 65%)}.rola.fim section{animation:pulso .5s}@keyframes pulso{40%{transform:scale(1.12)}}
.rola canvas{width:min(280px,42vw);filter:drop-shadow(0 0 24px var(--c))}.rola b{font-size:clamp(26px,7vw,44px);color:var(--c);text-shadow:0 0 18px var(--c)}
.rola.crit{--c:#3aa8ff}.rola.falha{--c:#ff3b3b}`;
  document.head.appendChild(st);

  const F = (1 + Math.sqrt(5)) / 2, G = 1 / F, S = [-1, 1];
  const ciclo = (x, y, z) => [[x, y, z], [z, x, y], [y, z, x]];
  const anel = n => [...Array(n)].map((_, i) => [Math.cos(i * 2 * Math.PI / n), Math.sin(i * 2 * Math.PI / n), 0]);
  const cubo = S.flatMap(x => S.flatMap(y => S.map(z => [x, y, z])));
  const V = {
    4: [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]],
    6: cubo,
    8: S.flatMap(a => ciclo(a, 0, 0)),
    10: [...anel(5), [0, 0, 1.1], [0, 0, -1.1]],
    12: [...cubo, ...S.flatMap(a => S.flatMap(b => ciclo(0, a * G, b * F)))],
    20: S.flatMap(a => S.flatMap(b => ciclo(0, a, b * F)))
  };
  const sub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const vet = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const meio = f => [0, 1, 2].map(i => f.reduce((s, p) => s + p[i], 0) / f.length);
  const rx = ([x, y, z], t) => [x, y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)];
  const ry = ([x, y, z], t) => [x * Math.cos(t) + z * Math.sin(t), y, -x * Math.sin(t) + z * Math.cos(t)];

  function solido(lados) {
    const bruto = V[lados] || V[20], r = Math.max(...bruto.map(p => Math.hypot(...p)));
    const v = bruto.map(p => p.map(x => x / r)), faces = new Map();
    v.forEach((a, i) => v.forEach((b, j) => v.forEach((c, k) => {
      if (!(i < j && j < k)) return;
      const n = vet(sub(b, a), sub(c, a)), d = v.map(p => dot(sub(p, a), n));
      if (d.some(x => x > 1e-6) && d.some(x => x < -1e-6)) return;
      const ids = v.map((_, q) => q).filter(q => Math.abs(d[q]) < 1e-6);
      faces.set(ids.join(), ids.map(q => v[q]));
    })));
    const lista = [...faces.values()].map(f => {
      const m = meio(f), u = sub(f[0], m), w = vet(m, u), l = Math.hypot(...m);
      const ang = p => Math.atan2(dot(sub(p, m), w) / l, dot(sub(p, m), u));
      return f.sort((a, b) => ang(a) - ang(b));
    });
    const m = meio(lista[0]);
    return { lista, ay: -Math.atan2(m[0], m[2]), ax: Math.atan2(m[1], Math.hypot(m[0], m[2])) };
  }

  function desenhar(g, so, resto, numero, cor) {
    g.clearRect(0, 0, 300, 300);
    const gira = p => ry(rx(ry(rx(rx(ry(p, so.ay), so.ax), resto * 13), resto * 9), .25), .2);
    const faces = so.lista.map(f => f.map(gira));
    const frente = meio(faces[0]);
    [...faces].sort((a, b) => meio(a)[2] - meio(b)[2]).forEach(f => {
      g.beginPath();
      f.forEach((p, i) => g[i ? "lineTo" : "moveTo"](150 + p[0] * 120, 150 + p[1] * 120));
      g.closePath();
      g.fillStyle = `hsl(232 40% ${12 + Math.max(0, meio(f)[2]) * 26}%)`;
      g.fill(); g.strokeStyle = cor; g.lineWidth = 2.5; g.stroke();
    });
    g.fillStyle = "#fff"; g.font = "bold 46px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = cor; g.shadowBlur = 14;
    g.fillText(numero, 150 + frente[0] * 120, 150 + frente[1] * 120);
    g.shadowBlur = 0;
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
    el.innerHTML = '<div></div><section></section><b>Rolando…</b><div></div>';
    const [titulo, mesa, fim, detalhe] = el.children;
    titulo.textContent = `${qtd}d${lados}`;
    const valores = simples ? [soma] : d[3].split("=")[0].split("+").map(Number);
    const dados = valores.slice(0, 6).map(valor => {
      const tela = mesa.appendChild(document.createElement("canvas"));
      tela.width = tela.height = 300;
      return { valor, g: tela.getContext("2d") };
    });
    el.onclick = () => el.remove();
    document.body.appendChild(el);
    const so = solido(lados), dur = 1800, ini = performance.now();
    (function quadro(agora) {
      const t = Math.min(1, Math.max(0, (agora - ini) / dur));
      const cor = t < 1 ? "#e0b35a" : classe === "crit" ? "#3aa8ff" : classe ? "#ff3b3b" : "#ffd47a";
      dados.forEach(x => desenhar(x.g, so, Math.pow(1 - t, 3), t < .8 ? 1 + Math.floor(Math.random() * lados) : x.valor, cor));
      if (t < 1) return requestAnimationFrame(quadro);
      el.classList.add("fim"); if (classe) el.classList.add(classe);
      fim.textContent = classe === "crit" ? "SUCESSO CRÍTICO" : classe ? "FALHA CRÍTICA" : `Total: ${total}`;
      detalhe.textContent = `Natural ${soma} | Modificador ${total - soma >= 0 ? "+" : ""}${total - soma} | Total ${total}`;
      som(classe === "crit" ? [523, 659, 784, 1047] : classe ? [220, 165, 110] : [440, 660], classe === "falha" ? "sawtooth" : "triangle");
      setTimeout(() => el.remove(), 3200);
    })(ini);
  };
})();
