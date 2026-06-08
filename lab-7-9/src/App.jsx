import { useState } from "react";
import { useClicker } from "./hooks/useClicker";
import { SKINS } from "./utils/constants";
import ClickButton from "./components/ClickButton";
import Upgrades from "./features/Upgrades/Upgrades";
import Bonuses from "./features/Bonuses/Bonuses";
import Prestige from "./features/Prestige/Prestige";
import SkinsPanel from "./features/Skins/SkinsPanel";
import styles from "./styles/App.module.scss";

const TABS = [
  { id: "upgrades", label: "⬆️ Апгрейди" },
  { id: "bonuses", label: "🎁 Бонуси" },
  { id: "prestige", label: "🏆 Престиж" },
  { id: "skins", label: "🎨 Скіни" },
];

export default function App() {
  const game = useClicker();
  const [tab, setTab] = useState("upgrades");

  if (!game.loaded) return <div className={styles.loading}>⏳ Завантаження...</div>;

  const skin = SKINS.find((s) => s.id === game.state.activeSkin) || SKINS[0];

  return (
    <div className={styles.app} style={{ background: skin.bg }}>
      <header className={styles.header}>
        <h1 style={{ color: skin.color }}>🎮 Clicker Game</h1>
        <p>Лабораторна 7-9 · React + Vite</p>
      </header>

      <div className={styles.layout}>
        <div className={styles.center}>
          <ClickButton
            state={game.state}
            click={game.click}
            antiBonus={game.antiBonus}
            skinColor={skin.color}
          />
        </div>

        <aside className={styles.sidebar}>
          <div className={styles.tabs}>
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`${styles.tab} ${tab === t.id ? styles.active : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "upgrades" && (
            <Upgrades state={game.state} buyUpgrade={game.buyUpgrade} />
          )}
          {tab === "bonuses" && (
            <Bonuses
              state={game.state}
              openCase={game.openCase}
              spinWheel={game.spinWheel}
              antiBonus={game.antiBonus}
              booster={game.booster}
              lastReward={game.lastReward}
            />
          )}
          {tab === "prestige" && (
            <Prestige state={game.state} prestige={game.prestige} />
          )}
          {tab === "skins" && (
            <SkinsPanel
              state={game.state}
              buySkin={game.buySkin}
              equipSkin={game.equipSkin}
            />
          )}

          <div className={styles.footer}>
            <button className={styles.resetBtn} onClick={game.resetGame}>
              🗑 Скинути прогрес
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
