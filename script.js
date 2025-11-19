const predatorInput = document.getElementById("predatorInput");
const predatorStatus = document.getElementById("predatorStatus");
const resetPredator = document.getElementById("resetPredator");
const victimSection = document.getElementById("victimSection");
const victimInput = document.getElementById("victimInput");
const victimList = document.getElementById("victimList");

const API_ENDPOINT =
  "https://68578eda21f5d3463e557cff.mockapi.io/api/project/Stalck";
const AYBAR_PATTERN = /(a[iy]bar|айбар)/i;

let predatorName = "";
const victims = [];

function containsAybar(value = "") {
  return AYBAR_PATTERN.test(value.toLowerCase());
}

function resetAppState({ focusPredator = true } = {}) {
  predatorName = "";
  predatorInput.disabled = false;
  predatorInput.classList.remove("locked");
  predatorInput.value = "";
  if (focusPredator) {
    predatorInput.focus();
  }
  predatorStatus.textContent = "Введите имя и нажмите Enter";
  predatorStatus.classList.remove("active");
  victimSection.classList.add("collapsed");
  victimInput.value = "";
  resetPredator.classList.add("hidden");
  victims.length = 0;
  renderVictims();
  syncState("reset");
}

function guardAybarInput(event) {
  if (containsAybar(event.target.value)) {
    resetAppState();
  }
}

[predatorInput, victimInput].forEach((input) =>
  input.addEventListener("input", guardAybarInput)
);

predatorInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();

  const name = predatorInput.value.trim();
  if (!name) {
    predatorStatus.textContent = "Сначала введите имя хищника";
    predatorStatus.classList.remove("active");
    return;
  }

  predatorName = name;
  predatorInput.disabled = true;
  predatorInput.classList.add("locked");
  predatorStatus.textContent = `Хищник: ${predatorName}`;
  predatorStatus.classList.add("active");
  resetPredator.classList.remove("hidden");
  victimSection.classList.remove("collapsed");
  setTimeout(() => victimInput.focus(), 200);
  syncState("predator-set");
});

resetPredator.addEventListener("click", () => resetAppState());

victimInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  event.preventDefault();
  if (!predatorName) return;

  const name = victimInput.value.trim();
  if (!name) return;

  victims.push({
    predator: predatorName,
    victim: name,
  });

  victimInput.value = "";
  renderVictims();
  syncState("victim-added");
});

function renderVictims() {
  victimList.innerHTML = victims
    .map(
      (item) =>
        `<li>${item.victim}<span>жертва ${item.predator}а</span></li>`
    )
    .join("");
}

async function syncState(origin) {
  const payload = {
    Alfa: predatorName || "",
    Victims: victims.map((item) => item.victim),
    origin,
    timestamp: new Date().toISOString(),
  };

  try {
    await fetch(API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error("Не удалось отправить данные в API", error);
  }
}

