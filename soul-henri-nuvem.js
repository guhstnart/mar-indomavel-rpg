// Login e sincronização pelo Firebase. Carregar por último.
(function () {
  const PERSONAGEM = "soul-henri", DOMINIO = "@marindomavel.com";
  const SYNC_BASE_KEY = "mar_indomavel_sync_base_soul_henri_v1";
  const LOCAIS = ["galeria", "retratoId", "fundoId"]; // imagens ficam em cada PC
  window.FIREBASE_AUTH_ENABLED = true;
  const form = document.getElementById("lock-form");
  const senha = document.getElementById("lock-password");
  const erro = document.getElementById("lock-error");
  const usuario = Object.assign(document.createElement("input"), {
    type: "text", id: "lock-user", placeholder: "Nome do personagem ou mestre",
    autocomplete: "username", required: true, className: senha.className
  });
  senha.before(usuario);
  const avisar = texto => { erro.textContent = texto; erro.hidden = false; };

  // Captura no document: substitui a conferência antiga de senha.
  let entrar = () => avisar("Sem conexão com o servidor. Verifique a internet e recarregue.");
  document.addEventListener("submit", e => {
    if (e.target !== form) return;
    e.preventDefault(); e.stopPropagation();
    entrar();
  }, true);
  if (!window.firebase) return;

  firebase.initializeApp({
    apiKey: "AIzaSyBF42hdlgOSQ1BzglKiagCQi06VZgrxsCQ",
    authDomain: "mar-indomavel.firebaseapp.com",
    projectId: "mar-indomavel",
    storageBucket: "mar-indomavel.firebasestorage.app",
    messagingSenderId: "363636624356",
    appId: "1:363636624356:web:3c76c72d13d0a9097dd5f1"
  });
  const auth = firebase.auth();
  const doc = firebase.firestore().collection("fichas").doc(PERSONAGEM);
  let parar = null, pronto = false, aplicando = false, timer, ouvirMestre = null;

  // Só as rolagens do jogador vão para o mural do Mestre.
  const mostrar = window.showDiceResult;
  window.showDiceResult = function (texto, curto) {
    mostrar(texto, curto);
    window.registrarRolagem(texto);
  };
  window.registrarRolagem = texto => {
    if (!auth.currentUser || auth.currentUser.email !== PERSONAGEM + DOMINIO) return;
    doc.set({ rolagens: firebase.firestore.FieldValue.arrayUnion({ t: Date.now(), texto }) }, { merge: true })
      .then(() => status("Rolagem enviada ✓")).catch(e => status("Rolagem não enviada: " + e.code));
  };

  entrar = async () => {
    const nome = usuario.value.trim().toLowerCase();
    if (nome !== PERSONAGEM && nome !== "mestre") return avisar("Este usuário não tem acesso a esta ficha.");
    try {
      erro.hidden = true;
      avisar("Entrando…");
      await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
      await auth.signInWithEmailAndPassword(nome + DOMINIO, senha.value);
      erro.hidden = true;
      window.unlockSheet(nome === "mestre" ? "master" : "player");
    } catch (e) {
      avisar(e.code === "auth/network-request-failed" ? "Sem internet." : "Usuário ou senha incorretos.");
    }
  };

  const compartilhado = () => {
    const copia = { ...state };
    LOCAIS.forEach(k => delete copia[k]);
    return JSON.stringify(copia);
  };

  const selo = document.body.appendChild(document.createElement("div"));
  selo.style.cssText = "position:fixed;left:8px;bottom:70px;z-index:800;font:12px system-ui;background:#000c;color:#eee;padding:4px 8px;border-radius:6px";
  selo.hidden = true;
  const status = texto => {
    selo.textContent = "Nuvem: " + texto;
    selo.hidden = !/falhou|não enviada|conflito|pendente/i.test(texto);
  };

  let vista = null, inicializado = false, conflito = null;
  let retryTimer = null, tentativa = 0, enviando = false;

  const dialogo = document.createElement("section");
  dialogo.setAttribute("role", "alertdialog");
  dialogo.setAttribute("aria-modal", "true");
  dialogo.setAttribute("aria-labelledby", "sync-conflict-title");
  dialogo.style.cssText = "display:none;position:fixed;inset:0;z-index:2000;background:#000b;align-items:center;justify-content:center;padding:20px";
  dialogo.innerHTML = `
    <div style="width:min(460px,100%);background:#211b20;color:#f7ead1;border:1px solid #b88a43;border-radius:12px;padding:22px;box-shadow:0 12px 40px #000a;font:14px system-ui">
      <h2 id="sync-conflict-title" style="margin:0 0 10px;color:#f0c36b;font-size:19px">Conflito de sincronização</h2>
      <p style="line-height:1.5">Esta ficha foi alterada neste computador e também em outro dispositivo. Para evitar perder dados, escolha qual versão deseja manter.</p>
      <p id="sync-conflict-detail" style="color:#c9bdad;font-size:12px"></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end;margin-top:18px">
        <button type="button" id="sync-use-cloud" style="padding:10px 13px;border-radius:7px;border:1px solid #9b8059;background:#302a2d;color:#fff;cursor:pointer">Usar versão da nuvem</button>
        <button type="button" id="sync-keep-local" style="padding:10px 13px;border-radius:7px;border:0;background:#a82b31;color:#fff;font-weight:700;cursor:pointer">Manter minha versão</button>
      </div>
    </div>`;
  document.body.appendChild(dialogo);
  const detalheConflito = dialogo.querySelector("#sync-conflict-detail");
  const botaoNuvem = dialogo.querySelector("#sync-use-cloud");
  const botaoLocal = dialogo.querySelector("#sync-keep-local");

  function normalizar(json) {
    const locais = Object.fromEntries(LOCAIS.map(k => [k, state[k]]));
    const recebido = JSON.parse(json);
    const novo = { ...structuredClone(DEFAULT_DATA), ...recebido, ...locais };
    if (novo.attributes && typeof novo.attributes === "object") {
      Object.values(novo.attributes).forEach(data => {
        if (data && data.base !== undefined) data.bonus = Math.floor((Number(data.base) - 10) / 2);
      });
    }
    return novo;
  }

  function aplicarNuvem(json) {
    state = normalizar(json);
    aplicando = true;
    try {
      window.saveState();
      window.init();
    } finally {
      aplicando = false;
    }
    vista = json;
    localStorage.setItem(SYNC_BASE_KEY, json);
    clearTimeout(timer);
    if (compartilhado() !== json) setTimeout(() => enviar(), 0);
  }

  function abrirConflito(jsonRemoto, atualizado) {
    conflito = { jsonRemoto, atualizado: atualizado || null };
    detalheConflito.textContent = atualizado
      ? "A outra versão foi atualizada em " + atualizado.toDate().toLocaleString("pt-BR") + "."
      : "Há alterações remotas que ainda não foram aplicadas.";
    dialogo.style.display = "flex";
    status("conflito: escolha qual versão manter");
  }

  function fecharConflito() {
    conflito = null;
    dialogo.style.display = "none";
  }

  botaoNuvem.addEventListener("click", () => {
    if (!conflito) return;
    const remoto = conflito.jsonRemoto;
    fecharConflito();
    try {
      aplicarNuvem(remoto);
      status("Versão da nuvem aplicada ✓");
    } catch (e) {
      status("falhou ao carregar a versão da nuvem");
      console.error(e);
    }
  });

  botaoLocal.addEventListener("click", async () => {
    if (!conflito) return;
    fecharConflito();
    await enviar(true);
  });

  function agendarNovaTentativa() {
    if (retryTimer || conflito || !pronto) return;
    tentativa = Math.min(tentativa + 1, 6);
    const espera = Math.min(30000, 2000 * (2 ** (tentativa - 1)));
    status("pendente: nova tentativa em breve");
    retryTimer = setTimeout(() => {
      retryTimer = null;
      enviar();
    }, espera);
  }

  async function enviar(forcar = false) {
    if (!pronto || aplicando || enviando || conflito) return;
    const json = compartilhado();
    if (!forcar && json === vista) return;
    if (!navigator.onLine) { agendarNovaTentativa(); return; }
    enviando = true;
    try {
      const resultado = await firebase.firestore().runTransaction(async tx => {
        const atual = await tx.get(doc);
        const dados = atual.exists ? atual.data() : {};
        const remoto = typeof dados.json === "string" ? dados.json : null;
        if (!forcar && remoto !== vista && remoto !== json) {
          return { conflito: true, remoto, atualizado: dados.atualizado || null };
        }
        tx.set(doc, {
          json,
          versao: Number(dados.versao || 0) + 1,
          atualizado: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        return { salvo: true };
      });
      if (resultado.conflito) {
        abrirConflito(resultado.remoto, resultado.atualizado);
        return;
      }
      vista = json;
      localStorage.setItem(SYNC_BASE_KEY, json);
      tentativa = 0;
      clearTimeout(retryTimer); retryTimer = null;
      status("Sincronizado ✓");
      // Se o jogador editou durante a gravação, envia a versão mais recente em seguida.
      if (compartilhado() !== vista) setTimeout(() => enviar(), 0);
    } catch (e) {
      console.error("Falha ao sincronizar ficha:", e);
      agendarNovaTentativa();
    } finally {
      enviando = false;
    }
  }

  const salvar = window.saveState;
  window.saveState = function () {
    salvar();
    if (!pronto || aplicando || conflito) return;
    clearTimeout(timer);
    timer = setTimeout(() => enviar(), 800);
  };

  function receber(snap) {
    if (snap.metadata.hasPendingWrites) return;
    const dados = snap.exists ? snap.data() : {};
    const json = typeof dados.json === "string" ? dados.json : null;

    if (!json) {
      if (snap.metadata.fromCache) return;
      if (!inicializado) {
        inicializado = true;
        pronto = true;
        vista = null;
        enviar();
      }
      return;
    }

    if (!inicializado) {
      inicializado = true;
      pronto = true;
      const baseAnterior = localStorage.getItem(SYNC_BASE_KEY);
      const localInicial = compartilhado();
      const padrao = { ...structuredClone(DEFAULT_DATA) };
      LOCAIS.forEach(k => delete padrao[k]);
      const jsonPadrao = JSON.stringify(padrao);

      // Protege alterações locais/offline feitas desde a última sincronização confirmada.
      if (baseAnterior !== null && localInicial !== baseAnterior &&
          json !== baseAnterior && json !== localInicial) {
        vista = baseAnterior;
        abrirConflito(json, dados.atualizado);
        return;
      }
      // Na primeira execução desta versão ainda não existe uma referência local.
      // Se ambos os lados já têm dados diferentes do padrão, não descarta nenhum deles.
      if (baseAnterior === null && localInicial !== json && localInicial !== jsonPadrao) {
        vista = null;
        abrirConflito(json, dados.atualizado);
        return;
      }
      if (baseAnterior !== null && localInicial !== baseAnterior && json === baseAnterior) {
        vista = baseAnterior;
        enviar();
        return;
      }
      if (localInicial === json) {
        vista = json;
        localStorage.setItem(SYNC_BASE_KEY, json);
        return;
      }
      aplicarNuvem(json);
      status("Atualizado da nuvem ✓");
      return;
    }

    const local = compartilhado();
    if (json === vista) return;
    if (local === json) {
      vista = json;
      fecharConflito();
      return;
    }
    if (local === vista) {
      aplicarNuvem(json);
      status("Atualizado da nuvem ✓");
      return;
    }
    abrirConflito(json, dados.atualizado);
  }

  window.addEventListener("online", () => {
    tentativa = 0;
    clearTimeout(retryTimer); retryTimer = null;
    if (!conflito) enviar();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && navigator.onLine && !conflito) enviar();
  });

  auth.onAuthStateChanged(user => {
    if (parar) { parar(); parar = null; }
    pronto = false; inicializado = false; vista = null; fecharConflito();
    if (ouvirMestre) { ouvirMestre(); ouvirMestre = null; }
    if (user) {
      let ultima = null;
      let battleReady = false;
      let lastBattle = "";
      try { lastBattle = sessionStorage.getItem("mi-battle-intro-last") || ""; } catch (e) {}
      ouvirMestre = doc.onSnapshot(snap => {
        const data = snap.data() || {};
        const m = data.mestreRolou;
        if (ultima !== null && m && m.t !== ultima) window.animarRemoto(m.texto);
        ultima = m?.t || 0;

        const battle = data.mestreBatalha;
        if (!battleReady) {
          battleReady = true;
          if (battle?.id) {
            lastBattle = String(battle.id);
            try { sessionStorage.setItem("mi-battle-intro-last", lastBattle); } catch (e) {}
          }
          return;
        }
        if (battle?.status === "iniciada" && battle.id && String(battle.id) !== lastBattle) {
          lastBattle = String(battle.id);
          try { sessionStorage.setItem("mi-battle-intro-last", lastBattle); } catch (e) {}
          window.MI_ANNOUNCE_BATTLE?.(battle);
        }
      }, e => status("falhou: " + e.code));
    } clearTimeout(timer); clearTimeout(retryTimer); retryTimer = null; tentativa = 0;
    if (user) {
      const espera = setTimeout(() => { parar = doc.onSnapshot(receber, e => status("falhou: " + e.code)); }, 2400);
      parar = () => clearTimeout(espera);
    } else if (sessionStorage.getItem(AUTH_SESSION_KEY)) window.lockSheet();
  });
  document.getElementById("btn-lock")?.addEventListener("click", () => auth.signOut());
})();
