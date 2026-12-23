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
  let parar = null, pronto = false, aplicando = false, vista = "", timer, rolagens = [];

  // Só as rolagens do jogador vão para o mural do Mestre.
  const mostrar = window.showDiceResult;
  window.showDiceResult = function (texto, curto) {
    mostrar(texto, curto);
    if (!auth.currentUser || auth.currentUser.email !== PERSONAGEM + DOMINIO) return;
    rolagens = [...rolagens, { t: Date.now(), texto }].slice(-30);
    doc.set({ rolagens }, { merge: true }).catch(() => status("Rolagem não enviada"));
  };

  entrar = async () => {
    const nome = usuario.value.trim().toLowerCase();
    if (nome !== PERSONAGEM && nome !== "mestre") return avisar("Este usuário não tem acesso a esta ficha.");
    try {
      erro.hidden = true;
      await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
      await auth.signInWithEmailAndPassword(nome + DOMINIO, senha.value);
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
  const status = texto => { const b = document.getElementById("save-status"); if (b) b.textContent = texto; };
  function enviar() {
    const json = compartilhado();
    if (json === vista) return;
    vista = json;
    doc.set({ json, atualizado: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true })
      .then(() => status("Sincronizado ✓"))
      .catch(() => { vista = ""; status("Falha ao sincronizar"); });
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
    rolagens = snap.data().rolagens || rolagens;
    pronto = true;
    const json = snap.data().json;
    if (json === vista || json === compartilhado()) { vista = json; return; }
    clearTimeout(timer);
    const locais = Object.fromEntries(LOCAIS.map(k => [k, state[k]]));
    state = { ...structuredClone(DEFAULT_DATA), ...JSON.parse(json), ...locais };
    aplicando = true;
    window.saveState(); window.init();
    aplicando = false;
    vista = compartilhado();
    status("Atualizado da nuvem ✓");
  }

  auth.onAuthStateChanged(user => {
    if (parar) { parar(); parar = null; }
    pronto = false; vista = ""; clearTimeout(timer);
    if (user) {
      const espera = setTimeout(() => { parar = doc.onSnapshot(receber, () => alert("Sem permissão para sincronizar. Confira as regras do Firestore.")); }, 1600);
      parar = () => clearTimeout(espera);
    } else if (sessionStorage.getItem(AUTH_SESSION_KEY)) window.lockSheet();
  });
  document.getElementById("btn-lock")?.addEventListener("click", () => auth.signOut());
})();
