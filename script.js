const modeTabs = document.querySelectorAll(".mode-tab");
const demo = document.querySelector(".movement-demo");
const rerunButton = document.getElementById("rerunDemo");
const demoLabel = document.getElementById("demoLabel");
const targetLabel = document.getElementById("targetLabel");
const targetValue = document.getElementById("targetValue");
const demoResult = document.getElementById("demoResult");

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
const followValue = document.getElementById("followValue");
const longValue = document.getElementById("longValue");
const followBar = document.querySelector(".bar.follow");

function formatNumber(value) {
  return value.toFixed(3);
}

function updateChart() {
  const p = Number(accuracy.value);
  accuracyValue.textContent = `%${p}`;

  const short = 20.16667;
  const long = 22.83333;
  let follow;
  if (p === 0) follow = 29.5;
  else if (p === 25) follow = 25.5;
  else if (p === 50) follow = 21.5;
  else if (p === 75) follow = 17.5;
  else if (p === 100) follow = 13.5;
  else {
    const scaled = p / 100;
    follow = 29.5 - (16 * scaled);
  }

  shortValue.textContent = formatNumber(short);
  followValue.textContent = formatNumber(follow);
  longValue.textContent = formatNumber(long);
  followBar.style.setProperty("--width", `${Math.max(35, follow / 30 * 100)}%`);
}

accuracy.addEventListener("input", updateChart);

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
