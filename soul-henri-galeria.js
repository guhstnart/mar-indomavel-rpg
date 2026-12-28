// Galeria (imagens no IndexedDB, dados em state.galeria) e backup completo.
(function () {
  const abas = document.querySelector(".tab-btn")?.parentElement;
  const ultimo = document.getElementById("tab-lore");
  if (!abas || !ultimo) return;
  const banco = new Promise((ok, erro) => {
    const r = indexedDB.open("mi_galeria_soul_henri", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("img");
    r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error);
  });
  const op = async (modo, fn) => {
    const db = await banco;
    return new Promise((ok, erro) => {
      const tx = db.transaction("img", modo), r = fn(tx.objectStore("img"));
      tx.oncomplete = () => ok(r.result); tx.onabort = tx.onerror = () => erro(tx.error);
    });
  };
  const ler = id => op("readonly", s => s.get(id));
  const gravar = (id, data) => op("readwrite", s => s.put(data, id));
  const lista = () => state.galeria || [];

  const st = document.createElement("style");
  st.textContent = `.gal-topo{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:flex-end}
.gal-add{margin-right:auto}.gal-add input{display:none}
.gal-add,#tab-galeria button{font:600 13px system-ui,sans-serif;background:#232127;color:#eee;border:1px solid #ffffff24;border-radius:8px;padding:9px 14px;cursor:pointer}
.gal-add{background:#b8282f;border-color:#e0b35a}#tab-galeria button:hover{border-color:#e0b35a}#tab-galeria button.on{background:#e0b35a;color:#17120a}#tab-galeria button.perigo{color:#ff8a8a}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px;margin-top:16px;min-height:120px}
.gal:empty::after{content:"Arraste imagens para cá ou use Adicionar imagens.";grid-column:1/-1;border:2px dashed #ffffff30;border-radius:12px;padding:36px;text-align:center;opacity:.7}
.gal figure{margin:0;display:flex;flex-direction:column;gap:8px;padding:10px;background:#1a181d;border:1px solid #ffffff1c;border-radius:12px}
.gal img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;cursor:zoom-in}
.gal input,.gal textarea{box-sizing:border-box;width:100%;background:#0005;color:#eee;border:1px solid #ffffff1c;border-radius:6px;padding:8px;font:13px system-ui,sans-serif;resize:vertical}
.gal .acoes{display:grid;grid-template-columns:1fr 1fr;gap:6px}.gal .acoes .perigo{grid-column:1/-1}
.gal-ver{position:fixed;inset:0;z-index:9500;background:#000e;display:grid;place-items:center}.gal-ver img{max-width:95vw;max-height:95vh}`;
  document.head.appendChild(st);

  const aba = document.createElement("button");
  aba.type = "button"; aba.className = "tab-btn"; aba.dataset.tab = "tab-galeria"; aba.textContent = "Galeria";
  abas.appendChild(aba);
  const painel = document.createElement("section");
  painel.id = "tab-galeria"; painel.className = "tab-panel";
  painel.innerHTML = '<div class="gal-topo"><label class="gal-add">＋ Adicionar imagens<input type="file" accept="image/png,image/jpeg,image/webp" multiple></label><button type="button">Retrato padrão</button><button type="button">Fundo padrão</button></div><div class="gal"></div>';
  ultimo.after(painel);
  // Se a ficha já abriu, a aba nova ainda não tem o clique de setupTabs.
  aba.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn, .tab-panel").forEach(e => e.classList.remove("active"));
    aba.classList.add("active"); painel.classList.add("active");
  });
  const [campo, semRetrato, semFundo] = painel.querySelectorAll("input, button");
  const grade = painel.querySelector(".gal");
  const originais = [...document.querySelectorAll('img[src="SoulHenri.jpg"]')];

  async function aparencia() {
    const r = state.retratoId && await ler(state.retratoId), f = state.fundoId && await ler(state.fundoId);
    originais.forEach(i => i.src = r || "SoulHenri.jpg");
    document.body.style.backgroundImage = f ? `linear-gradient(#000b,#000b),url("${f}")` : "";
    document.body.style.backgroundSize = f ? "cover" : "";
    document.body.style.backgroundAttachment = f ? "fixed" : "";
  }
  const mudar = fn => { fn(); saveState(); desenhar(); };
  const novo = (tag, props) => Object.assign(document.createElement(tag), props);

  async function desenhar() {
    const cartoes = await Promise.all(lista().map(async ({ id, nome, desc }) => {
      const fig = novo("figure", {}), data = await ler(id);
      const img = novo("img", { src: data || "", alt: nome });
      img.onclick = () => {
        const v = novo("div", { className: "gal-ver" });
        v.append(novo("img", { src: data, alt: nome })); v.onclick = () => v.remove();
        document.body.append(v);
      };
      const n = novo("input", { value: nome, placeholder: "Nome" });
      const d = novo("textarea", { value: desc, placeholder: "Descrição", rows: 2 });
      n.onchange = () => mudar(() => lista().find(i => i.id === id).nome = n.value);
      d.onchange = () => mudar(() => lista().find(i => i.id === id).desc = d.value);
      const botao = (t, fn) => novo("button", { type: "button", textContent: t, onclick: () => mudar(fn) });
      const acoes = novo("div", { className: "acoes" });
      const marca = (chave, texto) => {
        const b = botao(state[chave] === id ? "✓ " + texto : "Usar como " + texto.toLowerCase(), () => state[chave] = id);
        if (state[chave] === id) b.className = "on";
        return b;
      };
      fig.append(img, n, d, acoes);
      acoes.append(marca("retratoId", "Retrato"), marca("fundoId", "Fundo"),
        // A imagem fica no banco para o Desfazer funcionar.
        botao("Excluir", () => {
          state.galeria = lista().filter(i => i.id !== id);
          if (state.retratoId === id) state.retratoId = null;
          if (state.fundoId === id) state.fundoId = null;
        }));
      acoes.lastChild.className = "perigo";
      return fig;
    }));
    grade.replaceChildren(...cartoes);
    await aparencia();
  }
  semRetrato.onclick = () => mudar(() => state.retratoId = null);
  semFundo.onclick = () => mudar(() => state.fundoId = null);

  async function comprimir(arquivo) {
    const b = await createImageBitmap(arquivo), k = Math.min(1, 1600 / Math.max(b.width, b.height));
    const c = novo("canvas", { width: Math.round(b.width * k), height: Math.round(b.height * k) });
    c.getContext("2d").drawImage(b, 0, 0, c.width, c.height);
    return c.toDataURL("image/webp", .85);
  }
  const adicionar = async arquivos => {
    for (const a of [...arquivos].filter(f => /^image\/(png|jpeg|webp)$/.test(f.type))) {
      try {
        const id = crypto.randomUUID();
        await gravar(id, await comprimir(a));
        mudar(() => state.galeria = [...lista(), { id, nome: a.name.replace(/\.\w+$/, ""), desc: "" }]);
      } catch (e) { alert(`Não foi possível salvar "${a.name}". Verifique o formato e o espaço livre.`); }
    }
    campo.value = "";
  };
  campo.onchange = () => adicionar(campo.files);
  painel.ondragover = e => e.preventDefault();
  painel.ondrop = e => { e.preventDefault(); adicionar(e.dataTransfer.files); };

  async function exportar() {
    const imagens = [];
    for (const { id } of lista()) imagens.push({ id, data: await ler(id) });
    const blob = new Blob([JSON.stringify({ formato: "mar-indomavel-soul-henri", versao: 2, ficha: state, imagens })], { type: "application/json" });
    const a = novo("a", { href: URL.createObjectURL(blob), download: "ficha-soul-henri-mar-indomavel.json" });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function importar(arquivo) {
    try {
      const j = JSON.parse(await arquivo.text());
      const v2 = j?.formato === "mar-indomavel-soul-henri" && j.versao === 2;
      const ficha = v2 ? j.ficha : j, imagens = v2 ? j.imagens : [];
      const valido = ficha && !j.formato === !v2 && ("attributes" in ficha || "hpAtual" in ficha) &&
        ["enabledSkills", "learnableSkills", "galeria", "historico"].every(k => ficha[k] === undefined || Array.isArray(ficha[k])) &&
        imagens.every(i => typeof i.id === "string" && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(i.data));
      if (!valido) throw new Error();
      if (!confirm("Substituir a ficha atual por este backup?")) return;
      for (const i of imagens) await gravar(i.id, i.data);
      state = { ...structuredClone(DEFAULT_DATA), ...ficha, moonPhase: ficha.moonPhase || DEFAULT_DATA.moonPhase, memorySkills: Array.isArray(ficha.memorySkills) ? ficha.memorySkills : [] };
      saveState(); init();
      alert("Ficha importada com sucesso!");
    } catch (e) { alert("Não foi possível importar: arquivo inválido ou sem espaço. A ficha atual foi mantida."); }
  }
  // Captura antes dos botões originais para usar o formato completo.
  document.addEventListener("click", e => {
    if (e.target.closest("#btn-export")) { e.stopPropagation(); exportar().catch(() => alert("Falha ao exportar.")); }
  }, true);
  document.addEventListener("change", e => {
    if (e.target.id !== "import-file") return;
    e.stopPropagation();
    if (e.target.files[0]) importar(e.target.files[0]);
    e.target.value = "";
  }, true);

  const iniciar = window.init;
  window.init = function () { iniciar(); desenhar(); };
  desenhar();
})();
