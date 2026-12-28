const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const fmt = (n) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(n);
const esc = (x) =>
  String(x).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const key = "study-habit-week-v1";
function read(fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const save = (data) => localStorage.setItem(key, JSON.stringify(data));
function bind(selector, fn) {
  $(selector).onsubmit = (e) => {
    e.preventDefault();
    fn(Object.fromEntries(new FormData(e.currentTarget)), e.currentTarget);
  };
}
const dateString = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const today = dateString(new Date());
let habits = read([{ title: "Практика JavaScript", days: [] }]);
const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i - 6);
  return dateString(d);
});
function draw() {
  save(habits);
  $("section").innerHTML =
    habits
      .map(
        (h, i) =>
          `<div class="box"><div class="row"><b>${esc(h.title)}</b><span>${Math.round((days.filter((d) => h.days.includes(d)).length / 7) * 100)}%</span><button class="del">Удалить</button></div><div class="days">${days.map((d) => "<label>" + d.slice(-2) + '<input type="checkbox" value="' + d + '" ' + (h.days.includes(d) ? "checked" : "") + "></label>").join("")}</div></div>`,
      )
      .join("") || "Добавьте первую привычку.";
  all(".box").forEach((box, i) => {
    box.querySelector("button").onclick = () => {
      habits.splice(i, 1);
      draw();
    };
    box.onchange = (e) => {
      const d = e.target.value;
      const h = habits[i];
      h.days = e.target.checked
        ? [...h.days, d]
        : h.days.filter((x) => x !== d);
      draw();
    };
  });
}
bind("form", ({ title }, f) => {
  if (title.trim()) {
    habits.push({ title, days: [] });
    f.reset();
    draw();
  }
});
draw();
