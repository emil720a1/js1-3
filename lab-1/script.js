"use strict";
// ===== Практична робота №1: script.js =====
console.log("Hello from external file!");

// --- typeof демо ---
console.log("typeof 42:", typeof 42);
console.log("typeof 'Hello':", typeof "Hello");
console.log("typeof true:", typeof true);
console.log("typeof null:", typeof null);
console.log("typeof undefined:", typeof undefined);

// --- Перетворення ---
console.log("Number('123'):", Number("123"));
console.log("String(123):", String(123));
console.log("Boolean(0):", Boolean(0));
console.log("Boolean(1):", Boolean(1));

// --- Змінні ---
let counter = 10;
counter++;
console.log("counter:", counter);

{
  let blockVar = "Я у блоці";
  console.log(blockVar);
}

// --- Анкета ---
document.getElementById("run-survey").addEventListener("click", function () {
  const name = prompt("Введіть ваше ім'я:");
  if (!name) { alert("Ви не ввели ім'я!"); return; }
  const ageStr = prompt("Введіть ваш вік:");
  const age = Number(ageStr);
  const city = prompt("Введіть місто:");
  const color = prompt("Улюблений колір:");
  const works = confirm("Ви працюєте?");
  const isAdult = age >= 18;

  console.log("name:", typeof name, name);
  console.log("age:", typeof age, age);
  console.log("city:", typeof city, city);
  console.log("works:", typeof works, works);

  const result =
`📋 Результати анкети
━━━━━━━━━━━━━━━━━━━
👤 Ім'я: ${name}
🎂 Вік: ${age} (${isAdult ? "повнолітній" : "неповнолітній"})
🏙️ Місто: ${city}
🎨 Колір: ${color}
💼 Працює: ${works ? "Так" : "Ні"}

📊 Типи змінних:
  name → ${typeof name}
  age → ${typeof age}
  city → ${typeof city}
  works → ${typeof works}`;

  alert(result);
  const el = document.getElementById("survey-result");
  el.style.display = "block";
  el.textContent = result;
});
