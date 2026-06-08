import { SKINS } from "../../utils/constants";
import styles from "../../styles/Skins.module.scss";

export default function SkinsPanel({ state, buySkin, equipSkin }) {
  return (
    <div className={styles.panel}>
      <h2 className={styles.title}>🎨 Скіни</h2>
      <div className={styles.grid}>
        {SKINS.map((skin) => {
          const owned = state.unlockedSkins.includes(skin.id);
          const active = state.activeSkin === skin.id;
          return (
            <div key={skin.id} className={`${styles.card} ${active ? styles.active : ""}`}>
              <div className={styles.preview} style={{ background: skin.bg, borderColor: skin.color }}>
                <div className={styles.dot} style={{ background: skin.color }} />
              </div>
              <strong>{skin.name}</strong>
              {!owned ? (
                <button className={styles.buyBtn} onClick={() => buySkin(skin.id)} disabled={state.credits < skin.cost}>
                  {skin.cost} 💰
                </button>
              ) : active ? (
                <span className={styles.equipped}>✅ Активний</span>
              ) : (
                <button className={styles.equipBtn} onClick={() => equipSkin(skin.id)}>
                  Обрати
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
