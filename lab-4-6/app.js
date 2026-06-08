"use strict";

// ============================================================
// Лабораторна 4-6: Фільмова база
// Async/Await · Fetch API · ES6+ · DOM · Фільтрація/Сортування
// ============================================================

const API_URL = "https://api.tvmaze.com/shows";

// --- DOM елементи ---
const $ = (sel) => document.querySelector(sel);
const grid = $("#grid");
const searchInput = $("#search");
const genreFilter = $("#genre-filter");
const sortSelect = $("#sort-select");
const loadingEl = $("#loading");
const errorEl = $("#error");
const countEl = $("#count");

// --- Стан ---
let allShows = [];
let genres = new Set();

// ============================================================
// 1. Асинхронне завантаження даних (async/await + try/catch)
// ============================================================
async function fetchShows() {
  try {
    loadingEl.style.display = "block";
    errorEl.style.display = "none";
    grid.innerHTML = "";

    const response = await fetch(API_URL);

    // Перевірка статусу відповіді
    if (!response.ok) {
      throw new Error(`HTTP помилка: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ Завантажено ${data.length} шоу з TV Maze API`);
    return data;
  } catch (error) {
    console.error("❌ Помилка завантаження:", error);
    showError(`Не вдалося завантажити дані: ${error.message}`);
    return [];
  } finally {
    loadingEl.style.display = "none";
  }
}

// --- Показ помилки ---
const showError = (msg) => {
  errorEl.textContent = `⚠️ ${msg}`;
  errorEl.style.display = "block";
};

// ============================================================
// 2. Рендеринг карток (ES6: деструктуризація, шаблонні рядки)
// ============================================================
const createCard = (show) => {
  // ES6 деструктуризація
  const {
    name,
    image,
    rating: { average: rating } = { average: null },
    genres: showGenres = [],
    summary = "",
    language = "N/A",
    premiered = "N/A",
    status = "N/A",
  } = show;

  const imgSrc = image?.medium || image?.original || "";
  const cleanSummary = summary ? summary.replace(/<[^>]+>/g, "") : "Опис відсутній";
  const ratingDisplay = rating ? rating.toFixed(1) : "N/A";
  const ratingPercent = rating ? (rating / 10) * 100 : 0;

  // ES6 шаблонний рядок
  return `
    <article class="card">
      ${imgSrc
        ? `<img class="card-img" src="${imgSrc}" alt="${name}" loading="lazy">`
        : `<div class="card-img" style="display:flex;align-items:center;justify-content:center;color:var(--tm)">Немає зображення</div>`
      }
      <div class="card-body">
        <h3 class="card-title">${name}</h3>
        <div class="card-meta">
          ${showGenres.map((g) => `<span class="tag">${g}</span>`).join("")}
        </div>
        <div class="card-rating">
          ⭐ ${ratingDisplay}
          <div class="bar"><div class="bar-fill" style="width:${ratingPercent}%"></div></div>
        </div>
        <p class="card-summary">${cleanSummary}</p>
        <div class="card-info">
          <span>🌐 ${language}</span>
          <span>📅 ${premiered || "?"}</span>
          <span>${status}</span>
        </div>
      </div>
    </article>`;
};

// --- Рендер масиву шоу ---
const renderShows = (shows) => {
  if (!shows.length) {
    grid.innerHTML = `<div class="no-results">😔 Нічого не знайдено</div>`;
    countEl.textContent = "0 результатів";
    return;
  }
  // Стрілочна функція + map + join
  grid.innerHTML = shows.map(createCard).join("");
  countEl.textContent = `${shows.length} результатів`;
};

// ============================================================
// 3. Фільтрація та сортування
// ============================================================

// Фільтрація за назвою (стрілочна функція)
const filterByName = (shows, query) => {
  const q = query.toLowerCase().trim();
  return q ? shows.filter(({ name }) => name.toLowerCase().includes(q)) : shows;
};

// Фільтрація за жанром
const filterByGenre = (shows, genre) => {
  return genre ? shows.filter(({ genres }) => genres.includes(genre)) : shows;
};

// Сортування (деструктуризація параметрів)
const sortShows = (shows, sortKey) => {
  const sorted = [...shows]; // spread оператор — не мутуємо оригінал
  switch (sortKey) {
    case "name-asc":
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case "name-desc":
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
    case "rating-desc":
      return sorted.sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0));
    case "rating-asc":
      return sorted.sort((a, b) => (a.rating?.average || 0) - (b.rating?.average || 0));
    default:
      return sorted;
  }
};

// --- Головна функція оновлення ---
const updateView = () => {
  const query = searchInput.value;
  const genre = genreFilter.value;
  const sort = sortSelect.value;

  // Послідовне застосування фільтрів (pipeline)
  let result = filterByName(allShows, query);
  result = filterByGenre(result, genre);
  result = sortShows(result, sort);

  renderShows(result);
};

// ============================================================
// 4. Заповнення жанрів
// ============================================================
const populateGenres = (shows) => {
  shows.forEach(({ genres: g }) => g.forEach((genre) => genres.add(genre)));
  const sorted = [...genres].sort();
  genreFilter.innerHTML =
    `<option value="">Всі жанри</option>` +
    sorted.map((g) => `<option value="${g}">${g}</option>`).join("");
};

// ============================================================
// 5. Обробники подій
// ============================================================

// Debounce (замикання) для пошуку
const debounce = (fn, ms) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
};

searchInput.addEventListener("input", debounce(updateView, 300));
genreFilter.addEventListener("change", updateView);
sortSelect.addEventListener("change", updateView);

// ============================================================
// 6. Ініціалізація
// ============================================================
(async () => {
  allShows = await fetchShows();
  if (allShows.length) {
    populateGenres(allShows);
    // Сортування за рейтингом за замовчуванням
    sortSelect.value = "rating-desc";
    updateView();
  }
})();
