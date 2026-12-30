import { createFormStore, FORM_ERROR } from "./js/wix/form-store.js";

const form = document.querySelector(".feedback-form");
const fields = form.querySelector(".feedback-fields");
const submit = form.querySelector("button");
const error = form.querySelector(".feedback-error");
const status = document.querySelector("#feedback-status");
const store = createFormStore({ formId: form.dataset.formId });
const textInputs = { text: "text", email: "email", url: "url" };
let signature = "";
let controls = [];

function buildFields(fieldList, requiredIndicator) {
  controls = fieldList.map((field) => {
    const wrapper = document.createElement("div");
    const label = document.createElement("label");
    const input = document.createElement(field.control === "textarea" ? "textarea" : "input");
    const warning = document.createElement("p");

    input.id = "feedback-" + field.target;
    input.name = field.target;
    input.className = "feedback-field";
    if (input instanceof HTMLInputElement) input.type = textInputs[field.control];
    input.placeholder = field.placeholder || "";
    input.readOnly = field.readOnly;
    if (field.validation.maxLength != null) input.maxLength = field.validation.maxLength;

    label.htmlFor = input.id;
    label.className = "feedback-label";
    label.textContent = field.label;
    if (field.required && requiredIndicator === "ASTERISK") label.append(" *");

    warning.id = input.id + "-error";
    warning.className = "feedback-error";
    warning.setAttribute("role", "alert");
    input.setAttribute("aria-describedby", warning.id);
    wrapper.append(label, input, warning);
    return { field, wrapper, input, warning };
  });
  fields.replaceChildren(...controls.map(({ wrapper }) => wrapper));
}

function showStatus(text) {
  form.hidden = true;
  status.textContent = text;
}

function render(state) {
  if (state.outcome) {
    showStatus(state.outcome.message || "Cảm ơn bạn! Chúng mình đã nhận được góp ý.");
    return;
  }
  if (!state.form) {
    showStatus(state.errors[FORM_ERROR] ? "Chưa thể tải biểu mẫu. Bạn thử tải lại trang nhé." : "Đang tải biểu mẫu…");
    return;
  }
  if (state.closed) {
    showStatus(state.form.disabledMessage || "Góc góp ý đang tạm đóng.");
    return;
  }
  const step = state.form.steps[state.step];
  const fieldList = state.form.fields.filter((field) => !step || field.stepId === step.id);
  if (!fieldList.length || fieldList.some((field) => field.control !== "textarea" && !Object.hasOwn(textInputs, field.control))) {
    showStatus("Biểu mẫu góp ý đang được cập nhật.");
    return;
  }

  const nextSignature = JSON.stringify(fieldList.map(({ target }) => target));
  if (signature !== nextSignature) {
    buildFields(fieldList, state.form.requiredIndicator);
    signature = nextSignature;
  }
  for (const { field, input, warning } of controls) {
    const current = fieldList.find(({ target }) => target === field.target);
    const value = state.values[field.target] ?? "";
    const invalid = Boolean(state.errors[field.target]);
    input.required = current.required;
    if (input !== document.activeElement) input.value = value;
    if (invalid) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    warning.textContent = invalid ? (String(value).trim() ? state.errors[field.target] : "Bạn hãy điền nội dung góp ý.") : "";
  }

  const hasNextStep = state.step < state.form.steps.length - 1;
  status.textContent = "";
  form.hidden = false;
  submit.disabled = state.loading;
  submit.textContent = state.loading ? "Đang gửi…" : hasNextStep ? (state.form.nextText || "Tiếp tục") : (state.form.submitText || "Gửi góp ý");
  error.textContent = state.errors[FORM_ERROR] ? "Chưa gửi được góp ý. Bạn thử lại nhé." : "";
}

form.addEventListener("input", (event) => store.setValue(event.target.name, event.target.value));
form.addEventListener("submit", async (event) => {
  const state = store.getState();
  if (state.step < state.form.steps.length - 1) {
    store.next(event);
    return;
  }
  const outcome = await store.submit(event);
  if (outcome?.url) window.location.assign(outcome.url);
});

store.subscribe(render);
store.start();
