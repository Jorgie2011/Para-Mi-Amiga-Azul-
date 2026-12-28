"use strict";

/* ============================================================
   CONFIGURACIÓN PRINCIPAL
   TEST_MODE = false  -> modo de prueba: todas las cartas abiertas.
   TEST_MODE = true   -> calendario real: bloquea hasta cada fecha.
   ============================================================ */
const TEST_MODE = false;
const LIMA_TIME_ZONE = "America/Lima";
const ACCESS_CODE = "06122026";

const ASSET = "assets/";
const TRACKS = {
  ambient: `${ASSET}audio/acid-tunnel-of-love.mp3`,
  "heart-to-heart": `${ASSET}audio/heart-to-heart.mp3`,
  "count-on-me": `${ASSET}audio/count-on-me.mp3`,
  sunnyside: `${ASSET}audio/sunnyside.mp3`,
  "lover-is-a-day": `${ASSET}audio/lover-is-a-day.mp3`
};

const screens = {
  access: document.getElementById("access-screen"),
  menu: document.getElementById("menu-screen"),
  letter: document.getElementById("letter-screen")
};
const flowerTransition = document.getElementById("flower-transition");
const accessPanel = document.querySelector(".access-panel");
const accessMessage = document.getElementById("access-message");
const pinDots = document.getElementById("pin-dots");
const keypad = document.getElementById("keypad");
const musicToggle = document.getElementById("music-toggle");
const musicLabel = document.getElementById("music-label");
const toast = document.getElementById("toast");

let enteredCode = "";
let currentCardId = null;
let toastTimer = null;
let transitionTimer = null;

function showToast(message, duration = 2600) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), duration);
}

function showOnly(screenName) {
  Object.entries(screens).forEach(([name, element]) => {
    const active = name === screenName;
    element.hidden = !active;
    element.classList.toggle("is-active", active);
  });
}

function updatePinDisplay() {
  pinDots.querySelectorAll("[data-pin-index]").forEach((slot, index) => {
    slot.textContent = enteredCode[index] || "_";
    slot.classList.toggle("filled", index < enteredCode.length);
  });
}

function clearPin() {
  enteredCode = "";
  updatePinDisplay();
}

function handleDigit(digit) {
  if (enteredCode.length >= ACCESS_CODE.length) return;
  enteredCode += digit;
  updatePinDisplay();
  accessMessage.textContent = " ";
  if (enteredCode.length === ACCESS_CODE.length) {
    if (enteredCode === ACCESS_CODE) {
      beginFlowerTransition();
    } else {
      accessPanel.classList.remove("shake");
      void accessPanel.offsetWidth;
      accessPanel.classList.add("shake");
      accessMessage.textContent = "Ese código no es. Inténtalo otra vez.";
      window.setTimeout(clearPin, 450);
    }
  }
}

function makeFlowerRain() {
  flowerTransition.replaceChildren();
  const flowerFiles = ["flor-violeta.svg", "flor-lila.svg", "flor-azulada.svg", "petalo.svg"];
  for (let i = 0; i < 42; i += 1) {
    const wrapper = document.createElement("span");
    wrapper.className = "falling-flower";
    const isPetal = i > 27;
    const size = isPetal ? 14 + Math.random() * 25 : 24 + Math.random() * 48;
    wrapper.style.left = `${Math.random() * 100}%`;
    wrapper.style.setProperty("--size", `${size}px`);
    wrapper.style.setProperty("--duration", `${2.4 + Math.random() * 2.1}s`);
    wrapper.style.setProperty("--delay", `${Math.random() * 1.15}s`);
    wrapper.style.setProperty("--spin", `${2.3 + Math.random() * 3.5}s`);
    wrapper.style.setProperty("--drift", `${-90 + Math.random() * 180}px`);
    const image = document.createElement("img");
    image.src = `${ASSET}images/${flowerFiles[Math.floor(Math.random() * flowerFiles.length)]}`;
    image.alt = "";
    wrapper.append(image);
    flowerTransition.append(wrapper);
  }
}

