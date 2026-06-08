import { calcDuiktcoinBonus } from "../utils/constants";
import styles from "../styles/ClickButton.module.scss";

export default function ClickButton({ state, click, antiBonus, skinColor }) {
  const blocked = antiBonus?.type === "block_clicks" || antiBonus?.type === "block_all";
  const perClick = Math.floor(state.clickValue * state.clickMultiplier * calcDuiktcoinBonus(state.duiktcoins));

  return (
    <div className={styles.wrapper}>
      <div className={styles.stats}>
        <div className={styles.credits}>{Math.floor(state.credits).toLocaleString()} 💰</div>
        <div className={styles.meta}>
          <span>+{perClick}/клік</span>
          <span>+{state.passiveIncome}/сек</span>
          {state.duiktcoins > 0 && <span>🪙 {state.duiktcoins}</span>}
        </div>
      </div>
      <button
        className={`${styles.clickBtn} ${blocked ? styles.blocked : ""}`}
        onClick={click}
        disabled={blocked}
        style={{ "--accent": skinColor }}
      >
        {blocked ? "⛔" : "👆"}
      </button>
      {blocked && <div className={styles.blockMsg}>{antiBonus.name} — {antiBonus.desc}</div>}
    </div>
  );
}
