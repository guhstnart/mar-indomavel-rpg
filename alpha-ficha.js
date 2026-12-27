const STORAGE_KEY = "mar_indomavel_ficha_alpha_v1";
const AUTH_SESSION_KEY = "mar_indomavel_auth_alpha_v1";
const PLAYER_PASSWORD = null; // login feito pelo Firebase
const MASTER_PASSWORD = null; // login feito pelo Firebase

const MOON_PHASES = {
  "noite-1": {
    label: "🌑 Noite 1 — Lua Nova",
    summary: "+2 Furtividade | Estática cai para +1",
    group: "nova",
    isSulong: false
  },
  "noite-2": {
    label: "🌓 Noite 2 — Lua Crescente",
    summary: "Neutra (Sem bônus/penalidades extras)",
    group: "neutra",
    isSulong: false
  },
  "noite-3": {
    label: "🌓 Noite 3 — Lua Crescente",
    summary: "Neutra (Sem bônus/penalidades extras)",
    group: "neutra",
    isSulong: false
  },
  "noite-4": {
    label: "🌔 Noite 4 — Gibosa",
    summary: "Estática sobe para +3 | -2 em testes de Carisma",
    group: "gibosa",
    isSulong: false
  },
  "noite-5": {
    label: "🌕 Noite 5 — Cheia (SULONG)",
    summary: "+1D4 Dano Elétrico e Destreza | Rolagem de Fúria/Sanidade no início do turno (1D8)",
    group: "sulong",
    isSulong: true
  },
  "noite-6": {
    label: "🌖 Noite 6 — Gibosa",
    summary: "Estática sobe para +3 | -2 em testes de Carisma",
    group: "gibosa",
    isSulong: false
  },
  "noite-7": {
    label: "🌗 Noite 7 — Lua Minguante",
    summary: "Neutra (Sem bônus/penalidades extras)",
    group: "neutra",
    isSulong: false
  },
  "noite-8": {
    label: "🌗 Noite 8 — Lua Minguante",
    summary: "Neutra (Sem bônus/penalidades extras)",
    group: "neutra",
    isSulong: false
  }
};

const DEFAULT_DATA = {
  name: "Alpha (Raito Raijin)",
  race: "Mink (?)",
  fv: 5,
  age: "15",
  speed: "12 metros",
  style: "Electro (Canaliza eletricidade nos punhos e corpo)",
  job: "O Vigia (O Guarda do Navio)",
  akuma: "Nenhuma (até o momento)",
  hpAtual: 51,
  hpMax: 51,
  stAtual: 19,
  stMax: 19,
  ca: 15,
  pp: 0,
  aa: "Soco de Luta - 1D6 +3 (FOR)",
  berries: 25,
  bounty: 0,
  tempStatus: "",
  maxSkills: 5,
  slotsMax: 7,
  moonPhase: "noite-8",
  attributes: {
    FOR: { base: 16, bonus: 3 },
    DES: { base: 20, bonus: 5 },
    CON: { base: 14, bonus: 2 },
    INT: { base: 15, bonus: 2 },
    SAB: { base: 17, bonus: 3 },
    CAR: { base: 7, bonus: -2 }
  },
  racePassives: [
    {
      name: "Estática",
      desc: "Seus ataques corpo a corpo causam +2 de dano elétrico adicional em inimigos ao contato físico."
    },
    {
      name: "Sentido Felino",
      desc: "Ao fazer um teste de Percepção, role um D4 adicional (1D20 + 1D4 = Resultado)."
    },
    {
      name: "Vulnerabilidade à Hidratação/Frio",
      desc: "Quando está encharcado ou em ambientes de frio extremo, seu dano elétrico é reduzido pela metade e você perde o bônus de Sentido Felino."
    },
    {
      name: "Habilidade Especial: Sulong",
      desc: "Requisito: Lua Cheia. Efeito: Aumenta todo dano elétrico e testes de Destreza em +1D4. Instinto Animal: No início de cada turno, role 1D8. Par (2,4,6,8): Controle total. Ímpar (1,3,5,7): Fúria total (ataca o alvo mais próximo, aliado ou inimigo). Consequência: Após 4 turnos, perde o próximo turno (exaustão) e sofre -4 em Destreza até o fim do próximo combate."
    }
  ],
  jobFeatures: [
    {
      name: "Sentinela da Gávea",
      desc: "Enquanto estiver consciente e em seu posto de vigia, o grupo (e o navio) não pode ser Surpreendido em combate. Uma vez por viagem de barco, pode fazer um teste de Sabedoria (Percepção) CD 13 para avistar frotas inimigas, tempestades ou ilhas ocultas com antecedência."
    },
    {
      name: "Reflexo de Interceptação",
      desc: "Uma vez por combate, quando um aliado a até 9m for alvo de um ataque físico bem-sucedido, gasta 2 de Estamina e usa sua Reação para entrar na frente. Rola Destreza (Acrobacia) contra o acerto inimigo; se for maior, desvia o golpe completamente."
    }
  ],
  enabledSkills: [
    {
      name: "Passo Pantera",
      type: "Passiva",
      cost: "Sempre ativa",
      desc: "Os passos do Alpha são naturalmente abafados. Tem Vantagem (rola 2 dados e pega o maior) em testes de Furtividade para se aproximar de alguém pelas costas."
    },
    {
      name: "Radar Sensorial (Bigodes Elétricos)",
      type: "Passiva",
      cost: "Sempre ativa",
      desc: "Recebe +2 na Percepção passiva para notar inimigos escondidos ou armadilhas elétricas."
    },
    {
      name: "Curto-Circuito (Paralisia Focada)",
      type: "Habilidade Ativa",
      cost: "Ação Padrão | 4 de Estamina",
      desc: "Soco focado em sobrecarregar o sistema nervoso. Não causa dano, mas o inimigo faz um Teste de CON; se falhar, sofre paralisia temporária (não realiza Ações, apenas se move no próximo turno)."
    }
  ],
  memorySkills: [],
  learnableSkills: [
    {
      name: "1. Pelagem Estática",
      type: "Passiva",
      cost: "Sempre ativa",
      desc: "Sempre que um inimigo agarrar o Alpha ou acertar um ataque corpo a corpo desarmado contra ele, sofre 1 ponto de dano elétrico."
    },
    {
      name: "2. Metabolismo Artificial",
      type: "Passiva",
      cost: "Sempre ativa",
      desc: "Devido às injeções do laboratório, tem Vantagem em testes de CON para resistir a venenos, toxinas e doenças."
    },
    {
      name: "5. Garra Voltaica (Ataque Básico de Electro)",
      type: "Ativa",
      cost: "Ação Padrão | 2 de Estamina",
      desc: "Ataque corpo a corpo normal que adiciona +1d4 de dano elétrico ao dano do soco."
    },
    {
      name: "6. Choque Nervoso (Controle / Paralisia Leve)",
      type: "Ativa",
      cost: "Ação Padrão | 3 de Estamina",
      desc: "Alvo toma o dano normal do soco e faz Teste de CON. Se falhar, o deslocamento cai pela metade no próximo turno."
    },
    {
      name: "7. Impulso Faísca (Mobilidade)",
      type: "Ativa",
      cost: "Ação Bônus | 2 de Estamina",
      desc: "Move-se para uma Zona Adjacente (ou se afasta de um inimigo) tão rápido que não gera Ataques de Oportunidade."
    },
    {
      name: "9. Clarão Elétrico (Debuff)",
      type: "Ativa",
      cost: "Ação Bônus | 2 de Estamina",
      desc: "Fagulha brilhante no rosto do inimigo. Teste de DES; se falhar, fica Ofuscado e tem desvantagem no próximo ataque."
    },
    {
      name: "10. Desfibrilador Manual (Suporte)",
      type: "Ativa",
      cost: "Ação Padrão | 5 de Estamina",
      desc: "Choque controlado no peito de um aliado caído com 0 HP. O aliado é estabilizado instantaneamente e acorda com 1 HP."
    }
  ],
  inventory: [
    {
      name: "Manto Vermelho de Viagem",
      category: "Equipamento",
      status: "Equipado",
      slots: 1,
      uses: "-",
      value: "?",
      desc: "Um capote curto e fluído feito de tecido resistente em tons de vermelho-fechado, decorado com uma larga faixa amarela em sua borda inferior. Traz memórias do lar."
    },
    {
      name: "Estimulante de Alerta",
      category: "Consumível",
      status: "No Inventário",
      slots: 1,
      uses: "2/2",
      value: "?",
      desc: "Pílulas amargas que ignoram exaustão por falta de sono por 24h em turnos de vigília."
    }
  ],
  appearance: "Estatura baixa e pelagem felina escura. Veste roupas discretas e práticas para não chamar atenção, com exceção de um manto vermelho rubi com detalhes em dourado. Usa faixas enroladas ao redor dos punhos.",
  backstory: `Durante a infância, você e seu irmão, Beta (Riki Raijin), foram reduzidos a meras cobaias em um laboratório secreto na grande ilha de Zou. Os cientistas por trás do projeto pertenciam a uma subespécie de Minks felinos de pelagem escura — uma linhagem escondida e detestada pelos outros Minks, famosa por gerar assassinos frios e implacáveis que priorizam seus objetivos acima de qualquer ética.

Sob o julgo deles, os dias se resumiam a testes cruéis, treinamentos físicos exaustivos e injeções diárias que os deixavam doentes e sofrendo com fortes efeitos colaterais. O seu único conforto era o apoio incondicional do seu irmão e a empatia silenciosa do Doutor Genn (Gennadios), que, apesar de carregar o sangue dessa mesma raça sombria, parecia ser o único a ter pena de vocês.

Até que uma noite mudou tudo. O Dr.Sigma te acordou de madrugada em meio a um caos de alarmes e guardas correndo pelos corredores. Durante a fuga desesperada, o Doutor foi atingido. Em um último ato para te salvar, ele te escondeu em um pequeno barco, envolveu-o com o seu próprio manto e deu a ordem final: "Fuja para bem longe e não olhe para trás". Você nunca mais o viu.

Após dias à deriva, você encontrou terra firme. Para sobreviver, tornou-se um caçador de recompensas e ladrão ocasional, vivendo sempre com o mínimo necessário. Hoje, embora seu corpo seja livre, sua mente ainda é prisioneira daquela noite. O que mais te atormenta é o peso da escolha que foi forçado a fazer... ter fugido e deixado seu irmão nas mãos deles.`,
  psycheGoals: "Encontrar e resgatar o Beta, descobrir o que aconteceu com o Doutor Genn / Dr. Sigma.",
  psycheFears: "Pânico ao ver agulhas ou hospitais, medo profundo do mar, agir de forma irracional para proteger quem gosta.",
  psycheTraits: "Instinto de sobrevivência afiado, lealdade inabalável com quem conquista sua confiança.",
  psycheIdeals: "Nunca abandonar um companheiro para trás de novo; roubar apenas de quem tem muito.",
  notes: ""
};