function beginFlowerTransition() {
  keypad.querySelectorAll("button").forEach(button => { button.disabled = true; });
  accessMessage.textContent = "Código correcto. Una sorpresa florece...";
  makeFlowerRain();
  flowerTransition.classList.add("active");
  // La interacción de introducir el código permite intentar iniciar el audio.
  switchTrack("ambient");
  transitionTimer = window.setTimeout(() => {
    showOnly("menu");
    musicToggle.hidden = false;
    updateMenuCards();
    flowerTransition.classList.remove("active");
    window.setTimeout(() => flowerTransition.replaceChildren(), 550);
    keypad.querySelectorAll("button").forEach(button => { button.disabled = false; });
  }, 3050);
}

function getLimaDateString() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: LIMA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function readUnlockedCards() {
  try {
    const raw = window.localStorage.getItem("proyecto01_azul_unlocked");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(Number).filter(Number.isFinite) : [];
  } catch (error) {
    return [];
  }
}

function saveUnlockedCards(ids) {
  try {
    window.localStorage.setItem("proyecto01_azul_unlocked", JSON.stringify([...new Set(ids)]));
  } catch (error) {
    // El calendario sigue funcionando aunque el navegador bloquee localStorage.
  }
}

function isCardUnlocked(card) {
  if (!TEST_MODE) return true;
  const alreadyUnlocked = readUnlockedCards();
  if (alreadyUnlocked.includes(card.id)) return true;
  if (getLimaDateString() >= card.unlock) {
    saveUnlockedCards([...alreadyUnlocked, card.id]);
    return true;
  }
  return false;
}

function updateMenuCards() {
  const letters = window.PROJECT_LETTERS || [];
  document.querySelectorAll("[data-open-card]").forEach(button => {
    const id = Number(button.dataset.openCard);
    const card = letters.find(item => item.id === id);
    if (!card) return;
    const unlocked = isCardUnlocked(card);
    button.disabled = !unlocked;
    button.classList.toggle("is-locked", !unlocked);
    button.setAttribute("aria-disabled", String(!unlocked));
    const wrap = button.closest(".menu-card-wrap");
    if (wrap) {
      wrap.classList.toggle("is-locked", !unlocked);
      const openButton = wrap.querySelector(".open-label");
      if (openButton) openButton.disabled = !unlocked;
      const hint = wrap.querySelector(".unlock-hint");
      if (hint) hint.textContent = unlocked ? "" : `Disponible el ${formatUnlockDate(card.unlock)}`;
    }
  });
}

function formatUnlockDate(isoDate) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: LIMA_TIME_ZONE,
    day: "numeric",
    month: "long"
  }).format(date);
}

function renderLetterBody(element, bodyText) {
  element.replaceChildren();
  const text = String(bodyText || "").trim();
  if (!text || text.startsWith("PENDIENTE:")) {
    const placeholder = document.createElement("p");
    placeholder.className = "text-placeholder";
    placeholder.textContent = "Aquí se insertará el texto original de Esmeralda, conservado tal como fue entregado.";
    element.append(placeholder);
    return;
  }
  // Conserva el texto literal y los saltos de línea originales, sin reinterpretarlo como HTML.
  element.textContent = text;
}

function createConfetti() {
  const layer = document.getElementById("confetti-layer");
  layer.replaceChildren();
  const palette = ["#ffca6d", "#ed8bd5", "#8acfff", "#a98bff", "#9be6b9", "#fff0a8", "#ff8c80"];
  for (let i = 0; i < 64; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.setProperty("--c", palette[i % palette.length]);
    piece.style.setProperty("--w", `${4 + Math.floor(Math.random() * 6)}px`);
    piece.style.setProperty("--h", `${5 + Math.floor(Math.random() * 9)}px`);
    piece.style.setProperty("--t", `${3.8 + Math.random() * 5.5}s`);
    piece.style.setProperty("--d", `${Math.random() * -8}s`);
    piece.style.setProperty("--x", `${-70 + Math.random() * 140}px`);
    layer.append(piece);
  }
}

