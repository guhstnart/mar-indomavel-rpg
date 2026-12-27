// Animação das rolagens. Só mostra o resultado que a ficha já calculou.
(function () {
  const mostrar = window.showDiceResult;
  if (typeof mostrar !== "function") return;
  const st = document.createElement("style");
  st.textContent = `.rola{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:16px;background:#05070ee8;color:#f3e6c4;text-align:center;cursor:pointer;--c:#e0b35a}
.rola section{display:flex;flex-wrap:wrap;justify-content:center;max-width:900px;background:radial-gradient(circle,#e0b35a33,transparent 65%)}.rola.fim section{animation:pulso .5s}@keyframes pulso{40%{transform:scale(1.12)}}
.rola canvas{width:min(260px,38vw,500px / var(--n));filter:drop-shadow(0 0 24px var(--c))}.rola b{font-size:clamp(26px,7vw,44px);color:var(--c);text-shadow:0 0 18px var(--c)}
.rola.crit{--c:#3aa8ff}.rola.falha{--c:#ff3b3b}`;
  st.textContent += `.rola{overflow:hidden}.rola>*{position:relative}.rola i{position:absolute;left:50%;top:45%;width:6px;height:6px;border-radius:50%;pointer-events:none;animation:faisca 1.4s ease-out forwards}@keyframes faisca{from{transform:translate(calc(var(--x)*.45),calc(var(--y)*.45))}to{transform:translate(var(--x),var(--y));opacity:0}}.rola.falha{animation:treme .12s 5}@keyframes treme{50%{translate:12px}}`;
  st.textContent += `.rola article{display:flex;flex-direction:column;align-items:center;gap:6px;width:min(560px,94vw);max-height:94vh;overflow:auto;padding:22px 16px;background:radial-gradient(circle at 50% 58%,#3b2f55,#14111f 65%);border:3px double #b8894a;border-radius:44px 44px 44px 44px/70px 70px 70px 70px;box-shadow:0 0 0 6px #14111f,0 0 0 7px #b8894a80,0 0 50px #000;font-family:Georgia,serif}
.rola h3{margin:0;font-size:28px;font-weight:400;color:#f5ecd6}.rola small{letter-spacing:2px;color:#cbbd9c}.rola strong{font-size:38px;font-weight:400;color:#fff}.rola hr{width:80%;border:0;height:3px;background:linear-gradient(90deg,transparent,#b8894a,transparent)}.rola section{background:none}.rola.crit article{border-color:#3aa8ff}.rola.falha article{border-color:#ff3b3b}`;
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
    const ay = -Math.atan2(m[0], m[2]), ax = Math.atan2(m[1], Math.hypot(m[0], m[2]));
    // Gira a face da frente até ficar simétrica: ponta para cima (d6 fica reto).
    const longe = p => Math.hypot(...sub(p, m));
    const ponta = lista[0].reduce((a, b) => longe(b) > longe(a) + 1e-6 ? b : a);
    const v0 = rx(ry(ponta, ay), ax);
    const az = -Math.PI / 2 - Math.atan2(v0[1], v0[0]) + (lados === 6 ? Math.PI / 4 : 0);
    return { lista, ay, ax, az };
  }

  function desenhar(g, so, resto, numero, cor) {
    g.clearRect(0, 0, 300, 300);
    const rz = ([x, y, z], t) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t), z];
    const gira = p => ry(rx(rz(rx(ry(p, so.ay), so.ax), so.az), resto * 13), resto * 9);
    const faces = so.lista.map(f => f.map(gira));
    [...faces].sort((a, b) => meio(a)[2] - meio(b)[2]).forEach(f => {
      g.beginPath();
      f.forEach((p, i) => g[i ? "lineTo" : "moveTo"](150 + p[0] * 120, 150 + p[1] * 120));
      g.closePath();
      g.fillStyle = `hsl(258 18% ${18 + Math.max(0, meio(f)[2]) * 26}%)`;
      g.fill(); g.strokeStyle = cor; g.lineWidth = 2.5; g.stroke();
    });
    g.textAlign = "center"; g.textBaseline = "middle";
    faces.forEach((f, i) => {
      const m = meio(f);
      if (!i || m[2] < .25) return;
      g.fillStyle = `rgba(230,225,255,${Math.min(.8, m[2])})`; g.font = "24px Georgia, serif";
      g.fillText(1 + (i * 7) % so.lista.length, 150 + m[0] * 120, 150 + m[1] * 120);
    });
    g.fillStyle = "#fff"; g.font = "bold 46px Georgia, serif";
    g.shadowColor = cor; g.shadowBlur = 14;
    g.fillText(numero, 150, 150);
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

  function animar(texto, mini) {
    const simples = texto.match(/^Rolagem 1d(\d+): (\d+)$/);
    const d = simples ? null : texto.match(/(\d+)d(\d+) \(([^)]*)\)/);
    if (!simples && !d) return;
    const qtd = simples ? 1 : +d[1], lados = +(simples ? simples[1] : d[2]);
    const soma = simples ? +simples[2] : +d[3].split("=").pop();
    const total = simples ? soma : +texto.split("=").pop();
    const d20 = qtd === 1 && lados === 20;
    const classe = d20 && soma === 20 ? "crit" : d20 && soma === 1 ? "falha" : "";
    document.querySelector(mini ? ".rola.mini" : ".rola:not(.mini)")?.remove();
    const el = document.createElement("div");
    el.className = mini ? "rola mini" : "rola";
    if (mini) setTimeout(() => el.remove(), 6000); el.setAttribute("role", "status");
    el.innerHTML = '<article><h3></h3><small>TIPO DE DADO</small><strong></strong><hr><section></section><b>Rolando…</b><div></div></article>';
    const [titulo, , tipo, , mesa, fim, detalhe] = el.firstChild.children;
    titulo.textContent = simples ? "Rolagem" : texto.split(/:| — \d/)[0];
    tipo.textContent = `${qtd}d${lados}`;
    const valores = simples ? [soma] : d[3].split("=")[0].split("+").map(Number);
    const dados = valores.slice(0, 12).map(valor => {
      const tela = mesa.appendChild(document.createElement("canvas"));
      tela.width = tela.height = 300;
      return { valor, g: tela.getContext("2d") };
    });
    el.style.setProperty("--n", Math.min(6, Math.max(3, dados.length)));
    // 1º clique pula a animação; com o resultado na tela, o clique fecha.
    let pular = false;
    el.onclick = () => el.classList.contains("fim") ? el.remove() : (pular = true);
    document.body.appendChild(el);
    const so = solido(lados), dur = 1800, ini = performance.now();
    (function quadro(agora) {
      const t = pular ? 1 : Math.min(1, Math.max(0, (agora - ini) / dur));
      const cor = t < 1 ? "#e0b35a" : classe === "crit" ? "#3aa8ff" : classe ? "#ff3b3b" : "#ffd47a";
      dados.forEach(x => desenhar(x.g, so, Math.pow(1 - t, 3), t < .8 ? 1 + Math.floor(Math.random() * lados) : x.valor, cor));
      if (t < 1) return requestAnimationFrame(quadro);
      el.classList.add("fim"); if (classe) el.classList.add(classe);
      const cores = { crit: "#3aa8ff", falha: "#777" };
      for (let i = 0; i < (classe ? 90 : 30); i++) {
        const p = el.appendChild(document.createElement("i")), a = Math.random() * 6.3, r = 100 + Math.random() * 300;
        p.style.cssText = `background:${cores[classe] || "#ffd47a"};--x:${Math.cos(a) * r}px;--y:${classe === "falha" ? 150 + Math.random() * 250 : Math.sin(a) * r}px`;
      }
      fim.textContent = classe === "crit" ? "SUCESSO CRÍTICO" : classe ? "FALHA CRÍTICA" : `Total: ${total}`;
      detalhe.textContent = `Natural ${soma} | Modificador ${total - soma >= 0 ? "+" : ""}${total - soma} | Total ${total}`;
      som(classe === "crit" ? [523, 659, 784, 1047] : classe ? [220, 165, 110] : [440, 660], classe === "falha" ? "sawtooth" : "triangle");
    })(ini);
  }
  window.showDiceResult = function (texto, curto) {
    window.registrarEvento?.("rolagem", texto, { resumo: curto || "" });
    mostrar(texto, curto);
    animar(texto);
  };

  function moeda(cara, mini) {
    const nome = cara ? "CARA" : "COROA";
    document.querySelector(mini ? ".rola.mini" : ".rola:not(.mini)")?.remove();
    const el = document.createElement("div");
    el.className = mini ? "rola mini" : "rola";
    const cunho = (desenho, legenda) => `<svg viewBox="0 0 200 200"><defs><radialGradient id="o" cx=".35" cy=".3"><stop offset="0" stop-color="#e8cf86"/><stop offset=".55" stop-color="#a87b2a"/><stop offset="1" stop-color="#4a3210"/></radialGradient><filter id="s"><feTurbulence baseFrequency=".045" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .13  0 0 0 0 .1  0 0 0 0 .04  0 0 0 3 -1.4"/><feComposite in2="SourceGraphic" operator="in"/></filter><path id="a" d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0"/></defs><circle cx="100" cy="100" r="98" fill="url(#o)" stroke="#3b280c" stroke-width="3"/><circle cx="100" cy="100" r="90" fill="none" stroke="#3b280c" stroke-width="5" stroke-dasharray="3 5"/><circle cx="100" cy="100" r="60" fill="none" stroke="#5a3f12" stroke-width="3"/><text font-size="14" letter-spacing="3" fill="#2f2008"><textPath href="#a">${legenda}</textPath></text><g fill="#3a280a" stroke="#f1d993" stroke-width="1.5">${desenho}</g><circle cx="100" cy="100" r="98" filter="url(#s)"/><path d="M45 60l28 16M128 150l22-9M60 140l8 14" stroke="#f5e3a8" stroke-opacity=".5" fill="none"/></svg>`;
    const caveira = '<path d="M62 62l76 76-7 8-76-76zM138 62l-76 76 7 8 76-76z"/><path d="M100 58c-23 0-36 15-36 33 0 12 6 18 13 22v15h46v-15c7-4 13-10 13-22 0-18-13-33-36-33z"/><circle cx="86" cy="93" r="9" fill="#d6b25a"/><circle cx="114" cy="93" r="9" fill="#d6b25a"/><path d="M100 103l-6 11h12zM88 128v-9M100 128v-9M112 128v-9"/>';
    const coroa = '<path d="M58 125l-6-55 27 23 21-35 21 35 27-23-6 55z"/><path d="M58 131h84v12H58z"/><circle cx="52" cy="68" r="6"/><circle cx="100" cy="56" r="7"/><circle cx="148" cy="68" r="6"/><circle cx="100" cy="110" r="7" fill="#d6b25a"/>';
    el.innerHTML = '<article><h3>Cara ou Coroa</h3><small>MOEDA</small><hr><section><div class="moeda"><span></span><span></span></div></section><b>No ar…</b></article>';
    document.body.appendChild(el);
    const [f1, f2] = el.querySelectorAll(".moeda span");
    f1.innerHTML = cunho(caveira, "MAR INDOMÁVEL ✦ CARA ✦");
    f2.innerHTML = cunho(coroa, "MAR INDOMÁVEL ✦ COROA ✦");
    const fim = el.querySelector("b");
    const voo = el.querySelector(".moeda").animate([
      { transform: "translateY(40px) rotateX(0deg)" },
      { transform: "translateY(-90px) rotateX(1080deg) scale(1.35)", offset: .5 },
      { transform: `translateY(0) rotateX(${2160 + (cara ? 0 : 180)}deg)` }
    ], { duration: 2000, easing: "ease-in-out", fill: "forwards" });
    voo.onfinish = () => { el.classList.add("fim"); fim.textContent = nome; som([1320, 1760], "triangle"); };
    el.onclick = () => el.classList.contains("fim") ? el.remove() : voo.finish();
    if (mini) setTimeout(() => el.remove(), 6000);
  }
  window.animarRemoto = texto => {
    texto.startsWith("Moeda") ? moeda(texto.includes("CARA"), true) : animar(texto, true);
    const titulo = document.querySelector(".rola.mini h3");
    if (titulo) titulo.textContent = "👑 Mestre rolando";
  };
  st.textContent += `.moeda{position:relative;width:140px;height:140px;margin:70px 0 20px;transform-style:preserve-3d}.moeda span{position:absolute;inset:0;display:grid;place-items:center;border-radius:50%;font-size:78px;color:#3a2a0c;background:radial-gradient(circle at 35% 30%,#ffe9a8,#c8962f 55%,#6e4d12);border:6px double #5a3f10;backface-visibility:hidden}.moeda span+span{transform:rotateX(180deg)}
.moeda{width:170px;height:170px}.moeda span{background:none;border:0;filter:drop-shadow(0 8px 6px #000a)}.moeda svg{width:100%}
.rola.mini{inset:110px auto auto 12px;padding:0;background:none;z-index:10050;width:440px;transform:scale(.6);transform-origin:top left}.rola.mini canvas{width:200px}`;

  // Campo de rolagem livre: 3d4+2 = três d4 mais 2.
  const ataque = document.getElementById("btn-ataque-basico") || document.getElementById("btn-nitoryu-aa") || document.getElementById("btn-presas-fen");
  const barra = ataque?.parentElement;
  if (!barra) return;
  st.textContent += `.livre{display:inline-flex;gap:6px}.livre input{width:150px;background:#0005;color:#eee;border:1px solid #ffffff30;border-radius:8px;padding:8px}.livre button{background:#b8282f;color:#fff;border:1px solid #e0b35a;border-radius:8px;padding:8px 14px;cursor:pointer}`;
  const caixa = document.createElement("span");
  caixa.className = "livre";
  caixa.innerHTML = '<input type="text" placeholder="Ex.: 3d4+2" aria-label="Rolagem livre, por exemplo 3d4+2"><button type="button">Rolar</button>';
  barra.appendChild(caixa);
  const [campo, botao] = caixa.children;
  function rolar() {
    const m = campo.value.replace(/\s/g, "").match(/^(\d*)d(\d+)((?:[+-]\d+)*)$/i);
    const qtd = m && +(m[1] || 1), lados = m && +m[2];
    if (!m || qtd < 1 || qtd > 30 || ![4, 6, 8, 10, 12, 20].includes(lados)) {
      alert("Escreva assim: 3d4+2 ou 1d20-1. Até 30 dados: d4, d6, d8, d10, d12 ou d20.");
      return;
    }
    const mod = (m[3].match(/[+-]\d+/g) || []).reduce((a, b) => a + Number(b), 0);
    const v = Array.from({ length: qtd }, () => 1 + Math.floor(Math.random() * lados));
    const soma = v.reduce((a, b) => a + b, 0), total = soma + mod;
    const det = qtd > 1 ? `${v.join(" + ")} = ${soma}` : soma;
    const sinal = mod ? ` ${mod > 0 ? "+" : ""}${mod}` : "";
    window.showDiceResult(`Rolagem livre — ${qtd}d${lados} (${det})${sinal} = ${total}`, `${qtd}d${lados}${sinal}: ${total}`);
  }
  botao.onclick = rolar;
  const jogar = document.createElement("button");
  jogar.type = "button"; jogar.textContent = "🪙 Moeda";
  jogar.onclick = () => {
    const cara = Math.random() < .5;
    moeda(cara);
    window.registrarRolagem?.(`Moeda: ${cara ? "CARA ☠" : "COROA ♛"}`);
  };
  caixa.appendChild(jogar);
  campo.onkeydown = e => { if (e.key === "Enter") rolar(); };
})();
