import { UPGRADES, calcUpgradeCost } from "../../utils/constants";
import styles from "../../styles/Upgrades.module.scss";

export default function Upgrades({ state, buyUpgrade }) {
  return (
    <div className={styles.panel}>
      <h2 className={styles.title}>⬆️ Апгрейди</h2>
      <div className={styles.list}>
        {UPGRADES.map((upg) => {
          const level = state.upgradeLevels[upg.id] || 0;
          const cost = calcUpgradeCost(upg, level);
          const canAfford = state.credits >= cost;
          return (
            <button
              key={upg.id}
              className={`${styles.item} ${canAfford ? styles.affordable : ""}`}
              onClick={() => buyUpgrade(upg.id)}
              disabled={!canAfford}
            >
              <span className={styles.icon}>{upg.icon}</span>
              <div className={styles.info}>
                <strong>{upg.name} <span className={styles.level}>Lv.{level}</span></strong>
                <small>{upg.desc}</small>
              </div>
              <span className={styles.cost}>{cost} 💰</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
