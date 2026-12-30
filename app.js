const template = document.querySelector("#player-template");
const message = document.querySelector(".player-message");
const tracks = [...document.querySelectorAll(".track audio")];
let spotifyController = null;

for (const audio of tracks) {
  const row = audio.closest(".track");
  const title = row.querySelector("h3").textContent;
  const fragment = template.content.cloneNode(true);
  const button = fragment.querySelector(".play-toggle");
  const icon = button.querySelector("use");
  const time = fragment.querySelector(".time");
  const seek = fragment.querySelector(".seek");

  seek.setAttribute("aria-label", "Vị trí phát · " + title);
  audio.setAttribute("aria-label", title);

  const formatTime = (seconds) => {
    const total = Math.floor(seconds);
    return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
  };

  const syncProgress = () => {
    const duration = audio.duration;
    const ready = Number.isFinite(duration) && duration > 0;
    const elapsed = audio.currentTime;
    const progress = ready ? elapsed / duration : 0;
    seek.disabled = !ready;
    seek.value = Math.round(progress * 1000);
    seek.style.setProperty("--progress", progress * 100 + "%");
    seek.setAttribute("aria-valuetext", ready ? formatTime(elapsed) + " / " + formatTime(duration) : "0:00");
    time.textContent = formatTime(elapsed || (ready ? duration : 0));
  };

  const syncButton = () => {
    const playing = !audio.paused && !audio.ended;
    button.setAttribute("aria-label", (playing ? "Tạm dừng " : "Phát ") + title);
    icon.setAttribute("href", playing ? "#icon-pause" : "#icon-play");
    row.classList.toggle("is-playing", playing);
  };

  button.addEventListener("click", async () => {
    message.textContent = "";
    if (!audio.paused) {
      audio.pause();
      return;
    }
    for (const other of tracks) {
      if (other !== audio) other.pause();
    }
    spotifyController?.pause();
    try {
      await audio.play();
    } catch (error) {
      if (error.name !== "AbortError") message.textContent = "Không thể phát bài " + title + ". Bạn có thể thử lại hoặc chọn một bài khác.";
    }
  });

  seek.addEventListener("input", () => {
    audio.currentTime = Number(seek.value) / 1000 * audio.duration;
    syncProgress();
  });
  for (const event of ["loadedmetadata", "durationchange", "timeupdate"]) {
    audio.addEventListener(event, syncProgress);
  }
  audio.addEventListener("play", syncButton);
  audio.addEventListener("pause", syncButton);
  audio.addEventListener("ended", () => {
    audio.currentTime = 0;
    syncButton();
    syncProgress();
  });

  audio.removeAttribute("controls");
  audio.hidden = true;
  audio.preload = "metadata";
  syncButton();
  syncProgress();
  row.append(fragment);
}

const spotifyRow = document.querySelector("#track-1");
const spotifyHost = document.querySelector("#spotify-embed-host");
const spotifyEmbedShell = document.querySelector("#spotify-embed-shell");
const spotifyControls = document.querySelector("#spotify-player-controls");
if (spotifyRow && spotifyHost && spotifyEmbedShell && spotifyControls) {
  const fragment = template.content.cloneNode(true);
  const player = fragment.querySelector(".player");
  const button = player.querySelector(".play-toggle");
  const icon = button.querySelector("use");
  const seek = player.querySelector(".seek");
  const time = player.querySelector(".time");
  const title = spotifyRow.querySelector("h3").textContent;
  let spotifyDuration = 0;
  let spotifyPosition = 0;
  let spotifyPaused = true;

  seek.setAttribute("aria-label", "Vị trí phát · " + title);
  button.setAttribute("aria-label", "Đang tải trình phát " + title);
  button.disabled = true;
  time.textContent = "0:00 / 0:00";
  spotifyControls.append(player);

  const formatTime = (seconds) => {
    const total = Math.floor(seconds || 0);
    return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
  };

  const updateSpotifyPlayer = (data = {}) => {
    spotifyDuration = Math.max(0, (data.duration || 0) / 1000);
    spotifyPosition = Math.max(0, (data.position || 0) / 1000);
    spotifyPaused = data.isPaused !== false;
    const progress = spotifyDuration ? Math.min(1, spotifyPosition / spotifyDuration) : 0;
    seek.disabled = !spotifyDuration;
    seek.value = Math.round(progress * 1000);
    seek.style.setProperty("--progress", progress * 100 + "%");
    seek.setAttribute("aria-valuetext", formatTime(spotifyPosition) + " / " + formatTime(spotifyDuration));
    time.textContent = formatTime(spotifyPosition) + " / " + formatTime(spotifyDuration);
    button.setAttribute("aria-label", (spotifyPaused ? "Phát " : "Tạm dừng ") + title);
    icon.setAttribute("href", spotifyPaused ? "#icon-play" : "#icon-pause");
    spotifyRow.classList.toggle("is-playing", !spotifyPaused);
  };

  const nameSpotifyFrame = () => {
    const frame = spotifyEmbedShell.querySelector("iframe");
    if (frame) {
      frame.title = "Trình phát Spotify cho bài " + title;
      frame.setAttribute("aria-hidden", "true");
    }
  };
  const spotifyFrameObserver = new MutationObserver(nameSpotifyFrame);
  spotifyFrameObserver.observe(spotifyEmbedShell, { childList: true, subtree: true });

  button.addEventListener("click", () => {
    if (!spotifyController) return;
    message.textContent = "";
    if (spotifyPaused) {
      for (const audio of tracks) audio.pause();
      spotifyController.play();
    } else {
      spotifyController.pause();
    }
  });

  seek.addEventListener("input", () => {
    if (!spotifyController || !spotifyDuration) return;
    spotifyPosition = Number(seek.value) / 1000 * spotifyDuration;
    seek.style.setProperty("--progress", Number(seek.value) / 10 + "%");
    seek.setAttribute("aria-valuetext", formatTime(spotifyPosition) + " / " + formatTime(spotifyDuration));
    time.textContent = formatTime(spotifyPosition) + " / " + formatTime(spotifyDuration);
  });
  seek.addEventListener("change", () => {
    if (spotifyController && spotifyDuration) spotifyController.seek(spotifyPosition);
  });

  window.onSpotifyIframeApiReady = (IFrameAPI) => {
    IFrameAPI.createController(spotifyHost, {
      uri: "spotify:track:54PbBpquVfhfrwRwvjSXbI",
      width: 320,
      height: 80
    }, (controller) => {
      spotifyController = controller;
      nameSpotifyFrame();
      updateSpotifyPlayer();
      button.disabled = false;
      controller.addListener("playback_update", (event) => updateSpotifyPlayer(event.data));
    });
  };

  const spotifyApi = document.createElement("script");
  spotifyApi.src = "https://open.spotify.com/embed/iframe-api/v1";
  spotifyApi.async = true;
  spotifyApi.onerror = () => {
    message.textContent = "Trình phát Spotify hiện chưa tải được. Hãy thử lại sau nhé.";
  };
  document.head.append(spotifyApi);
}

const navigation = [...document.querySelectorAll("nav a")];
const updateNavigation = () => {
  const active = location.hash || "#home";
  for (const link of navigation) {
    if (link.hash === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
};
window.addEventListener("hashchange", updateNavigation);
updateNavigation();
