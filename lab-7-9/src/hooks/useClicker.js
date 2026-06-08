import { useState, useEffect, useCallback, useRef } from "react";
import { INITIAL_STATE, UPGRADES, calcUpgradeCost, calcPrestigeReward, calcDuiktcoinBonus, CASE_REWARDS, ANTI_BONUSES, SKINS } from "../utils/constants";
import { saveGameState, loadGameState, clearGameState } from "../db/gameDB";

export function useClicker() {
  const [state, setState] = useState(INITIAL_STATE);
  const [loaded, setLoaded] = useState(false);
  const [antiBonus, setAntiBonus] = useState(null);
  const [booster, setBooster] = useState(null);
  const [lastReward, setLastReward] = useState(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Load from DB on mount
  useEffect(() => {
    (async () => {
      const saved = await loadGameState();
      if (saved) {
        setState((prev) => ({ ...prev, ...saved }));
        // Offline income
        if (saved.lastOnline && saved.passiveIncome > 0) {
          const elapsed = Math.min((Date.now() - saved.lastOnline) / 1000, 3600);
          const offline = Math.floor(elapsed * saved.passiveIncome * 0.5);
          if (offline > 0) {
            setState((p) => ({ ...p, credits: p.credits + offline, totalCredits: p.totalCredits + offline }));
            setLastReward({ name: `🌙 Офлайн-дохід: +${offline}`, credits: offline });
          }
        }
      }
      setLoaded(true);
    })();
  }, []);

  // Auto-save every 5s
  useEffect(() => {
    if (!loaded) return;
    const id = setInterval(() => saveGameState({ ...stateRef.current, lastOnline: Date.now() }), 5000);
    return () => clearInterval(id);
  }, [loaded]);

  // Passive income tick
  useEffect(() => {
    if (!loaded) return;
    const id = setInterval(() => {
      setState((p) => {
        if (p.passiveIncome <= 0) return p;
        if (antiBonus?.type === "block_passive" || antiBonus?.type === "block_all") return p;
        const dcBonus = calcDuiktcoinBonus(p.duiktcoins);
        const income = Math.floor(p.passiveIncome * dcBonus * (booster ? 2 : 1));
        return { ...p, credits: p.credits + income, totalCredits: p.totalCredits + income };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [loaded, antiBonus, booster]);

  // Click
  const click = useCallback(() => {
    if (antiBonus?.type === "block_clicks" || antiBonus?.type === "block_all") return;
    setState((p) => {
      const dcBonus = calcDuiktcoinBonus(p.duiktcoins);
      const val = Math.floor(p.clickValue * p.clickMultiplier * dcBonus * (booster ? 2 : 1));
      return { ...p, credits: p.credits + val, totalCredits: p.totalCredits + val };
    });
  }, [antiBonus, booster]);

  // Buy upgrade
  const buyUpgrade = useCallback((upgradeId) => {
    setState((p) => {
      const upg = UPGRADES.find((u) => u.id === upgradeId);
      if (!upg) return p;
      const level = p.upgradeLevels[upgradeId] || 0;
      const cost = calcUpgradeCost(upg, level);
      if (p.credits < cost) return p;
      const newState = {
        ...p,
        credits: p.credits - cost,
        upgradeLevels: { ...p.upgradeLevels, [upgradeId]: level + 1 },
      };
      if (upg.effect === "clickValue") newState.clickValue = p.clickValue + upg.effectValue;
      if (upg.effect === "clickMultiplier") newState.clickMultiplier = p.clickMultiplier + upg.effectValue;
      if (upg.effect === "passiveIncome") newState.passiveIncome = p.passiveIncome + upg.effectValue;
      return newState;
    });
  }, []);

  // Open case
  const openCase = useCallback(() => {
    setState((p) => {
      if (p.credits < 25) return p;
      const roll = Math.random();
      let cumulative = 0;
      let reward = CASE_REWARDS[2]; // default
      for (const r of CASE_REWARDS) {
        cumulative += r.chance;
        if (roll <= cumulative) { reward = r; break; }
      }
      setLastReward(reward);
      if (reward.antiBonus) {
        const ab = ANTI_BONUSES.find((a) => a.id === reward.antiBonus);
        if (ab) {
          setAntiBonus(ab);
          setTimeout(() => setAntiBonus(null), ab.duration);
        }
        return { ...p, credits: p.credits - 25 };
      }
      return { ...p, credits: p.credits - 25 + reward.credits, totalCredits: p.totalCredits + reward.credits };
    });
  }, []);

  // Spin wheel (booster)
  const spinWheel = useCallback(() => {
    setState((p) => {
      if (p.credits < 100) return p;
      return { ...p, credits: p.credits - 100 };
    });
    setBooster({ name: "🚀 x2 Бустер", duration: 15000 });
    setLastReward({ name: "🚀 x2 дохід на 15 секунд!", credits: 0 });
    setTimeout(() => setBooster(null), 15000);
  }, []);

  // Prestige
  const prestige = useCallback(() => {
    setState((p) => {
      const reward = calcPrestigeReward(p.totalCredits);
      if (reward <= 0) return p;
      return {
        ...INITIAL_STATE,
        duiktcoins: p.duiktcoins + reward,
        prestigeCount: p.prestigeCount + 1,
        unlockedSkins: p.unlockedSkins,
        activeSkin: p.activeSkin,
        lastOnline: Date.now(),
      };
    });
  }, []);

  // Skins
  const buySkin = useCallback((skinId) => {
    setState((p) => {
      const skin = SKINS.find((s) => s.id === skinId);
      if (!skin || p.unlockedSkins.includes(skinId)) return p;
      if (p.credits < skin.cost) return p;
      return { ...p, credits: p.credits - skin.cost, unlockedSkins: [...p.unlockedSkins, skinId] };
    });
  }, []);

  const equipSkin = useCallback((skinId) => {
    setState((p) => p.unlockedSkins.includes(skinId) ? { ...p, activeSkin: skinId } : p);
  }, []);

  // Reset
  const resetGame = useCallback(async () => {
    await clearGameState();
    setState(INITIAL_STATE);
    setAntiBonus(null);
    setBooster(null);
  }, []);

  return { state, loaded, antiBonus, booster, lastReward, click, buyUpgrade, openCase, spinWheel, prestige, buySkin, equipSkin, resetGame };
}
