const modeTabs = document.querySelectorAll(".mode-tab");
const demo = document.querySelector(".movement-demo");
const rerunButton = document.getElementById("rerunDemo");
const demoLabel = document.getElementById("demoLabel");
const targetLabel = document.getElementById("targetLabel");
const targetValue = document.getElementById("targetValue");
const demoResult = document.getElementById("demoResult");

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function setMenuOpen(open) {
  navLinks.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

navLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("click", (event) => {
  if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

const directionChoices = document.querySelectorAll(".direction-choice");
const applePathLabel = document.getElementById("applePathLabel");
const appleQuery = document.getElementById("appleQuery");
const appleRoute = document.getElementById("appleRoute");
const appleResult = document.getElementById("appleResult");
const appleDirections = {
  "-": {
    label: "Elmanın içi",
    points: ["Meyve eti", "Hücre"],
  },
  "+": {
    label: "Çevresi",
    points: ["Dal", "Ağaç", "Bahçe"],
  },
  "^": {
    label: "Zaman",
    points: ["Bugün", "Bir hafta sonra"],
  },
};

function showAppleDirection(direction) {
  const { label, points } = appleDirections[direction];
  directionChoices.forEach((choice) => {
    const selected = choice.dataset.direction === direction;
    choice.classList.toggle("active", selected);
    choice.setAttribute("aria-pressed", String(selected));
  });

  applePathLabel.textContent = label;
  appleQuery.textContent = `apple.step("${direction}", ${points.length + 1})`;
  appleResult.textContent = points[points.length - 1];
  appleRoute.replaceChildren();

  ["Elma", ...points].forEach((point, index) => {
    const item = document.createElement("li");
    const order = document.createElement("b");
    const name = document.createElement("span");
    order.textContent = index === 0 ? "1" : `${direction === "-" ? "−" : direction}${index + 1}`;
    name.textContent = point;
    item.append(order, name);
    appleRoute.append(item);
  });
}

directionChoices.forEach((choice) => {
  choice.addEventListener("click", () => showAppleDirection(choice.dataset.direction));
});

function playDemo(mode) {
  demo.classList.remove("play");
  void demo.offsetWidth;

  if (mode === "direct") {
    demoLabel.textContent = "+4 doğrudan 1’den hesaplanır";
    targetLabel.textContent = "Hedef";
    targetValue.textContent = "+4 · 2";
    demoResult.textContent = "2";
  } else {
    demoLabel.textContent = "+3 sonucu, +4’e aktarılır";
    targetLabel.textContent = "Önceki";
    targetValue.textContent = "+3 · 7";
    demoResult.textContent = "9";
  }

  demo.classList.add("play");
}

modeTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    modeTabs.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    playDemo(tab.dataset.mode);
  });
});

rerunButton.addEventListener("click", () => {
  const active = document.querySelector(".mode-tab.active");
  playDemo(active.dataset.mode);
});
playDemo("direct");

const accuracy = document.getElementById("accuracy");
const accuracyValue = document.getElementById("accuracyValue");
const shortValue = document.getElementById("shortValue");
const longValue = document.getElementById("longValue");
const followValue = document.getElementById("followValue");
const invertValue = document.getElementById("invertValue");
const bayesValue = document.getElementById("bayesValue");
const followBar = document.querySelector(".bar.follow");
const resultTakeaway = document.getElementById("resultTakeaway");
const resultsBody = document.getElementById("resultsBody");

function formatNumber(value) {
  return value.toFixed(3);
}

function fraction(numerator, denominator = 1) {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const divisor = gcd(numerator, denominator) || 1;
  return [numerator / divisor, denominator / divisor];
}

function addFractions(left, right) {
  return fraction(left[0] * right[1] + right[0] * left[1], left[1] * right[1]);
}

function multiplyFraction(value, multiplier) {
  return fraction(value[0] * multiplier, value[1]);
}

