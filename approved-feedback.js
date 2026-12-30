import { createCollectionStore } from "./js/wix/collection-store.js";

const section = document.querySelector(".approved-feedback");
const current = section.querySelector(".approved-current");
const number = section.querySelector(".approved-number");
const text = section.querySelector(".approved-text");
const controls = section.querySelector(".approved-controls");
const previous = section.querySelector(".approved-previous");
const next = section.querySelector(".approved-next");
const store = createCollectionStore({
  collectionId: section.dataset.collection,
  filters: [{ field: "title", op: "isNotEmpty" }],
  sort: [{ field: "_createdDate", direction: "asc" }, { field: "_id", direction: "asc" }],
  limit: 1,
  withTotal: true,
});

const formatNumber = new Intl.NumberFormat("vi", { minimumIntegerDigits: 2 });
function render() {
  const { items, hasNext, hasPrev, page, total, loading, fetching, error } = store.getState();
  const item = items?.[0];
  const position = formatNumber.format(page + 1);
  const count = total == null ? "" : " / " + formatNumber.format(total);
  current.setAttribute("aria-busy", String(loading || fetching));
  number.hidden = !item;
  number.textContent = item ? position + count : "";
  text.textContent = item?.title ?? (error ? "Chưa tải được góp ý. Bạn thử tải lại trang nhé." : loading ? "Đang tải góp ý đã duyệt…" : "Chưa có góp ý nào được hiển thị.");
  controls.hidden = !item || (!hasNext && !hasPrev);
  previous.setAttribute("aria-disabled", String(!hasPrev || fetching));
  next.setAttribute("aria-disabled", String(!hasNext || fetching));
}

previous.addEventListener("click", () => {
  const { page, hasPrev, fetching } = store.getState();
  if (hasPrev && !fetching) store.goToPage(page - 1);
});

next.addEventListener("click", () => {
  const { page, hasNext, fetching } = store.getState();
  if (hasNext && !fetching) store.goToPage(page + 1);
});

store.subscribe(render);
store.start();
