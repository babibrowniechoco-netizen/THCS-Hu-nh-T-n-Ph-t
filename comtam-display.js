const shell = document.querySelector("#comtam-player");
const toggle = shell.querySelector(".comtam-landscape");
const frame = shell.querySelector("iframe");
const background = [];
let previousScroll = 0;
let didLock = false;

function setButton(expanded) {
  toggle.textContent = expanded ? "Thoát toàn màn hình" : "Xoay ngang";
  toggle.setAttribute("aria-expanded", String(expanded));
}

function openFallback() {
  previousScroll = window.scrollY;
  for (let node = shell; node.parentElement; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || sibling.inert || sibling.matches("head, script, style")) continue;
      sibling.inert = true;
      background.push(sibling);
    }
    if (node.parentElement === document.body) break;
  }
  document.documentElement.classList.add("comtam-display-open");
  shell.classList.add("is-expanded");
  setButton(true);
  toggle.focus({ preventScroll: true });
}

function closeFallback() {
  if (!shell.classList.contains("is-expanded")) return;
  shell.classList.remove("is-expanded");
  document.documentElement.classList.remove("comtam-display-open");
  for (const node of background.splice(0)) node.inert = false;
  window.scrollTo({ top: previousScroll, behavior: "instant" });
  setButton(false);
  toggle.focus({ preventScroll: true });
}

toggle.addEventListener("click", async () => {
  if (document.fullscreenElement === shell) {
    await document.exitFullscreen();
    return;
  }
  if (shell.classList.contains("is-expanded")) {
    closeFallback();
    return;
  }

  if (!shell.requestFullscreen) {
    openFallback();
    return;
  }
  try {
    await shell.requestFullscreen();
  } catch {
    openFallback();
    return;
  }
  try {
    await screen.orientation?.lock?.("landscape");
    if (document.fullscreenElement === shell) didLock = true;
    else screen.orientation?.unlock?.();
  } catch {
    // The rotate hint remains available when the browser requires a physical rotation.
  }
});

document.addEventListener("fullscreenchange", () => {
  const active = document.fullscreenElement === shell;
  if (!active && didLock) {
    screen.orientation?.unlock?.();
    didLock = false;
  }
  setButton(active || shell.classList.contains("is-expanded"));
});

const closeOnEscape = (event) => {
  if (event.key === "Escape") closeFallback();
};
document.addEventListener("keydown", closeOnEscape);
function listenInsideGame() {
  frame.contentDocument?.addEventListener("keydown", closeOnEscape);
}
frame.addEventListener("load", listenInsideGame);
listenInsideGame();

setButton(false);
toggle.hidden = false;