let state = loadState();
let appInitialized = false;
let pointerDrag = null;
let pendingRemove = null;
let pendingItemRemove = null;
let pendingEdit = null;
let rollHistory = [];

function getZoneArray(zone) {
  if (!Array.isArray(state.memorySkills)) state.memorySkills = [];
  if (zone === "enabled") return state.enabledSkills;
  if (zone === "memory") return state.memorySkills;
  return state.learnableSkills;
}

function unlockSheet(role) {
  sessionStorage.setItem(AUTH_SESSION_KEY, role);
  document.getElementById("lock-screen").hidden = true;
  document.getElementById("sheet-app").hidden = false;
  document.getElementById("lock-error").hidden = true;
  document.getElementById("lock-password").value = "";

  const roleBadge = document.getElementById("role-badge");
  if (roleBadge) {
    roleBadge.textContent = role === "master" ? "Modo Mestre" : "Modo Jogador";
  }

  if (!appInitialized) {
    setupTabs();
    setupQuickAdjustButtons();
    setupDiceRoller();
    setupMoonPhase();
    setupGlobalPointerDrag();
    setupGlobalItemPointerDrag();
    setupModals();
    setupColorPalettes();
    setupActions();
    init();
    appInitialized = true;
  }
}

function lockSheet() {
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  document.getElementById("sheet-app").hidden = true;
  document.getElementById("lock-screen").hidden = false;
  document.getElementById("lock-password").value = "";
  document.getElementById("lock-password").focus();
}

function setupLockScreen() {
  const savedRole = sessionStorage.getItem(AUTH_SESSION_KEY);
  if (savedRole === "player" || savedRole === "master") {
    unlockSheet(savedRole);
    return;
  }

  const form = document.getElementById("lock-form");
  const input = document.getElementById("lock-password");
  const errorEl = document.getElementById("lock-error");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const typed = input.value.trim();
    if (typed === PLAYER_PASSWORD) {
      unlockSheet("player");
    } else if (typed === MASTER_PASSWORD) {
      unlockSheet("master");
    } else {
      errorEl.hidden = false;
      input.select();
    }
  });
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const merged = {
        ...structuredClone(DEFAULT_DATA),
        ...parsed,
        moonPhase: parsed.moonPhase || DEFAULT_DATA.moonPhase,
        memorySkills: Array.isArray(parsed.memorySkills) ? parsed.memorySkills : []
      };

      // Recalcula os bônus ao carregar para atualizar fichas salvas com a fórmula antiga.
      merged.attributes = Object.fromEntries(
        Object.entries({ ...DEFAULT_DATA.attributes, ...(parsed.attributes || {}) }).map(([abbr, data]) => [
          abbr,
          {
            ...data,
            bonus: calcBonusFromBase(data.base)
          }
        ])
      );

      return merged;
    }
  } catch (e) {
    console.error("Erro ao carregar ficha:", e);
  }
  return structuredClone(DEFAULT_DATA);
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const badge = document.getElementById("save-status");
  if (badge) {
    badge.textContent = "Salvo agora ✓";
    clearTimeout(window._saveTimer);
    window._saveTimer = setTimeout(() => {
      badge.textContent = "Salvo automaticamente";
    }, 1500);
  }
}

function calcBonusFromBase(val) {
  const n = Number(val);
  if (Number.isNaN(n)) return 0;
  return Math.floor((n - 10) / 2);
}

