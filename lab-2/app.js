"use strict";

// ============================================================
// Лабораторна робота №2: Конструктор резюме
// Використано: ООП (класи, наслідування, геттери/сеттери),
//              замикання, каррінг, DOM, localStorage
// ============================================================

// --- Замикання: фабрика валідаторів ---
function createValidator(fieldName, rule) {
  // Замикання зберігає fieldName та rule
  return function (value) {
    const result = rule(value);
    if (!result.ok) {
      console.warn(`Validation failed for "${fieldName}": ${result.msg}`);
    }
    return { field: fieldName, ...result };
  };
}

// --- Каррінг: перетворення типів ---
function curryTransform(transformFn) {
  return function (fieldName) {
    return function (value) {
      const transformed = transformFn(value);
      console.log(`curryTransform [${fieldName}]: "${value}" → ${transformed} (${typeof transformed})`);
      return transformed;
    };
  };
}
const toNumber = curryTransform(Number);
const toTrimmedString = curryTransform((v) => String(v).trim());
const transformAge = toNumber("age");
const transformName = toTrimmedString("name");

// ============================================================
// ООП: Базовий клас ResumeSection
// ============================================================
class ResumeSection {
  #data;
  constructor(data = {}) {
    this.#data = data;
  }
  get data() { return { ...this.#data }; }
  set data(newData) { this.#data = { ...this.#data, ...newData }; }
  toHTML() { return "<p>Section</p>"; }
  toJSON() { return this.#data; }
}

// --- PersonalInfo ---
class PersonalInfo extends ResumeSection {
  constructor({ name = "", age = 0, email = "", phone = "", city = "", about = "" } = {}) {
    super({ name, age, email, phone, city, about });
  }
  get name() { return this.data.name; }
  set name(v) { this.data = { name: transformName(v) }; }
  get age() { return this.data.age; }
  set age(v) { this.data = { age: transformAge(v) }; }
  get isAdult() { return this.data.age >= 18; }

  toHTML() {
    const d = this.data;
    return `
      <div class="r-header">
        <h2>${d.name}</h2>
        <p>${d.city} · ${d.email} · ${d.phone}</p>
      </div>
      ${d.about ? `<div class="r-section"><h3>Про себе</h3><p>${d.about}</p><p><em>Вік: ${d.age} (${this.isAdult ? "повнолітній" : "неповнолітній"})</em></p></div>` : ""}`;
  }
}

// --- Education ---
class Education extends ResumeSection {
  constructor({ institution = "", specialty = "", years = "" } = {}) {
    super({ institution, specialty, years });
  }
  toHTML() {
    const d = this.data;
    if (!d.institution) return "";
    return `<div class="r-section"><h3>🎓 Освіта</h3><p><strong>${d.institution}</strong> — ${d.specialty}</p><p>${d.years}</p></div>`;
  }
}

// --- Experience ---
class Experience extends ResumeSection {
  constructor({ company = "", position = "", years = "", description = "" } = {}) {
    super({ company, position, years, description });
  }
  toHTML() {
    const d = this.data;
    if (!d.company) return "";
    return `<div class="r-section"><h3>💼 Досвід роботи</h3><p><strong>${d.position}</strong> — ${d.company}</p><p>${d.years}</p>${d.description ? `<p>${d.description}</p>` : ""}</div>`;
  }
}

// --- Skills ---
class Skills extends ResumeSection {
  constructor(skills = []) {
    super({ skills });
  }
  get list() { return this.data.skills; }
  toHTML() {
    const s = this.data.skills;
    if (!s || !s.length) return "";
    return `<div class="r-section"><h3>🛠 Навички</h3><ul>${s.map((sk) => `<li>${sk}</li>`).join("")}</ul></div>`;
  }
}

// ============================================================
// Resume — головний клас
// ============================================================
class Resume {
  #personal; #education; #experience; #skills;

  constructor(personal, education, experience, skills) {
    this.#personal = personal;
    this.#education = education;
    this.#experience = experience;
    this.#skills = skills;
  }

  get sections() {
    return [this.#personal, this.#education, this.#experience, this.#skills];
  }

  // Виведення типів через typeof
  typesReport() {
    const d = this.#personal.data;
    return Object.entries(d)
      .map(([k, v]) => `${k}: typeof → ${typeof v} = ${JSON.stringify(v)}`)
      .join("\n");
  }

  render(container) {
    let html = this.sections.map((s) => s.toHTML()).join("");
    html += `<div class="r-types"><strong>📊 typeof кожної змінної:</strong>\n${this.typesReport()}</div>`;
    container.innerHTML = html;
    console.log("Resume rendered.");
    console.log("Types:\n" + this.typesReport());
  }

  toJSON() {
    return {
      personal: this.#personal.toJSON(),
      education: this.#education.toJSON(),
      experience: this.#experience.toJSON(),
      skills: this.#skills.toJSON(),
    };
  }

  static fromJSON(obj) {
    return new Resume(
      new PersonalInfo(obj.personal),
      new Education(obj.education),
      new Experience(obj.experience),
      new Skills(obj.skills.skills || [])
    );
  }
}

// ============================================================
// Валідація (із замиканнями)
// ============================================================
const validators = [
  createValidator("Ім'я", (v) =>
    v && v.trim() ? { ok: true } : { ok: false, msg: "Ім'я обов'язкове" }
  ),
  createValidator("Вік", (v) => {
    const n = Number(v);
    return !isNaN(n) && n > 0 && n < 120
      ? { ok: true }
      : { ok: false, msg: "Вік: число від 1 до 120" };
  }),
  createValidator("Email", (v) =>
    v && v.includes("@") ? { ok: true } : { ok: false, msg: "Невірний email" }
  ),
];

function validateFormData(data) {
  const values = [data.name, data.age, data.email];
  const errors = [];
  validators.forEach((validate, i) => {
    const res = validate(values[i]);
    if (!res.ok) errors.push(res.msg);
  });
  return errors;
}

// ============================================================
// DOM: збір даних з форми
// ============================================================
const $ = (id) => document.getElementById(id);

function getFormData() {
  return {
    name: $("f-name").value,
    age: $("f-age").value,
    email: $("f-email").value,
    phone: $("f-phone").value,
    city: $("f-city").value,
    about: $("f-about").value,
    eduInst: $("f-edu-inst").value,
    eduSpec: $("f-edu-spec").value,
    eduYears: $("f-edu-years").value,
    expCompany: $("f-exp-company").value,
    expPosition: $("f-exp-position").value,
    expYears: $("f-exp-years").value,
    expDesc: $("f-exp-desc").value,
    skills: $("f-skills").value,
  };
}

function fillForm(d) {
  $("f-name").value = d.name || "";
  $("f-age").value = d.age || "";
  $("f-email").value = d.email || "";
  $("f-phone").value = d.phone || "";
  $("f-city").value = d.city || "";
  $("f-about").value = d.about || "";
  $("f-edu-inst").value = d.institution || d.eduInst || "";
  $("f-edu-spec").value = d.specialty || d.eduSpec || "";
  $("f-edu-years").value = d.eduYears || "";
  $("f-exp-company").value = d.company || d.expCompany || "";
  $("f-exp-position").value = d.position || d.expPosition || "";
  $("f-exp-years").value = d.expYears || "";
  $("f-exp-desc").value = d.description || d.expDesc || "";
  $("f-skills").value = Array.isArray(d.skills) ? d.skills.join(", ") : d.skills || "";
}

function buildResume(fd) {
  const personal = new PersonalInfo({
    name: fd.name, age: transformAge(fd.age),
    email: fd.email, phone: fd.phone,
    city: fd.city, about: fd.about,
  });
  const education = new Education({
    institution: fd.eduInst, specialty: fd.eduSpec, years: fd.eduYears,
  });
  const experience = new Experience({
    company: fd.expCompany, position: fd.expPosition,
    years: fd.expYears, description: fd.expDesc,
  });
  const skillsList = fd.skills
    ? fd.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : [];
  const skills = new Skills(skillsList);
  return new Resume(personal, education, experience, skills);
}

// ============================================================
// Обробники подій
// ============================================================
let currentResume = null;

$("btn-generate").addEventListener("click", () => {
  const fd = getFormData();
  const errors = validateFormData(fd);
  const errEl = $("errors");

  if (errors.length) {
    errEl.textContent = "⚠️ " + errors.join(" · ");
    return;
  }
  errEl.textContent = "";

  currentResume = buildResume(fd);
  currentResume.render($("resume-output"));
  $("resume-section").style.display = "block";
  $("resume-section").scrollIntoView({ behavior: "smooth" });
  alert("✅ Резюме створено! Перегляньте результат нижче.");
});

$("btn-prompt").addEventListener("click", () => {
  const name = prompt("Ім'я:");
  if (!name) return;
  const age = prompt("Вік:");
  const email = prompt("Email:");
  const phone = prompt("Телефон:");
  const city = prompt("Місто:");
  const about = prompt("Про себе:");
  const eduInst = prompt("Навчальний заклад:");
  const eduSpec = prompt("Спеціальність:");
  const eduYears = prompt("Роки навчання:");
  const expCompany = prompt("Компанія:");
  const expPosition = prompt("Посада:");
  const expYears = prompt("Роки роботи:");
  const expDesc = prompt("Опис обов'язків:");
  const skills = prompt("Навички (через кому):");

  const fd = { name, age, email, phone, city, about, eduInst, eduSpec, eduYears, expCompany, expPosition, expYears, expDesc, skills };
  fillForm(fd);

  const errors = validateFormData(fd);
  if (errors.length) {
    $("errors").textContent = "⚠️ " + errors.join(" · ");
    return;
  }
  $("errors").textContent = "";
  currentResume = buildResume(fd);
  currentResume.render($("resume-output"));
  $("resume-section").style.display = "block";
});

$("btn-save").addEventListener("click", () => {
  if (!currentResume) return;
  localStorage.setItem("resume_data", JSON.stringify(currentResume.toJSON()));
  alert("💾 Резюме збережено в localStorage!");
  console.log("Saved to localStorage:", currentResume.toJSON());
});

$("btn-load").addEventListener("click", () => {
  const raw = localStorage.getItem("resume_data");
  if (!raw) { alert("Немає збереженого резюме."); return; }
  try {
    const obj = JSON.parse(raw);
    currentResume = Resume.fromJSON(obj);
    // Fill form with loaded data
    const p = obj.personal || {};
    const e = obj.education || {};
    const ex = obj.experience || {};
    const sk = obj.skills || {};
    fillForm({ ...p, ...e, ...ex, skills: sk.skills || [] });
    currentResume.render($("resume-output"));
    $("resume-section").style.display = "block";
    alert("📂 Резюме завантажено!");
  } catch (err) {
    alert("Помилка завантаження: " + err.message);
  }
});

$("btn-edit").addEventListener("click", () => {
  $("resume-section").style.display = "none";
  $("form-section").scrollIntoView({ behavior: "smooth" });
});

$("btn-clear").addEventListener("click", () => {
  if (confirm("Очистити всі дані?")) {
    document.querySelectorAll("input, textarea").forEach((el) => (el.value = ""));
    $("resume-section").style.display = "none";
    $("errors").textContent = "";
    localStorage.removeItem("resume_data");
    currentResume = null;
    alert("🗑 Дані очищено.");
  }
});