function exactCost(policy, pNumerator, pDenominator) {
  const p = fraction(pNumerator, pDenominator);
  const oneMinusP = fraction(pDenominator - pNumerator, pDenominator);
  const w = {
    short: fraction(10, 3),
    long: fraction(14, 3),
    follow: multiplyFraction(oneMinusP, 8),
    invert: multiplyFraction(p, 8),
  };
  w.bayes = [w.short, w.long, w.follow, w.invert]
    .reduce((lowest, current) => current[0] / current[1] < lowest[0] / lowest[1] ? current : lowest);
  w.direct = w.short;
  return {
    travel: addFractions(fraction(27, 2), multiplyFraction(w[policy], 2)),
    probes: addFractions(fraction(19, 2), w[policy]),
  };
}

function fractionLabel(value) {
  return value[1] === 1 ? `${value[0]}` : `${value[0]}/${value[1]}`;
}

function renderFullResults() {
  const accuracies = [
    { label: "0", n: 0, d: 1 },
    { label: "1/4", n: 1, d: 4 },
    { label: "5/12", n: 5, d: 12 },
    { label: "1/2", n: 1, d: 2 },
    { label: "7/12", n: 7, d: 12 },
    { label: "3/4", n: 3, d: 4 },
    { label: "1", n: 1, d: 1 },
  ];
  const policies = [
    ["short", "Kısa"],
    ["long", "Uzun"],
    ["follow", "İzle"],
    ["invert", "Tersine çevir"],
    ["bayes", "Bayes"],
    ["direct", "Doğrudan"],
  ];

  resultsBody.innerHTML = accuracies.map((point) => policies.map(([key, name]) => {
    const result = exactCost(key, point.n, point.d);
    const travelValue = result.travel[0] / result.travel[1];
    const best = Math.min(...policies.map(([policy]) => {
      const current = exactCost(policy, point.n, point.d).travel;
      return current[0] / current[1];
    }));
    return `<tr><td>${point.label}</td><td>${name}</td><td${travelValue === best ? ' class="best-result"' : ""}>${formatNumber(travelValue)}</td><td>${formatNumber(result.probes[0] / result.probes[1])}</td><td>${fractionLabel(result.travel)}</td></tr>`;
  }).join("")).join("");
}

function updateChart() {
  const p = Number(accuracy.value);
  accuracyValue.textContent = `%${p}`;
  const probability = p / 100;
  const short = 121 / 6;
  const long = 137 / 6;
  const follow = 29.5 - 16 * probability;
  const invert = 13.5 + 16 * probability;
  const bayes = Math.min(short, long, follow, invert);
  shortValue.textContent = formatNumber(short);
  followValue.textContent = formatNumber(follow);
  longValue.textContent = formatNumber(long);
  invertValue.textContent = formatNumber(invert);
  bayesValue.textContent = formatNumber(bayes);
  document.querySelector(".bar.short").style.setProperty("--width", `${short / 30 * 100}%`);
  followBar.style.setProperty("--width", `${Math.max(35, follow / 30 * 100)}%`);
  document.querySelector(".bar.long").style.setProperty("--width", `${long / 30 * 100}%`);
  document.querySelector(".bar.invert").style.setProperty("--width", `${invert / 30 * 100}%`);
  document.querySelector(".bar.bayes").style.setProperty("--width", `${bayes / 30 * 100}%`);
  const best = bayes === follow ? "ipucunu izlemek"
    : bayes === invert ? "ipucunu tersine çevirmek" : "kısa kolu seçmek";
  resultTakeaway.textContent = `p = ${p}% için ${best} en düşük beklenen yolu verir.`;
}

accuracy.addEventListener("input", updateChart);
renderFullResults();
updateChart();

const copyButton = document.getElementById("copyCode");
copyButton.addEventListener("click", async () => {
  const code = `from mimline import MimLine

layers = {
    "-": {2: "Meyve eti", 3: "Hücre"},
    "+": {2: "Dal", 3: "Ağaç", 4: "Bahçe"}
}

apple = MimLine("Elma", roots=layers, nature=layers)
print(apple.step("-", 3))`;

  try {
    await navigator.clipboard.writeText(code);
    copyButton.textContent = "Kopyalandı";
    window.setTimeout(() => { copyButton.textContent = "Kopyala"; }, 1600);
  } catch (_) {
    copyButton.textContent = "Panoya erişilemedi";
  }
});