function openCard(id) {
  const card = (window.PROJECT_LETTERS || []).find(item => item.id === id);
  if (!card) return;
  if (!isCardUnlocked(card)) {
    showToast(`Esta carta estará disponible el ${formatUnlockDate(card.unlock)}.`);
    return;
  }
  currentCardId = id;
  document.getElementById("letter-standard").hidden = id === 4;
  document.getElementById("letter-special").hidden = id !== 4;
  document.getElementById("letter-screen").dataset.card = String(id);

  if (id === 4) {
    document.getElementById("special-title").textContent = card.title;
    document.getElementById("special-date").textContent = card.date;
    document.getElementById("special-dedication").textContent = card.dedication || "Para Azul 💙";
    renderLetterBody(document.getElementById("special-body"), card.body);
    createConfetti();
  } else {
    document.getElementById("letter-title").textContent = card.title;
    document.getElementById("letter-date").textContent = card.date;
    document.getElementById("letter-dedication").textContent = card.dedication || "Para Azul 💙";
    renderLetterBody(document.getElementById("letter-body"), card.body);
  }
  showOnly("letter");
  switchTrack(card.song);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function returnToMenu() {
  currentCardId = null;
  showOnly("menu");
  updateMenuCards();
  switchTrack("ambient");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ============================================================
   AUDIO ROBUSTO
   Un solo elemento Audio: nunca se mezclan dos pistas.
   Se guarda la posición de cada canción para reanudarla después.
   ============================================================ */
const audioPlayer = new Audio();
audioPlayer.preload = "auto";
audioPlayer.loop = true;
audioPlayer.volume = 0.38;

const trackPositions = Object.create(null);
let currentTrackKey = "ambient";
let musicEnabled = true;
let musicNeedsGesture = false;
let switchToken = 0;
let fadeFrame = 0;

audioPlayer.addEventListener("timeupdate", () => {
  if (audioPlayer.dataset.track && Number.isFinite(audioPlayer.currentTime)) {
    trackPositions[audioPlayer.dataset.track] = audioPlayer.currentTime;
  }
});

audioPlayer.addEventListener("error", () => {
  musicNeedsGesture = true;
  updateMusicButton();
  showToast("No se pudo cargar esta canción. Comprueba el archivo de audio.", 3600);
});

function updateMusicButton() {
  const playing = !audioPlayer.paused && musicEnabled;
  musicToggle.classList.toggle("is-playing", playing);
  musicLabel.textContent = playing
    ? "Sonando"
    : (musicEnabled ? "Activar música" : "Música pausada");
}

function waitForAudioMetadata(token) {
  if (audioPlayer.readyState >= 1) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const onReady = () => {
      cleanup();
      if (token !== switchToken) reject(new Error("Cambio de pista cancelado"));
      else resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error("No se pudo leer el archivo de audio"));
    };
    const cleanup = () => {
      audioPlayer.removeEventListener("loadedmetadata", onReady);
      audioPlayer.removeEventListener("error", onError);
    };
    audioPlayer.addEventListener("loadedmetadata", onReady, { once: true });
    audioPlayer.addEventListener("error", onError, { once: true });
  });
}

function fadeVolume(target, duration, token) {
  window.cancelAnimationFrame(fadeFrame);
  const initial = audioPlayer.volume;
  const started = performance.now();

  return new Promise(resolve => {
    const step = now => {
      if (token !== switchToken) {
        resolve(false);
        return;
      }
      const progress = Math.min(1, (now - started) / duration);
      audioPlayer.volume = initial + (target - initial) * progress;
      if (progress < 1) {
        fadeFrame = window.requestAnimationFrame(step);
      } else {
        resolve(true);
      }
    };
    fadeFrame = window.requestAnimationFrame(step);
  });
}

