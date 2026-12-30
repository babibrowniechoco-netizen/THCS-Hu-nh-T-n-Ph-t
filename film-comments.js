import { queryItems, insertItem } from "/js/wix/items.js";

const library = document.querySelector("#film-library");
const viewer = document.querySelector("#film-view");
const iframe = document.querySelector("#film-iframe");
const watchLink = document.querySelector("#film-watch-link");
const sourceFallback = document.querySelector("#film-source-fallback");
const back = document.querySelector("#film-back");
const rotateButton = document.querySelector("#film-rotate");
const cards = [...document.querySelectorAll(".film-card")];
const form = document.querySelector("#film-comment-form");
const nameInput = document.querySelector("#film-comment-name");
const commentInput = document.querySelector("#film-comment-text");
const submitButton = document.querySelector("#film-comment-submit");
const status = document.querySelector("#film-comment-status");
const list = document.querySelector("#film-comment-list");
let activeFilm = null;

function showMessage(message) { status.textContent = message; }

function renderComments(items) {
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "film-comment-empty";
    empty.textContent = "Chưa có bình luận nào.";
    list.append(empty);
    return;
  }
  for (const item of items) {
    const article = document.createElement("article");
    article.className = "film-comment-item";
    const nickname = document.createElement("strong");
    nickname.textContent = String(item.nickname || "Ẩn danh");
    const body = document.createElement("p");
    body.textContent = String(item.comment || "");
    article.append(nickname, body);
    list.append(article);
  }
}

async function loadComments(filmId) {
  list.innerHTML = '<p class="film-comment-empty">Đang tải bình luận…</p>';
  try {
    const result = await queryItems("FilmComments", {
      filters: [
        { field: "filmId", op: "eq", value: filmId },
        { field: "approved", op: "eq", value: true }
      ],
      sort: [{ field: "_createdDate", direction: "desc" }],
      limit: 30
    });
    if (filmId === activeFilm) renderComments(result.items || []);
  } catch (error) {
    list.innerHTML = '<p class="film-comment-empty">Chưa tải được bình luận. Vui lòng thử lại sau.</p>';
  }
}

function openFilm(card) {
  activeFilm = card.dataset.filmId;
  const player = iframe.parentElement;
  player.classList.remove("is-rotated", "is-portrait", "is-landscape");
  player.classList.add(card.dataset.playerRatio === "portrait" ? "is-portrait" : "is-landscape");
  rotateButton.setAttribute("aria-pressed", "false");
  rotateButton.hidden = card.dataset.playerRatio !== "landscape";
  iframe.src = card.dataset.playerUrl;
  iframe.title = card.querySelector(".film-title")?.textContent || "Trình phát phim";
  iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  iframe.allowFullscreen = true;
  iframe.parentElement.classList.toggle("is-portrait", card.dataset.playerRatio === "portrait");
  watchLink.href = card.dataset.watchUrl || card.dataset.playerUrl;
  sourceFallback.hidden = false;
  library.hidden = true;
  viewer.hidden = false;
  showMessage("");
  form.reset();
  loadComments(activeFilm);
  viewer.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeFilm() {
  iframe.src = "about:blank";
  iframe.parentElement.classList.remove("is-rotated", "is-portrait", "is-landscape");
  rotateButton.setAttribute("aria-pressed", "false");
  iframe.parentElement.classList.remove("is-portrait");
  sourceFallback.hidden = true;
  activeFilm = null;
  viewer.hidden = true;
  library.hidden = false;
  showMessage("");
  library.scrollIntoView({ behavior: "smooth", block: "start" });
}

for (const card of cards) card.addEventListener("click", () => openFilm(card));
back.addEventListener("click", closeFilm);
rotateButton.addEventListener("click", () => {
  const player = iframe.parentElement;
  const rotated = player.classList.toggle("is-rotated");
  rotateButton.setAttribute("aria-pressed", String(rotated));
  rotateButton.textContent = rotated ? "⟳ Trở lại khung dọc" : "⟳ Xoay ngang";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!activeFilm) return;
  const nickname = nameInput.value.trim().slice(0, 24);
  const comment = commentInput.value.trim().slice(0, 400);
  if (!nickname || !comment) {
    showMessage("Hãy nhập biệt danh và nội dung bình luận.");
    return;
  }
  submitButton.disabled = true;
  showMessage("Đang gửi bình luận…");
  try {
    await insertItem("FilmComments", { filmId: activeFilm, nickname, comment, approved: false });
    form.reset();
    showMessage("Bình luận đã được gửi và sẽ hiển thị sau khi được duyệt.");
  } catch (error) {
    showMessage("Chưa gửi được bình luận. Vui lòng thử lại sau.");
  } finally {
    submitButton.disabled = false;
  }
});