function formatMod(mod) {
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

function updateBars() {
  const hpPct = state.hpMax > 0 ? Math.max(0, Math.min(100, (state.hpAtual / state.hpMax) * 100)) : 0;
  const stPct = state.stMax > 0 ? Math.max(0, Math.min(100, (state.stAtual / state.stMax) * 100)) : 0;
  document.getElementById("hp-bar").style.width = `${hpPct}%`;
  document.getElementById("st-bar").style.width = `${stPct}%`;
}

function renderSimpleFields() {
  document.querySelectorAll("[data-field]").forEach((el) => {
    const key = el.dataset.field;
    if (state[key] !== undefined) {
      el.value = state[key];
    }
    const eventName = key === "slotsMax" ? "change" : "input";
    el.addEventListener(eventName, () => {
      if (key === "slotsMax") {
        const novoLimite = Math.max(0, Number(el.value) || 0);
        const ocupados = getPersonalSlotsUsed();
        if (novoLimite < ocupados) {
          el.value = state.slotsMax;
          alert(`O limite não pode ser menor que os ${ocupados} slots já ocupados no inventário pessoal.`);
          return;
        }
        state.slotsMax = novoLimite;
        saveState();
        return;
      }
      state[key] = el.type === "number" ? Number(el.value) : el.value;
      if (key === "hpAtual" || key === "hpMax" || key === "stAtual" || key === "stMax") {
        updateBars();
      }
      saveState();
    });
  });
  updateBars();
  refreshBasicAttackButton();
}

function renderAttributes() {
  const grid = document.getElementById("attr-grid");
  grid.innerHTML = "";

  Object.entries(state.attributes).forEach(([abbr, data]) => {
    const box = document.createElement("div");
    box.className = "attr-box";

    box.innerHTML = `
      <span class="attr-name">${abbr}</span>
      <input type="number" class="attr-base" value="${data.base}" aria-label="Valor base de ${abbr}">
      <div class="attr-bonus-wrap">
        <span>Bônus:</span>
        <input type="number" class="attr-bonus" value="${data.bonus}" aria-label="Bônus de ${abbr}">
      </div>
      <button type="button" class="btn-roll-attr">Rolar 1d20</button>
    `;

    const baseInput = box.querySelector(".attr-base");
    const bonusInput = box.querySelector(".attr-bonus");
    const rollBtn = box.querySelector(".btn-roll-attr");

    baseInput.addEventListener("input", () => {
      const newBase = Number(baseInput.value) || 0;
      const autoBonus = calcBonusFromBase(newBase);
      state.attributes[abbr].base = newBase;
      state.attributes[abbr].bonus = autoBonus;
      bonusInput.value = autoBonus;
      saveState();
    });

    bonusInput.addEventListener("input", () => {
      state.attributes[abbr].bonus = Number(bonusInput.value) || 0;
      saveState();
    });

    rollBtn.addEventListener("click", () => {
      const d20 = Math.floor(Math.random() * 20) + 1;
      const mod = Number(state.attributes[abbr].bonus) || 0;
      const total = d20 + mod;
      showDiceResult(
        `Teste de ${abbr}: 1d20 (${d20}) ${formatMod(mod)} = ${total}`,
        `${abbr}: ${total} (${d20}${formatMod(mod)})`
      );
    });

    grid.appendChild(box);
  });
}

function renderDiceHistory() {
  const wrap = document.getElementById("dice-history-wrap");
  const list = document.getElementById("dice-history-list");
  if (!wrap || !list) return;

  if (rollHistory.length === 0) {
    wrap.hidden = true;
    list.innerHTML = "";
    return;
  }

  wrap.hidden = false;
  list.innerHTML = "";
  rollHistory.forEach((entry, index) => {
    const chip = document.createElement("span");
    chip.className = index === 0 ? "dice-history-chip latest" : "dice-history-chip";
    chip.textContent = `${entry.time} • ${entry.shortText}`;
    chip.title = entry.fullText;
    list.appendChild(chip);
  });
}

function showDiceResult(text, shortLabel = null) {
  const res = document.getElementById("dice-result");
  res.textContent = text;

  const now = new Date();
  const timeStr = now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  rollHistory.unshift({
    time: timeStr,
    fullText: text,
    shortText: shortLabel || text.replace(/^Rolagem\s+/i, "")
  });
  if (rollHistory.length > 5) {
    rollHistory.length = 5;
  }
  renderDiceHistory();
}

function setupQuickAdjustButtons() {
  document.querySelectorAll(".btn-mini").forEach((btn) => {
    if (!btn.dataset.target) return;
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      const op = btn.dataset.op;
      const deltaInput = document.getElementById(`${target}-delta`);
      const amount = Number(deltaInput.value) || 0;
      if (amount <= 0) return;

      const fieldKey = target === "hp" ? "hpAtual" : "stAtual";
      const current = Number(state[fieldKey]) || 0;
      state[fieldKey] = op === "sub" ? current - amount : current + amount;

      document.getElementById(`${target}-atual`).value = state[fieldKey];
      deltaInput.value = "";
      updateBars();
      saveState();
    });
  });
}

function parseBasicAttack(value) {
  const raw = String(value || "").trim();
  const diceMatch = raw.match(/(\d+)?\s*[dD]\s*(\d+)/);
  if (!diceMatch) return null;

  const diceCount = diceMatch[1] ? Number(diceMatch[1]) : 1;
  const diceSides = Number(diceMatch[2]);
  if (!Number.isInteger(diceCount) || diceCount < 1 || diceCount > 100) return null;
  if (!Number.isInteger(diceSides) || diceSides < 2 || diceSides > 1000) return null;

  const afterDice = raw.slice(diceMatch.index + diceMatch[0].length);
  const attributeMatch = afterDice.match(/(FOR|DES|CON|INT|SAB|CAR)\b/i);
  const attribute = attributeMatch ? attributeMatch[1].toUpperCase() : "";

  let modifier = 0;
  const numericModifierMatch = afterDice.match(/([+-])\s*(\d+)/);
  if (numericModifierMatch) {
    modifier = Number(numericModifierMatch[2]) * (numericModifierMatch[1] === "-" ? -1 : 1);
  } else {
    const attributeModifierMatch = afterDice.match(/([+-])\s*(FOR|DES|CON|INT|SAB|CAR)\b/i);
    if (attributeModifierMatch) {
      const modifierAttribute = attributeModifierMatch[2].toUpperCase();
      const attributeBonus = Number(state.attributes[modifierAttribute]?.bonus) || 0;
      modifier = attributeBonus * (attributeModifierMatch[1] === "-" ? -1 : 1);
    }
  }

  const attackName = raw.slice(0, diceMatch.index).replace(/[\s:–—-]+$/, "").trim() || "Ataque Básico";
  return { attackName, diceCount, diceSides, modifier, attribute };
}

function refreshBasicAttackButton() {
  const input = document.getElementById("char-aa");
  const button = document.getElementById("btn-ataque-basico");
  if (!input || !button) return;

  const attack = parseBasicAttack(input.value);
  button.disabled = !attack;
  if (!attack) {
    button.title = "Formato esperado: Nome do ataque: 1D6+3FOR";
    return;
  }

  const modifierText = attack.modifier === 0 ? "" : ` ${formatMod(attack.modifier)}${attack.attribute ? ` ${attack.attribute}` : ""}`;
  button.title = `Rolar ${attack.attackName}: ${attack.diceCount}d${attack.diceSides}${modifierText}`;
}

function rollBasicAttack() {
  const input = document.getElementById("char-aa");
  const attack = parseBasicAttack(input?.value);
  if (!attack) {
    refreshBasicAttackButton();
    return;
  }

  const rolls = [];
  for (let i = 0; i < attack.diceCount; i += 1) {
    rolls.push(Math.floor(Math.random() * attack.diceSides) + 1);
  }

  const diceTotal = rolls.reduce((sum, roll) => sum + roll, 0);
  const total = diceTotal + attack.modifier;
  const diceLabel = `${attack.diceCount}d${attack.diceSides}`;
  const diceDetail = attack.diceCount === 1
    ? `${diceLabel} (${rolls[0]})`
    : `${diceLabel} (${rolls.join(" + ")} = ${diceTotal})`;
  const modifierDetail = attack.modifier === 0
    ? ""
    : ` ${formatMod(attack.modifier)}${attack.attribute ? ` ${attack.attribute}` : ""}`;

  showDiceResult(
    `Ataque Básico (AA) — ${attack.attackName}: ${diceDetail}${modifierDetail} = ${total}`,
    `${attack.attackName}: ${total} (${diceLabel}${modifierDetail})`
  );
}

function setupDiceRoller() {
  document.querySelectorAll(".btn-dice[data-die]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const sides = Number(btn.dataset.die);
      const roll = Math.floor(Math.random() * sides) + 1;
      showDiceResult(`Rolagem 1d${sides}: ${roll}`, `1d${sides} = ${roll}`);
    });
  });

  const basicAttackInput = document.getElementById("char-aa");
  const basicAttackButton = document.getElementById("btn-ataque-basico");
  if (basicAttackInput && basicAttackButton) {
    basicAttackInput.addEventListener("input", refreshBasicAttackButton);
    basicAttackButton.addEventListener("click", rollBasicAttack);
    refreshBasicAttackButton();
  }

  const btnClearHistory = document.getElementById("btn-clear-history");
  if (btnClearHistory) {
    btnClearHistory.addEventListener("click", () => {
      rollHistory = [];
      renderDiceHistory();
    });
  }
}