async function switchTrack(trackKey) {
  if (!TRACKS[trackKey]) return;

  // No reiniciar una pista que ya está sonando en la pantalla actual.
  if (trackKey === currentTrackKey &&
      audioPlayer.dataset.track === trackKey &&
      !audioPlayer.paused) {
    updateMusicButton();
    return;
  }

  const token = ++switchToken;
  window.cancelAnimationFrame(fadeFrame);

  if (audioPlayer.dataset.track && Number.isFinite(audioPlayer.currentTime)) {
    trackPositions[audioPlayer.dataset.track] = audioPlayer.currentTime;
  }

  const wasPlaying = !audioPlayer.paused;
  currentTrackKey = trackKey;
  musicNeedsGesture = false;

  // Se baja y pausa la pista anterior antes de cargar la siguiente.
  if (wasPlaying) {
    const faded = await fadeVolume(0, 220, token);
    if (!faded || token !== switchToken) return;
  }
  audioPlayer.pause();
  if (token !== switchToken) return;

  const desiredSrc = new URL(TRACKS[trackKey], document.baseURI).href;
  if (audioPlayer.src !== desiredSrc) {
    audioPlayer.src = TRACKS[trackKey];
    audioPlayer.dataset.track = trackKey;
    audioPlayer.load();
    try {
      await waitForAudioMetadata(token);
    } catch (error) {
      if (token === switchToken) {
        musicNeedsGesture = true;
        updateMusicButton();
        showToast("No se pudo preparar esta canción. Revisa el archivo.", 3600);
      }
      return;
    }
  } else {
    audioPlayer.dataset.track = trackKey;
  }

  if (token !== switchToken) return;

  const savedTime = trackPositions[trackKey] || 0;
  try {
    if (savedTime > 0 && Number.isFinite(audioPlayer.duration) && savedTime < audioPlayer.duration) {
      audioPlayer.currentTime = savedTime;
    } else {
      audioPlayer.currentTime = 0;
      trackPositions[trackKey] = 0;
    }
  } catch (error) {
    // El navegador puede terminar de habilitar el seek después de metadata.
  }

  if (!musicEnabled) {
    audioPlayer.volume = 0;
    updateMusicButton();
    return;
  }

  try {
    audioPlayer.volume = 0;
    await audioPlayer.play();
    if (token !== switchToken) {
      audioPlayer.pause();
      return;
    }
    const faded = await fadeVolume(0.38, 420, token);
    if (!faded) return;
    musicNeedsGesture = false;
  } catch (error) {
    if (token !== switchToken) return;
    musicNeedsGesture = true;
    showToast("Toca el botón de música para iniciar la canción.", 3200);
  }
  updateMusicButton();
}

function toggleMusic() {
  if (!audioPlayer.paused && musicEnabled) {
    musicEnabled = false;
    ++switchToken;
    window.cancelAnimationFrame(fadeFrame);
    audioPlayer.pause();
    audioPlayer.volume = 0;
    updateMusicButton();
    return;
  }

  musicEnabled = true;
  musicNeedsGesture = false;

  if (!audioPlayer.src) {
    audioPlayer.src = TRACKS[currentTrackKey];
    audioPlayer.dataset.track = currentTrackKey;
    audioPlayer.load();
  }

  audioPlayer.volume = 0.38;

  audioPlayer.play()
    .then(() => {
      musicNeedsGesture = false;
      updateMusicButton();
    })
    .catch(error => {
      musicNeedsGesture = true;
      updateMusicButton();
      showToast("No se pudo iniciar. Inténtalo otra vez.", 3200);
    });
}
  // Si el navegador bloqueó el autoplay, el primer toque debe iniciar el audio,
  // no interpretarse como una orden de pausa.
  if (musicEnabled && !audioPlayer.paused) {
    musicEnabled = false;
    ++switchToken;
    window.cancelAnimationFrame(fadeFrame);
    if (audioPlayer.dataset.track && Number.isFinite(audioPlayer.currentTime)) {
      trackPositions[audioPlayer.dataset.track] = audioPlayer.currentTime;
    }
    audioPlayer.pause();
    audioPlayer.volume = 0;
    updateMusicButton();
    return;
  }

  musicEnabled = true;
  musicNeedsGesture = false;
  switchTrack(currentTrackKey);
  updateMusicButton();
}

keypad.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  if (button.dataset.digit !== undefined) handleDigit(button.dataset.digit);
  if (button.dataset.action === "clear") {
    clearPin();
    accessMessage.textContent = " ";
  }
  if (button.dataset.action === "backspace") {
    enteredCode = enteredCode.slice(0, -1);
    updatePinDisplay();
    accessMessage.textContent = " ";
  }
});

document.addEventListener("keydown", event => {
  if (screens.access.hidden || flowerTransition.classList.contains("active")) return;
  if (/^[0-9]$/.test(event.key)) handleDigit(event.key);
  if (event.key === "Backspace") {
    enteredCode = enteredCode.slice(0, -1);
    updatePinDisplay();
  }
  if (event.key === "Escape") clearPin();
});

document.querySelectorAll("[data-open-card]").forEach(button => {
  button.addEventListener("click", () => openCard(Number(button.dataset.openCard)));
});
document.querySelectorAll("[data-back-to-menu]").forEach(button => button.addEventListener("click", returnToMenu));
musicToggle.addEventListener("click", toggleMusic);

// El usuario pidió que el modo inicial de prueba abra todas las cartas.
// Cuando TEST_MODE se cambie a true, el menú obedecerá al calendario peruano.
updatePinDisplay();
updateMenuCards();
