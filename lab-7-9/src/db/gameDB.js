import Dexie from "dexie";

const db = new Dexie("ClickerGameDB");

db.version(1).stores({
  gameState: "id",
});

export async function saveGameState(state) {
  try {
    await db.gameState.put({ id: "main", ...state, savedAt: Date.now() });
    console.log("💾 Game saved to IndexedDB");
  } catch (e) {
    console.error("Save error:", e);
  }
}

export async function loadGameState() {
  try {
    const data = await db.gameState.get("main");
    if (data) {
      console.log("📂 Game loaded from IndexedDB");
      const { id, savedAt, ...state } = data;
      return state;
    }
  } catch (e) {
    console.error("Load error:", e);
  }
  return null;
}

export async function clearGameState() {
  await db.gameState.delete("main");
  console.log("🗑 Game data cleared");
}

export default db;
