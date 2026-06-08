import styles from "../../styles/Bonuses.module.scss";

export default function Bonuses({ state, openCase, spinWheel, antiBonus, booster, lastReward }) {
  return (
    <div className={styles.panel}>
      <h2 className={styles.title}>🎁 Бонуси</h2>

      <div className={styles.actions}>
        <button className={styles.caseBtn} onClick={openCase} disabled={state.credits < 25 || !!antiBonus}>
          📦 Відкрити кейс <small>(25 💰)</small>
        </button>
        <button className={styles.wheelBtn} onClick={spinWheel} disabled={state.credits < 100 || !!booster || !!antiBonus}>
          🎡 Колесо фортуни <small>(100 💰)</small>
        </button>
      </div>

      {lastReward && (
        <div className={styles.reward}>
          <span>{lastReward.name}</span>
          {lastReward.credits > 0 && <span>+{lastReward.credits} 💰</span>}
        </div>
      )}

      {antiBonus && (
        <div className={styles.antiBonus}>
          <strong>{ANTI_BONUS_NAMES[antiBonus.type]}</strong>
          <p>{antiBonus.name} — {antiBonus.desc}</p>
        </div>
      )}

      {booster && (
        <div className={styles.booster}>
          <strong>{booster.name}</strong>
        </div>
      )}
    </div>
  );
}

const ANTI_BONUS_NAMES = {
  block_clicks: "⛔ Кліки заблоковані!",
  block_passive: "⛔ Пасивний дохід заблокований!",
  block_all: "⛔ Все заблоковано!",
};
