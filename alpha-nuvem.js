// Login e sincronização pelo Firebase. Carregar por último.
(function () {
  const PERSONAGEM = "alpha", DOMINIO = "@marindomavel.com";
  const LOCAIS = ["galeria", "retratoId", "fundoId"]; // imagens ficam em cada PC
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
  let parar = null, pronto = false, aplicando = false, vista = "", timer, ouvirMestre = null;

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
  // Só aparece quando algo falha.
  const status = texto => { selo.textContent = "Nuvem: " + texto; selo.hidden = !/falhou|não enviada/i.test(texto); };
  function enviar() {
    const json = compartilhado();
    if (json === vista) return;
    vista = json;
    doc.set({ json, atualizado: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true })
      .then(() => status("Sincronizado ✓"))
      .catch(e => { vista = ""; status("falhou: " + e.code); });
  }

  const salvar = window.saveState;
  window.saveState = function () {
    salvar();
    if (!pronto || aplicando) return;
    clearTimeout(timer);
    timer = setTimeout(enviar, 800);
  };

  function receber(snap) {
    if (snap.metadata.hasPendingWrites) return;
    if (!snap.exists || !snap.data().json) {
      // Primeiro acesso: a ficha deste PC vira a ficha da nuvem.
      if (!snap.metadata.fromCache) { pronto = true; enviar(); }
      return;
    }
    pronto = true;
    const json = snap.data().json;
    if (json === vista || json === compartilhado()) { vista = json; return; }
    clearTimeout(timer);
    const locais = Object.fromEntries(LOCAIS.map(k => [k, state[k]]));
    state = { ...structuredClone(DEFAULT_DATA), ...JSON.parse(json), ...locais };

    // A nuvem pode conter bônus salvos antes da fórmula oficial.
    // Recalcula após mesclar os dados remotos para não restaurar valores antigos.
    if (state.attributes && typeof state.attributes === "object") {
      Object.values(state.attributes).forEach(data => {
        if (data && data.base !== undefined) {
          data.bonus = Math.floor((Number(data.base) - 10) / 2);
        }
      });
    }

    aplicando = true;
    window.saveState(); window.init();
    aplicando = false;

    // Se a ficha remota tinha bônus antigos, grava a versão normalizada na nuvem.
    vista = json;
    enviar();
    status("Atualizado da nuvem ✓");
  }

  auth.onAuthStateChanged(user => {
    if (parar) { parar(); parar = null; }
    pronto = false; vista = "";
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
    } clearTimeout(timer);
    if (user) {
      const espera = setTimeout(() => { parar = doc.onSnapshot(receber, e => status("falhou: " + e.code)); }, 2400);
      parar = () => clearTimeout(espera);
    } else if (sessionStorage.getItem(AUTH_SESSION_KEY)) window.lockSheet();
  });
  document.getElementById("btn-lock")?.addEventListener("click", () => auth.signOut());
})();
