// ============================================================
// Константи та формули гри
// ============================================================

// Початковий стан гри
export const INITIAL_STATE = {
  credits: 0,
  totalCredits: 0,
  clickValue: 1,
  clickMultiplier: 1,
  passiveIncome: 0,
  prestigeCount: 0,
  duiktcoins: 0,
  activeSkin: "default",
  unlockedSkins: ["default"],
  upgradeLevels: {},
  achievements: [],
  lastOnline: Date.now(),
};

// Апгрейди (5+ типів)
export const UPGRADES = [
  { id: "click_power", name: "Сила кліку", desc: "+1 до кліку", baseCost: 10, costMult: 1.5, effect: "clickValue", effectValue: 1, icon: "👆" },
  { id: "auto_clicker", name: "Автоклікер", desc: "+1 кредит/сек", baseCost: 50, costMult: 1.7, effect: "passiveIncome", effectValue: 1, icon: "🤖" },
  { id: "double_click", name: "Подвійний клік", desc: "×1.2 множник кліку", baseCost: 200, costMult: 2.0, effect: "clickMultiplier", effectValue: 0.2, icon: "✌️" },
  { id: "passive_farm", name: "Ферма кредитів", desc: "+5 кредитів/сек", baseCost: 500, costMult: 1.8, effect: "passiveIncome", effectValue: 5, icon: "🏭" },
  { id: "mega_click", name: "Мега-клік", desc: "+10 до кліку", baseCost: 1000, costMult: 2.2, effect: "clickValue", effectValue: 10, icon: "💥" },
  { id: "quantum_gen", name: "Квантовий генератор", desc: "+25 кредитів/сек", baseCost: 5000, costMult: 2.5, effect: "passiveIncome", effectValue: 25, icon: "⚛️" },
];

// Скіни
export const SKINS = [
  { id: "default", name: "Класичний", color: "#6c63ff", bg: "#0f1117", cost: 0 },
  { id: "neon", name: "Неон", color: "#00ff88", bg: "#0a0f0d", cost: 500 },
  { id: "fire", name: "Вогонь", color: "#ff6b35", bg: "#1a0e08", cost: 1000 },
  { id: "ice", name: "Крига", color: "#00d4ff", bg: "#081218", cost: 1500 },
  { id: "gold", name: "Золото", color: "#ffd700", bg: "#1a1500", cost: 3000 },
  { id: "matrix", name: "Матриця", color: "#00ff41", bg: "#000a00", cost: 5000 },
];

// Антибонуси
export const ANTI_BONUSES = [
  { id: "virus", name: "🦠 Вірус", desc: "Кліки вимкнені на 5с", duration: 5000, type: "block_clicks" },
  { id: "bug", name: "🐛 Баг", desc: "Пасивний дохід = 0 на 8с", duration: 8000, type: "block_passive" },
  { id: "ddos", name: "💀 DDoS", desc: "Все заблоковано на 4с", duration: 4000, type: "block_all" },
];

// Бонуси від кейсів
export const CASE_REWARDS = [
  { name: "💰 Джекпот", credits: 500, chance: 0.05 },
  { name: "💎 Рідкісний", credits: 200, chance: 0.15 },
  { name: "🎁 Звичайний", credits: 50, chance: 0.4 },
  { name: "🦠 Вірус!", credits: 0, chance: 0.2, antiBonus: "virus" },
  { name: "🐛 Баг!", credits: 0, chance: 0.1, antiBonus: "bug" },
  { name: "💀 DDoS!", credits: 0, chance: 0.1, antiBonus: "ddos" },
];

// Формули
export const calcUpgradeCost = (upgrade, level) =>
  Math.floor(upgrade.baseCost * Math.pow(upgrade.costMult, level));

export const calcPrestigeReward = (totalCredits) =>
  Math.floor(Math.sqrt(totalCredits / 1000));

export const calcDuiktcoinBonus = (duiktcoins) =>
  1 + duiktcoins * 0.1; // +10% за кожний duiktcoin