function renderMoonPhase() {
  const select = document.getElementById("moon-phase-select");
  const banner = document.getElementById("moon-active-banner");
  const phaseKey = MOON_PHASES[state.moonPhase] ? state.moonPhase : "noite-8";
  const info = MOON_PHASES[phaseKey];

  select.value = phaseKey;
  banner.classList.toggle("sulong-active", Boolean(info.isSulong));
  banner.innerHTML = `<strong>Buffs Atuais — ${info.label}:</strong> ${info.summary}`;

  document.querySelectorAll(".moon-night-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.phase === phaseKey);
  });

  document.querySelectorAll(".moon-effect-card").forEach((card) => {
    const isMatch = card.dataset.group === info.group;
    card.hidden = !isMatch;
    card.classList.toggle("highlighted", isMatch);
  });
}

function setupMoonPhase() {
  const select = document.getElementById("moon-phase-select");
  select.addEventListener("change", () => {
    state.moonPhase = select.value;
    renderMoonPhase();
    saveState();
  });

  document.querySelectorAll(".moon-night-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const phase = chip.dataset.phase;
      if (!MOON_PHASES[phase]) return;
      state.moonPhase = phase;
      renderMoonPhase();
      saveState();
    });
  });
}

function renderStaticFeatures() {
  const raceList = document.getElementById("race-passives-list");
  raceList.innerHTML = state.racePassives
    .map((f) => `<div class="feature-item"><h3>${f.name}</h3><p>${f.desc}</p></div>`)
    .join("");

  const jobList = document.getElementById("job-features-list");
  jobList.innerHTML = state.jobFeatures
    .map((f) => `<div class="feature-item"><h3>${f.name}</h3><p>${f.desc}</p></div>`)
    .join("");
}

function showSkillLimitModal() {
  const modal = document.getElementById("skill-limit-modal");
  const message = document.getElementById("skill-limit-message");
  const used = state.enabledSkills.length;
  const limit = Math.max(0, Number(state.maxSkills) || 0);
  message.textContent = `Você já está utilizando todos os espaços disponíveis (${used}/${limit}). Aumente seu limite para habilitar ou criar outra skill.`;
  modal.hidden = false;
  document.getElementById("btn-close-skill-limit").focus();
}

function moveSkill(fromZone, fromIndex, toZone, targetIndex = null) {
  const sourceArr = getZoneArray(fromZone);
  const destArr = getZoneArray(toZone);

  if (!sourceArr[fromIndex]) return;

  if (toZone === "enabled" && fromZone !== "enabled") {
    const limite = Math.max(0, Number(state.maxSkills) || 0);
    if (state.enabledSkills.length >= limite) {
      showSkillLimitModal();
      return;
    }
  }

  if (fromZone === toZone) {
    if (targetIndex === null || targetIndex === fromIndex) return;
    const [item] = sourceArr.splice(fromIndex, 1);
    const insertAt = targetIndex > fromIndex ? targetIndex - 1 : targetIndex;
    sourceArr.splice(insertAt, 0, item);
  } else {
    const [item] = sourceArr.splice(fromIndex, 1);
    if (typeof targetIndex === "number" && targetIndex >= 0 && targetIndex <= destArr.length) {
      destArr.splice(targetIndex, 0, item);
    } else {
      destArr.push(item);
    }
  }

  saveState();
  renderSkills();
}

function clearZoneHighlights() {
  document.querySelectorAll(".drop-zone-card.drag-over").forEach((el) => {
    el.classList.remove("drag-over");
  });
}

function clearBrowserTextSelection() {
  const sel = window.getSelection ? window.getSelection() : null;
  if (sel) {
    if (sel.removeAllRanges) sel.removeAllRanges();
    else if (sel.empty) sel.empty();
  }
}

function cleanupPointerDrag() {
  document.body.classList.remove("is-dragging-skill");
  clearBrowserTextSelection();
  if (!pointerDrag) return;
  if (pointerDrag.ghost && pointerDrag.ghost.parentNode) {
    pointerDrag.ghost.parentNode.removeChild(pointerDrag.ghost);
  }
  if (pointerDrag.sourceEl) {
    pointerDrag.sourceEl.classList.remove("dragging-source");
  }
  clearZoneHighlights();
  pointerDrag = null;
}

function setupGlobalPointerDrag() {
  document.addEventListener("selectstart", (e) => {
    if (pointerDrag || (e.target instanceof Element && e.target.closest(".skill-card"))) {
      e.preventDefault();
    }
  });

  document.addEventListener("pointermove", (e) => {
    if (!pointerDrag) return;

    e.preventDefault();
    clearBrowserTextSelection();

    const dx = e.clientX - pointerDrag.startX;
    const dy = e.clientY - pointerDrag.startY;
    if (!pointerDrag.active && Math.hypot(dx, dy) > 5) {
      document.body.classList.add("is-dragging-skill");
      pointerDrag.active = true;
      pointerDrag.sourceEl.classList.add("dragging-source");

      const ghost = pointerDrag.sourceEl.cloneNode(true);
      ghost.classList.add("floating-drag");
      ghost.style.width = `${pointerDrag.rect.width}px`;
      ghost.style.height = `${pointerDrag.rect.height}px`;
      document.body.appendChild(ghost);
      pointerDrag.ghost = ghost;
    }

    if (!pointerDrag.active || !pointerDrag.ghost) return;

    pointerDrag.ghost.style.left = `${e.clientX - pointerDrag.offsetX}px`;
    pointerDrag.ghost.style.top = `${e.clientY - pointerDrag.offsetY}px`;

    pointerDrag.ghost.style.display = "none";
    const underEl = document.elementFromPoint(e.clientX, e.clientY);
    pointerDrag.ghost.style.display = "";

    const zoneCard = underEl ? underEl.closest(".drop-zone-card") : null;
    clearZoneHighlights();
    if (zoneCard) {
      zoneCard.classList.add("drag-over");
    }
  });

  const finishDrag = (e) => {
    if (!pointerDrag) return;

    if (pointerDrag.active) {
      clearBrowserTextSelection();
      if (pointerDrag.ghost) pointerDrag.ghost.style.display = "none";
      const underEl = document.elementFromPoint(e.clientX, e.clientY);
      if (pointerDrag.ghost) pointerDrag.ghost.style.display = "";

      const targetCard = underEl ? underEl.closest(".skill-card") : null;
      const targetZoneCard = underEl ? underEl.closest(".drop-zone-card") : null;

      const fromZone = pointerDrag.fromZone;
      const fromIndex = pointerDrag.index;

      cleanupPointerDrag();

      if (targetCard && targetCard.dataset.zone) {
        const toZone = targetCard.dataset.zone;
        const targetIdx = Number(targetCard.dataset.index);
        moveSkill(fromZone, fromIndex, toZone, targetIdx);
      } else if (targetZoneCard && targetZoneCard.dataset.zone) {
        const toZone = targetZoneCard.dataset.zone;
        moveSkill(fromZone, fromIndex, toZone);
      }
      return;
    }

    cleanupPointerDrag();
  };

  document.addEventListener("pointerup", finishDrag);
  document.addEventListener("pointercancel", cleanupPointerDrag);
  window.addEventListener("blur", cleanupPointerDrag);
}

function openRemoveConfirm(zone, idx, permanentDelete = false) {
  const arr = getZoneArray(zone);
  const sk = arr[idx];
  if (!sk) return;

  pendingRemove = { zone, idx, permanentDelete };
  const textEl = document.getElementById("confirm-modal-text");
  if (permanentDelete) {
    textEl.textContent = `Tem certeza de que deseja excluir permanentemente a skill "${sk.name}"?`;
  } else {
    textEl.textContent = `Tem certeza de que deseja remover "${sk.name}" de Skills Habilitadas e devolvê-la para a Árvore de Skills?`;
  }
  document.getElementById("btn-confirm-remove").textContent = permanentDelete ? "Excluir definitivamente" : "Sim, Remover";
  document.getElementById("confirm-modal").hidden = false;
}

