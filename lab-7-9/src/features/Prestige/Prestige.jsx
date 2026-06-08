import { calcPrestigeReward, calcDuiktcoinBonus } from "../../utils/constants";
import styles from "../../styles/Prestige.module.scss";

export default function Prestige({ state, prestige }) {
  const reward = calcPrestigeReward(state.totalCredits);
  const currentBonus = calcDuiktcoinBonus(state.duiktcoins);

  return (
    <div className={styles.panel}>
      <h2 className={styles.title}>🏆 Престиж</h2>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.label}>Duiktcoins</span>
          <span className={styles.value}>🪙 {state.duiktcoins}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.label}>Множник доходу</span>
          <span className={styles.value}>×{currentBonus.toFixed(1)}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.label}>Престижів</span>
          <span className={styles.value}>{state.prestigeCount}</span>
        </div>
      </div>
      <p className={styles.info}>
        Скидання прогресу дасть <strong>+{reward} 🪙 Duiktcoins</strong>
      </p>
      <p className={styles.formula}>Формула: floor(√(totalCredits / 1000))</p>
      <button className={styles.btn} onClick={prestige} disabled={reward <= 0}>
        🔄 Престиж (+{reward} 🪙)
      </button>
    </div>
  );
}