function openEditSkillModal(zone, idx) {
  const arr = getZoneArray(zone);
  const sk = arr[idx];
  if (!sk) return;

  pendingEdit = { zone, idx, isNew: false };
  document.getElementById("edit-skill-modal-title").textContent = "Editar Habilidade";
  document.getElementById("btn-save-skill").textContent = "Salvar Alterações";
  document.getElementById("edit-skill-name").value = sk.name || "";
  const typeSelect = document.getElementById("edit-skill-type");
  const currentType = sk.type || "";
  if (currentType && !Array.from(typeSelect.options).some(option => option.value === currentType)) {
    const legacyOption = document.createElement("option");
    legacyOption.value = currentType;
    legacyOption.textContent = currentType + " (atual)";
    typeSelect.appendChild(legacyOption);
  }
  typeSelect.value = currentType;
  document.getElementById("edit-skill-category").value = sk.category || "";
  document.getElementById("edit-skill-cost").value = sk.cost || "";
  document.getElementById("edit-skill-desc").value = sk.desc || "";
  document.getElementById("edit-skill-modal").hidden = false;
  document.getElementById("edit-skill-name").focus();
}

function openNewSkillModal() {
  pendingEdit = { zone: "enabled", idx: null, isNew: true };
  document.getElementById("edit-skill-modal-title").textContent = "Nova Habilidade";
  document.getElementById("btn-save-skill").textContent = "Criar Habilidade";
  document.getElementById("edit-skill-name").value = "";
  document.getElementById("edit-skill-type").value = "Ativa";
  document.getElementById("edit-skill-category").value = "";
  document.getElementById("edit-skill-cost").value = "";
  document.getElementById("edit-skill-desc").value = "";
  document.getElementById("edit-skill-modal").hidden = false;
  document.getElementById("edit-skill-name").focus();
}

function openItemRemoveConfirm(itemIdx) {
  const item = state.inventory[itemIdx];
  if (!item) return;

  pendingRemove = null;
  pendingItemRemove = { itemIdx };
  const itemName = item.name && item.name.trim() ? item.name.trim() : "este item";
  document.getElementById("confirm-modal-text").textContent =
    `Tem certeza de que deseja excluir permanentemente o item "${itemName}"?`;
  document.getElementById("confirm-modal").hidden = false;
}

function setupModals() {
  const confirmModal = document.getElementById("confirm-modal");
  document.getElementById("btn-cancel-remove").addEventListener("click", () => {
    pendingRemove = null;
    pendingItemRemove = null;
    confirmModal.hidden = true;
  });

  document.getElementById("btn-confirm-remove").addEventListener("click", () => {
    if (pendingItemRemove) {
      const { itemIdx } = pendingItemRemove;
      if (state.inventory[itemIdx]) {
        state.inventory.splice(itemIdx, 1);
        saveState();
        renderInventory();
      }
      pendingItemRemove = null;
    } else if (pendingRemove) {
      const { zone, idx, permanentDelete } = pendingRemove;
      if (permanentDelete) {
        const arr = getZoneArray(zone);
        arr.splice(idx, 1);
        saveState();
        renderSkills();
      } else {
        moveSkill(zone, idx, "learnable");
      }
      pendingRemove = null;
    }
    document.getElementById("btn-confirm-remove").textContent = "Sim, Remover";
    confirmModal.hidden = true;
  });

  const skillLimitModal = document.getElementById("skill-limit-modal");
  document.getElementById("btn-close-skill-limit").addEventListener("click", () => {
    skillLimitModal.hidden = true;
  });
  skillLimitModal.addEventListener("click", (event) => {
    if (event.target === skillLimitModal) skillLimitModal.hidden = true;
  });

  const editModal = document.getElementById("edit-skill-modal");
  document.getElementById("btn-cancel-edit-skill").addEventListener("click", () => {
    pendingEdit = null;
    editModal.hidden = true;
  });

  document.getElementById("edit-skill-form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!pendingEdit) return;
    const name = document.getElementById("edit-skill-name").value.trim();
    if (!name) {
      document.getElementById("edit-skill-name").focus();
      return;
    }
    const skillData = {
      name,
      type: document.getElementById("edit-skill-type").value.trim(),
      category: document.getElementById("edit-skill-category").value,
      cost: document.getElementById("edit-skill-cost").value.trim(),
      desc: document.getElementById("edit-skill-desc").value
    };
    if (pendingEdit.isNew) {
      const limite = Math.max(0, Number(state.maxSkills) || 0);
      if (state.enabledSkills.length >= limite) {
        showSkillLimitModal();
        return;
      }
      state.enabledSkills.push(skillData);
    } else {
      const arr = getZoneArray(pendingEdit.zone);
      const sk = arr[pendingEdit.idx];
      if (sk) Object.assign(sk, skillData);
    }
    saveState();
    renderSkills();
    pendingEdit = null;
    editModal.hidden = true;
  });
}

function buildActionButtonsForZone(zone, idx) {
  const wrap = document.createElement("div");
  wrap.className = "skill-actions";

  if (zone === "enabled") {
    const btnMem = document.createElement("button");
    btnMem.type = "button";
    btnMem.className = "btn-mini mem";
    btnMem.textContent = "Enviar p/ Memória";
    btnMem.addEventListener("click", () => moveSkill("enabled", idx, "memory"));

    const btnRem = document.createElement("button");
    btnRem.type = "button";
    btnRem.className = "btn-mini dmg";
    btnRem.textContent = "Remover";
    btnRem.addEventListener("click", () => openRemoveConfirm("enabled", idx, false));

    const btnDelete = document.createElement("button");
    btnDelete.type = "button";
    btnDelete.className = "btn-mini skill-delete";
    btnDelete.innerHTML = '<svg class="skill-trash-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v7m6-7v7" /></svg>';
    btnDelete.setAttribute("aria-label", "Excluir habilidade permanentemente");
    btnDelete.title = "Excluir permanentemente";
    btnDelete.addEventListener("click", () => openRemoveConfirm("enabled", idx, true));
    wrap.append(btnMem, btnRem, btnDelete);
  } else if (zone === "memory") {
    const btnHab = document.createElement("button");
    btnHab.type = "button";
    btnHab.className = "btn-mini heal";
    btnHab.textContent = "Habilitar Skill";
    btnHab.addEventListener("click", () => moveSkill("memory", idx, "enabled"));

    const btnRem = document.createElement("button");
    btnRem.type = "button";
    btnRem.className = "btn-mini dmg";
    btnRem.textContent = "Devolver p/ Árvore";
    btnRem.addEventListener("click", () => moveSkill("memory", idx, "learnable"));

    const btnDelete = document.createElement("button");
    btnDelete.type = "button";
    btnDelete.className = "btn-mini skill-delete";
    btnDelete.innerHTML = '<svg class="skill-trash-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v7m6-7v7" /></svg>';
    btnDelete.setAttribute("aria-label", "Excluir habilidade permanentemente");
    btnDelete.title = "Excluir permanentemente";    btnDelete.addEventListener("click", () => openRemoveConfirm("memory", idx, true));
    wrap.append(btnHab, btnRem, btnDelete);
  } else {
    const btnHab = document.createElement("button");
    btnHab.type = "button";
    btnHab.className = "btn-mini heal";
    btnHab.textContent = "Habilitar Skill";
    btnHab.addEventListener("click", () => moveSkill("learnable", idx, "enabled"));

    const btnMem = document.createElement("button");
    btnMem.type = "button";
    btnMem.className = "btn-mini mem";
    btnMem.textContent = "Guardar na Memória";
    btnMem.addEventListener("click", () => moveSkill("learnable", idx, "memory"));

    const btnDelete = document.createElement("button");
    btnDelete.type = "button";
    btnDelete.className = "btn-mini skill-delete";
    btnDelete.innerHTML = '<svg class="skill-trash-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v7m6-7v7" /></svg>';
    btnDelete.setAttribute("aria-label", "Excluir habilidade permanentemente");
    btnDelete.title = "Excluir permanentemente";    btnDelete.addEventListener("click", () => openRemoveConfirm("learnable", idx, true));
    wrap.append(btnHab, btnMem, btnDelete);
  }

  return wrap;
}

function createPencilButton(zone, idx) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-edit-pencil";
  btn.title = "Editar habilidade";
  btn.setAttribute("aria-label", "Editar habilidade");
  btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>`;
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openEditSkillModal(zone, idx);
  });
  return btn;
}

function createSkillCard(sk, zone, idx) {
  const card = document.createElement("div");
  card.className = `skill-card ${zone}`;
  card.dataset.zone = zone;
  card.dataset.index = idx;

  const tagHtml = sk.type ? `<span class="skill-tag">${formatColorText(sk.type)}</span>` : "";
  const costHtml = sk.cost ? `<div class="skill-cost">${formatColorText(sk.cost)}</div>` : "";
  const categoryHtml = sk.category ? `<span class="skill-category-chip">${escapeHtml(sk.category)}</span>` : "";

  card.innerHTML = `
    <div>
      <div class="skill-top">
        <span class="skill-title"><span class="drag-grip" title="Segure e arraste para mover" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="skill-name">${formatColorText(sk.name)}</span></span>
        <div class="skill-type-group">${tagHtml}</div>
      </div>
      ${costHtml}
      ${categoryHtml}
      <p class="skill-desc">${formatColorText(sk.desc)}</p>
    </div>
  `;

  const typeGroup = card.querySelector(".skill-type-group");
  if (typeGroup) {
    typeGroup.appendChild(createPencilButton(zone, idx));
  }

  card.appendChild(buildActionButtonsForZone(zone, idx));

  card.addEventListener("dragstart", (e) => e.preventDefault());

  card.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;

    // Em telas touch, iniciar o arraste somente pela alça dos quatro pontos.
    // No restante do card, o gesto fica livre para rolar a página.
    if (e.pointerType !== "mouse" && !e.target.closest(".drag-grip")) return;

    e.preventDefault();
    clearBrowserTextSelection();

    const rect = card.getBoundingClientRect();
    pointerDrag = {
      fromZone: zone,
      index: idx,
      sourceEl: card,
      rect,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      active: false,
      ghost: null
    };
  });

  return card;
}

function getSkillFilter(zone) {
  const search = (document.getElementById(`skill-search-${zone}`)?.value || "").trim().toLocaleLowerCase("pt-BR");
  const type = document.getElementById(`skill-type-filter-${zone}`)?.value || "all";
  const category = document.getElementById(`skill-category-filter-${zone}`)?.value || "all";
  return { search, type, category };
}

function skillMatchesFilter(skill, filter) {
  const searchable = [skill.name, skill.type, skill.cost, skill.desc]
    .filter(Boolean).join(" ").toLocaleLowerCase("pt-BR");
  if (filter.search && !searchable.includes(filter.search)) return false;
  const normalizedType = String(skill.type || "").toLocaleLowerCase("pt-BR");
  if (filter.type === "active") return normalizedType.includes("ativa") && !normalizedType.includes("passiva");
  if (filter.type === "passive") return normalizedType.includes("passiva");
  if (filter.type === "other" && (normalizedType.includes("ativa") || normalizedType.includes("passiva"))) return false;
  if (filter.category === "uncategorized" && skill.category) return false;
  if (filter.category !== "all" && filter.category !== "uncategorized" && (skill.category || "") !== filter.category) return false;
  return true;
}

function renderSkillZone(zone, skills, container, emptyMessage) {
  const filter = getSkillFilter(zone);
  const filtered = skills.map((skill, index) => ({ skill, index }))
    .filter(({ skill }) => skillMatchesFilter(skill, filter));
  container.innerHTML = "";
  if (!filtered.length) {
    const hasFilters = filter.search || filter.type !== "all" || filter.category !== "all";
    const msg = hasFilters ? "Nenhuma habilidade corresponde à busca ou aos filtros." : emptyMessage;
    container.innerHTML = `<div class="empty-zone-msg">${msg}</div>`;
  } else {
    filtered.forEach(({ skill, index }) => container.appendChild(createSkillCard(skill, zone, index)));
  }
  const resultCount = document.getElementById(`skill-results-${zone}`);
  if (resultCount) resultCount.textContent = filter.search || filter.type !== "all" || filter.category !== "all"
    ? `${filtered.length} de ${skills.length} habilidades` : `${skills.length} habilidades`;
}

function renderSkills() {
  if (!Array.isArray(state.memorySkills)) state.memorySkills = [];
  if (!Array.isArray(state.enabledSkills)) state.enabledSkills = [];
  if (!Array.isArray(state.learnableSkills)) state.learnableSkills = [];

  document.getElementById("enabled-count").textContent = state.enabledSkills.length;
  document.getElementById("max-skills-value").textContent = Math.max(0, Number(state.maxSkills) || 0);
  document.getElementById("memory-count").textContent = state.memorySkills.length;
  document.getElementById("learnable-count").textContent = state.learnableSkills.length;

  renderSkillZone("enabled", state.enabledSkills,
    document.getElementById("enabled-skills-list"),
    'Nenhuma skill habilitada no momento. Use "Nova Habilidade" ou habilite uma habilidade de outra área.');
  renderSkillZone("memory", state.memorySkills,
    document.getElementById("memory-skills-list"),
    "Biblioteca de Memória vazia. Guarde aqui habilidades aprendidas para usar depois.");
  renderSkillZone("learnable", state.learnableSkills,
    document.getElementById("learnable-skills-list"),
    "Todas as skills aprendíveis foram movidas.");
}

function getPersonalSlotsUsed() {
  return (state.inventory || []).reduce((acc, item) => {
    if (item.status === "Equipado" || item.status === "Guardado no Navio") return acc;
    return acc + Math.max(0, Number(item.slots) || 0);
  }, 0);
}

function canFitPersonalSlots(slots, excludeIndex = -1) {
  const itemExcluido = excludeIndex >= 0 ? state.inventory[excludeIndex] : null;
  const ocupadosSemItem = getPersonalSlotsUsed() -
    (itemExcluido && itemExcluido.status !== "Equipado" && itemExcluido.status !== "Guardado no Navio"
      ? Math.max(0, Number(itemExcluido.slots) || 0) : 0);
  const limite = Math.max(0, Number(state.slotsMax) || 0);
  return ocupadosSemItem + Math.max(0, Number(slots) || 0) <= limite;
}

function alertPersonalCapacity() {
  const ocupados = getPersonalSlotsUsed();
  const limite = Math.max(0, Number(state.slotsMax) || 0);
  const disponiveis = Math.max(0, limite - ocupados);
  alert(`Inventário pessoal cheio. Você ocupa ${ocupados}/${limite} slots e ainda tem ${disponiveis} disponíveis.`);
}

function updateSlotCount() {
  const totalSlots = getPersonalSlotsUsed();
  document.getElementById("slots-used").textContent = totalSlots;

  const shipItems = state.inventory.filter((item) => item.status === "Guardado no Navio");
  const shipSlots = shipItems.reduce((acc, item) => acc + (Number(item.slots) || 0), 0);
  const shipCountEl = document.getElementById("ship-items-count");
  const shipSlotsEl = document.getElementById("ship-slots-used");
  if (shipCountEl) shipCountEl.textContent = shipItems.length;
  if (shipSlotsEl) shipSlotsEl.textContent = shipSlots;
}

function buildInventoryRow(item, idx, rerenderOnStatusChange = false, zoneName = "personal") {
  const tr = document.createElement("tr");
  tr.className = "inv-row-draggable";
  tr.dataset.itemIdx = idx;
  tr.dataset.itemZone = zoneName;
  tr.innerHTML = `
    <td><span class="item-drag-grip" title="Arraste para mover entre Inventário e Navio">⋮⋮</span><input type="text" value="${escapeHtml(item.name)}" data-k="name" style="width:calc(100% - 24px);display:inline-block;"></td>
    <td>
      <select data-k="category">
        <option value="Equipamento" ${item.category === "Equipamento" ? "selected" : ""}>Equipamento</option>
        <option value="Consumível" ${item.category === "Consumível" ? "selected" : ""}>Consumível</option>
        <option value="Arma" ${item.category === "Arma" ? "selected" : ""}>Arma</option>
        <option value="Item Chave" ${item.category === "Item Chave" ? "selected" : ""}>Item Chave</option>
        <option value="Outro" ${item.category === "Outro" ? "selected" : ""}>Outro</option>
      </select>
    </td>
    <td>
      <select data-k="status">
        <option value="Equipado" ${item.status === "Equipado" ? "selected" : ""}>Equipado</option>
        <option value="No Inventário" ${item.status === "No Inventário" ? "selected" : ""}>No Inventário</option>
        <option value="Guardado no Navio" ${item.status === "Guardado no Navio" ? "selected" : ""}>Guardado no Navio</option>
      </select>
    </td>
    <td><input type="number" value="${item.slots}" min="0" step="0.5" data-k="slots" style="width:65px"></td>
    <td><input type="text" value="${escapeHtml(item.uses)}" data-k="uses" style="width:70px"></td>
    <td><input type="text" value="${escapeHtml(item.value)}" data-k="value" style="width:75px"></td>
    <td><input type="text" value="${escapeHtml(item.desc)}" data-k="desc"></td>
    <td><button type="button" class="btn-mini dmg">Excluir</button></td>
  `;

  tr.querySelectorAll("input, select").forEach((inp) => {
    const k = inp.dataset.k;
    const evtName = inp.tagName === "SELECT" || k === "slots" ? "change" : "input";
    inp.addEventListener(evtName, () => {
      const itemAtual = state.inventory[idx];
      if (!itemAtual) return;
      const valorAnterior = itemAtual[k];
      const novoValor = k === "slots" ? Math.max(0, Number(inp.value) || 0) : inp.value;

      if (k === "status" && novoValor === "No Inventário" &&
          itemAtual.status !== "No Inventário" &&
          !canFitPersonalSlots(itemAtual.slots, idx)) {
        inp.value = itemAtual.status;
        alertPersonalCapacity();
        return;
      }

      if (k === "slots" && itemAtual.status !== "Equipado" &&
          itemAtual.status !== "Guardado no Navio" &&
          !canFitPersonalSlots(novoValor, idx)) {
        inp.value = valorAnterior;
        alertPersonalCapacity();
        return;
      }

      itemAtual[k] = novoValor;
      updateSlotCount();
      saveState();
      if (rerenderOnStatusChange && k === "status") {
        renderInventory();
      }
    });
  });

  tr.querySelector("button").addEventListener("click", () => {
    openItemRemoveConfirm(idx);
  });

  return tr;
}

function renderInventory() {
  const tbody = document.getElementById("inventory-tbody");
  const shipTbody = document.getElementById("ship-inventory-tbody");
  tbody.innerHTML = "";
  if (shipTbody) shipTbody.innerHTML = "";

  let shipCount = 0;
  state.inventory.forEach((item, idx) => {
    if (item.status === "Guardado no Navio") {
      if (shipTbody) {
        shipCount += 1;
        shipTbody.appendChild(buildInventoryRow(item, idx, true, "ship"));
      }
      return;
    }

    tbody.appendChild(buildInventoryRow(item, idx, true, "personal"));
  });

  attachItemRowDragHandlers();

  if (shipTbody && shipCount === 0) {
    shipTbody.innerHTML = `<tr class="empty-ship-row"><td colspan="8">Nenhum item guardado no navio no momento. Mude o status de um item para "Guardado no Navio" para listá-lo aqui.</td></tr>`;
  }

  updateSlotCount();
}

function setupTabs() {
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });
}

function setupActions() {
  document.getElementById("btn-lock").addEventListener("click", lockSheet);

  document.getElementById("btn-add-item").addEventListener("click", () => {
    if (!canFitPersonalSlots(1)) {
      alertPersonalCapacity();
      return;
    }
    state.inventory.push({
      name: "Novo Item",
      category: "Equipamento",
      status: "No Inventário",
      slots: 1,
      uses: "-",
      value: "0",
      desc: ""
    });
    saveState();
    renderInventory();
  });

  document.getElementById("btn-add-skill").addEventListener("click", openNewSkillModal);

  const adjustSkillLimit = (amount) => {
    state.maxSkills = Math.max(0, Number(state.maxSkills) || 0) + amount;
    document.getElementById("max-skills-value").textContent = state.maxSkills;
    saveState();
  };
  document.getElementById("btn-decrease-skill-limit").addEventListener("click", () => adjustSkillLimit(-1));
  document.getElementById("btn-increase-skill-limit").addEventListener("click", () => adjustSkillLimit(1));

  ["enabled", "memory", "learnable"].forEach((zone) => {
    const toggle = document.getElementById(`skill-search-toggle-${zone}`);
    const panel = document.getElementById(`skill-tools-${zone}`);
    if (toggle && panel) toggle.addEventListener("click", () => {
      const opening = panel.hidden;
      panel.hidden = !opening;
      toggle.setAttribute("aria-expanded", String(opening));
      if (opening) document.getElementById(`skill-search-${zone}`)?.focus();
    });
    const search = document.getElementById(`skill-search-${zone}`);
    const typeFilter = document.getElementById(`skill-type-filter-${zone}`);
    const categoryFilter = document.getElementById(`skill-category-filter-${zone}`);
    if (search) search.addEventListener("input", renderSkills);
    if (typeFilter) typeFilter.addEventListener("change", renderSkills);
    if (categoryFilter) categoryFilter.addEventListener("change", renderSkills);
  });

  document.getElementById("btn-export").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ficha-alpha-mar-indomavel.json";
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("import-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        state = {
          ...structuredClone(DEFAULT_DATA),
          ...imported,
          moonPhase: imported.moonPhase || DEFAULT_DATA.moonPhase,
          memorySkills: Array.isArray(imported.memorySkills) ? imported.memorySkills : []
        };
        saveState();
        init();
        alert("Ficha importada com sucesso!");
      } catch {
        alert("Arquivo JSON inválido.");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    if (confirm("Deseja restaurar todos os valores originais da ficha do Alpha?")) {
      localStorage.removeItem(STORAGE_KEY);
      state = structuredClone(DEFAULT_DATA);
      init();
    }
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatColorText(rawText) {
  if (!rawText) return "";
  let safe = escapeHtml(rawText);
  safe = safe.replace(
    /\[cor=([a-zA-Z0-9#(),.%\s-]+)\]([\s\S]*?)\[\/cor\]/gi,
    (_, colorVal, inner) => {
      const cleanColor = colorVal.trim();
      return `<span style="color:${cleanColor};font-weight:600;">${inner}</span>`;
    }
  );
  return safe;
}

function applyColorToTextarea(textarea, colorHex) {
  if (!textarea) return;
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? 0;
  const val = textarea.value;
  const selected = val.slice(start, end);

  if (!colorHex) {
    if (selected) {
      const cleaned = selected
        .replace(/\[cor=[^\]]+\]/gi, "")
        .replace(/\[\/cor\]/gi, "");
      textarea.value = val.slice(0, start) + cleaned + val.slice(end);
    } else {
      textarea.value = val
        .replace(/\[cor=[^\]]+\]/gi, "")
        .replace(/\[\/cor\]/gi, "");
    }
  } else {
    const targetText = selected || "palavra";
    const wrapped = `[cor=${colorHex}]${targetText}[/cor]`;
    textarea.value = val.slice(0, start) + wrapped + val.slice(end);
  }

  textarea.dispatchEvent(new Event("input", { bubbles: true }));
  textarea.focus();
}

function setupColorPalettes() {
  document.querySelectorAll(".color-palette-mini[data-target-textarea]").forEach((palette) => {
    const targetId = palette.dataset.targetTextarea;
    const textarea = document.getElementById(targetId);
    palette.querySelectorAll(".color-swatch").forEach((btn) => {
      btn.addEventListener("click", () => applyColorToTextarea(textarea, btn.dataset.color || ""));
    });
  });

  const skillPalette = document.getElementById("skill-desc-palette");
  const skillDescInput = document.getElementById("edit-skill-desc");
  if (skillPalette && skillDescInput) {
    skillPalette.querySelectorAll(".color-swatch").forEach((btn) => {
      btn.addEventListener("click", () => applyColorToTextarea(skillDescInput, btn.dataset.color || ""));
    });
  }

  const notesInput = document.getElementById("char-notes");
  const notesPreview = document.getElementById("char-notes-preview");
  const updateNotesPreview = () => {
    if (!notesInput || !notesPreview) return;
    if (!notesInput.value.trim()) {
      notesPreview.innerHTML = `<span style="color:#9ca3af;">Prévia das anotações (exibe cores aplicadas)...</span>`;
    } else {
      notesPreview.innerHTML = formatColorText(notesInput.value);
    }
  };
  if (notesInput && notesPreview) {
    notesInput.addEventListener("input", updateNotesPreview);
    updateNotesPreview();
  }
}

function init() {
  setupPortraitLightbox();
  renderSimpleFields();
  renderAttributes();
  renderStaticFeatures();
  renderMoonPhase();
  renderSkills();
  renderInventory();
  const notesEl = document.getElementById("char-notes");
  if (notesEl) notesEl.dispatchEvent(new Event("input"));
}

setupLockScreen();

function clearBrowserTextSelection() {
  const sel = window.getSelection ? window.getSelection() : null;
  if (sel) {
    if (sel.removeAllRanges) sel.removeAllRanges();
    else if (sel.empty) sel.empty();
  }
}

function setupPortraitLightbox() {
  const trigger = document.getElementById("portrait-zoom-trigger");
  const portraitImg = document.getElementById("char-portrait");
  const lightbox = document.getElementById("portrait-lightbox");
  const lightboxImg = document.getElementById("portrait-lightbox-img");
  const closeBtn = document.getElementById("btn-close-lightbox");

  if (!trigger || !portraitImg || !lightbox || !lightboxImg) return;

  const openLightbox = () => {
    const src = portraitImg.currentSrc || portraitImg.getAttribute("src");
    if (!src) return;
    lightboxImg.src = src;
    lightboxImg.alt = portraitImg.alt || "Arte ampliada de Alpha";
    lightbox.hidden = false;
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    lightboxImg.src = "";
  };

  trigger.addEventListener("click", openLightbox);
  trigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLightbox();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeLightbox();
    });
  }

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
}

let pointerItemDrag = null;

function clearItemZoneHighlights() {
  document.querySelectorAll(".item-drop-zone.drag-over").forEach((el) => {
    el.classList.remove("drag-over");
  });
}

function cleanupItemPointerDrag() {
  document.body.classList.remove("is-dragging-item");
  clearBrowserTextSelection();
  if (!pointerItemDrag) return;
  if (pointerItemDrag.ghost && pointerItemDrag.ghost.parentNode) {
    pointerItemDrag.ghost.parentNode.removeChild(pointerItemDrag.ghost);
  }
  if (pointerItemDrag.sourceRow) {
    pointerItemDrag.sourceRow.classList.remove("dragging-source");
  }
  clearItemZoneHighlights();
  pointerItemDrag = null;
}

function moveInventoryItemToZone(itemIdx, targetZone) {
  const item = state.inventory[itemIdx];
  if (!item) return;

  if (targetZone === "ship") {
    if (item.status !== "Guardado no Navio") {
      item.status = "Guardado no Navio";
      saveState();
      renderInventory();
    }
  } else if (targetZone === "personal") {
    if (item.status === "Guardado no Navio") {
      if (!canFitPersonalSlots(item.slots, itemIdx)) {
        alertPersonalCapacity();
        return;
      }
      item.status = "No Inventário";
      saveState();
      renderInventory();
    }
  }
}

function attachItemRowDragHandlers() {
  document.querySelectorAll(".inv-row-draggable").forEach((tr) => {
    tr.addEventListener("dragstart", (e) => e.preventDefault());

    tr.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, input, select")) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;

      e.preventDefault();
      clearBrowserTextSelection();

      const itemIdx = Number(tr.dataset.itemIdx);
      const fromZone = tr.dataset.itemZone;
      const item = state.inventory[itemIdx];
      if (!item) return;

      pointerItemDrag = {
        itemIdx,
        fromZone,
        itemName: item.name && item.name.trim() ? item.name.trim() : "Item sem nome",
        sourceRow: tr,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        ghost: null
      };
    });
  });
}

function setupGlobalItemPointerDrag() {
  document.addEventListener("selectstart", (e) => {
    if (pointerItemDrag || (e.target instanceof Element && e.target.closest(".inv-row-draggable"))) {
      e.preventDefault();
    }
  });

  document.addEventListener("pointermove", (e) => {
    if (!pointerItemDrag) return;

    e.preventDefault();
    clearBrowserTextSelection();

    const dx = e.clientX - pointerItemDrag.startX;
    const dy = e.clientY - pointerItemDrag.startY;
    if (!pointerItemDrag.active && Math.hypot(dx, dy) > 5) {
      document.body.classList.add("is-dragging-item");
      pointerItemDrag.active = true;
      pointerItemDrag.sourceRow.classList.add("dragging-source");

      const ghost = document.createElement("div");
      ghost.className = "floating-item-ghost";
      ghost.innerHTML = `<span class="item-drag-grip">⋮⋮</span><span>${escapeHtml(pointerItemDrag.itemName)}</span>`;
      document.body.appendChild(ghost);
      pointerItemDrag.ghost = ghost;
    }

    if (!pointerItemDrag.active || !pointerItemDrag.ghost) return;

    pointerItemDrag.ghost.style.left = `${e.clientX + 12}px`;
    pointerItemDrag.ghost.style.top = `${e.clientY + 12}px`;

    pointerItemDrag.ghost.style.display = "none";
    const underEl = document.elementFromPoint(e.clientX, e.clientY);
    pointerItemDrag.ghost.style.display = "";

    const zoneEl = underEl ? underEl.closest(".item-drop-zone") : null;
    clearItemZoneHighlights();
    if (zoneEl) {
      zoneEl.classList.add("drag-over");
    }
  });

  const finishItemDrag = (e) => {
    if (!pointerItemDrag) return;

    if (pointerItemDrag.active) {
      clearBrowserTextSelection();
      if (pointerItemDrag.ghost) pointerItemDrag.ghost.style.display = "none";
      const underEl = document.elementFromPoint(e.clientX, e.clientY);
      if (pointerItemDrag.ghost) pointerItemDrag.ghost.style.display = "";

      const targetZoneEl = underEl ? underEl.closest(".item-drop-zone") : null;
      const itemIdx = pointerItemDrag.itemIdx;
      const fromZone = pointerItemDrag.fromZone;

      cleanupItemPointerDrag();

      if (targetZoneEl && targetZoneEl.dataset.itemZone) {
        const toZone = targetZoneEl.dataset.itemZone;
        if (toZone !== fromZone) {
          moveInventoryItemToZone(itemIdx, toZone);
        }
      }
      return;
    }

    cleanupItemPointerDrag();
  };

  document.addEventListener("pointerup", finishItemDrag);
  document.addEventListener("pointercancel", cleanupItemPointerDrag);
  window.addEventListener("blur", cleanupItemPointerDrag);
}
