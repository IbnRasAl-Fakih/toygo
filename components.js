// Custom controls keep the original form fields as the source of truth.
let controlPopup = null;
let controlTrigger = null;

function closeControlPopup(restoreFocus = false) {
  if (!controlPopup) return;
  controlPopup.remove();
  controlTrigger?.setAttribute("aria-expanded", "false");
  if (restoreFocus && controlTrigger?.isConnected) controlTrigger.focus();
  controlPopup = null;
  controlTrigger = null;
}

function positionControlPopup() {
  if (!controlPopup || !controlTrigger?.isConnected) return closeControlPopup();
  controlPopup.classList.toggle("dr-shared-popup", !!controlTrigger.closest("#dr-root"));
  const rect = controlTrigger.getBoundingClientRect();
  const width = Math.min(
    Math.max(
      rect.width,
      controlPopup.classList.contains("date-popup") ? 290 : controlPopup.classList.contains("lang-menu") ? 160 : 220,
    ),
    window.innerWidth - 24,
  );
  controlPopup.style.width = `${width}px`;
  controlPopup.style.left = `${Math.max(12, Math.min(rect.left, window.innerWidth - width - 12))}px`;
  const height = controlPopup.offsetHeight;
  const top =
    rect.bottom + 6 + height <= window.innerHeight - 12
      ? rect.bottom + 6
      : Math.max(12, rect.top - height - 6);
  controlPopup.style.top = `${top}px`;
}

// On a narrow screen a table turns into cards: each cell shows the name of its column from data-label.
function cellLabel(name) { return ` data-label="${kazakh() ? translateText(name) : name}"`; }

function makeButton(className, text, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  if (label) button.setAttribute("aria-label", label);
  return button;
}

function enhanceControls(root) {
  root.querySelectorAll('input[type="datetime-local"]').forEach((field) => {
    if (field.dataset.enhanced) return;
    field.dataset.enhanced = "true";
    field.style.display = "none";
    const group = document.createElement("span");
    group.className = "datetime-control";
    const date = document.createElement("input");
    date.type = "date";
    date.value = field.value.slice(0, 10);
    date.setAttribute("aria-label", "????");
    const time = document.createElement("input");
    time.type = "time";
    time.value = field.value.slice(11, 16) || "00:00";
    time.setAttribute("aria-label", "?????");
    const update = () => {
      field.value = date.value
        ? date.value + "T" + (time.value || "00:00")
        : "";
      field.dispatchEvent(new Event("change", { bubbles: true }));
    };
    date.addEventListener("change", update);
    time.addEventListener("change", update);
    field.after(group);
    group.append(date, time);
  });
  root.querySelectorAll('select, input[type="date"]').forEach((field) => {
    if (field.dataset.enhanced) return;
    field.dataset.enhanced = "true";
    const wrapper = document.createElement("span");
    wrapper.className = "custom-control";
    field.before(wrapper);
    wrapper.append(field);
    field.tabIndex = -1;
    field.setAttribute("aria-hidden", "true");
    const isDate = field.type === "date";
    const trigger = makeButton(
      "custom-control__trigger",
      "",
      isDate ? "Выбрать дату" : "Выбрать значение",
    );
    trigger.setAttribute("aria-haspopup", isDate ? "dialog" : "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.disabled = field.disabled;
    wrapper.append(trigger);
    const update = () => {
      const text = isDate
        ? field.value
          ? new Date(`${field.value}T12:00:00`).toLocaleDateString("ru-RU", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : field.dataset.placeholder || "Выберите дату"
        : field.selectedOptions[0]?.textContent || "Выберите значение";
      wrapper.classList.toggle("is-empty", isDate ? !field.value : field.selectedOptions[0]?.dataset.hint !== undefined);
      trigger.innerHTML = "";
      const value = document.createElement("span");
      value.className = "custom-control__value";
      value.textContent = text;
      const symbol = document.createElement("span");
      symbol.className = isDate
        ? "custom-control__calendar-icon"
        : "custom-control__chevron";
      symbol.setAttribute("aria-hidden", "true");
      symbol.innerHTML = isDate
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>'
        : "";
      trigger.append(value, symbol);
    };
    field.addEventListener("change", update);
    update();
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      if (controlTrigger === trigger) return closeControlPopup();
      closeControlPopup();
      controlTrigger = trigger;
      trigger.setAttribute("aria-expanded", "true");
      controlPopup = document.createElement("div");
      controlPopup.className = `control-popup ${isDate ? "date-popup" : "select-popup"}`;
      document.body.append(controlPopup);
      if (isDate) showDatePicker(field);
      else showSelectOptions(field);
      positionControlPopup();
      controlPopup
        .querySelector(
          '[aria-selected="true"], .date-popup__selected, button:not(:disabled)',
        )
        ?.focus();
    });
  });
}

function showSelectOptions(field) {
  controlPopup.setAttribute("role", "listbox");
  controlPopup.setAttribute("aria-label", "Варианты");
  [...field.options].forEach((option) => {
    if (option.dataset.hint !== undefined) {
      const hint = document.createElement("div");
      hint.className = "select-popup__hint";
      hint.setAttribute("aria-hidden", "true");
      hint.textContent = option.textContent;
      controlPopup.setAttribute("aria-label", option.textContent);
      controlPopup.append(hint);
      return;
    }
    const button = makeButton(
      "select-popup__option",
      option.textContent || "Не выбрано",
    );
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", String(option.selected));
    button.disabled = option.disabled;
    button.addEventListener("click", () => {
      field.value = option.value;
      closeControlPopup(true);
      field.dispatchEvent(new Event("change", { bubbles: true }));
    });
    controlPopup.append(button);
  });
}

function showDatePicker(field, picker = controlPopup) {
  const inline = picker !== controlPopup;
  picker.setAttribute("role", inline ? "region" : "dialog");
  picker.setAttribute("aria-label", "Выбор даты");
  const selected = field.value
    ? new Date(`${field.value}T12:00:00`)
    : new Date();
  let year = selected.getFullYear();
  let month = selected.getMonth();
  const format = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  function draw(focusDate) {
    picker.innerHTML = "";
    const header = document.createElement("div");
    header.className = "date-popup__header";
    const previous = makeButton("date-popup__nav", "‹", "Предыдущий месяц");
    const next = makeButton("date-popup__nav", "›", "Следующий месяц");
    previous.classList.add("date-popup__nav--previous");
    next.classList.add("date-popup__nav--next");
    previous.textContent = "";
    next.textContent = "";
    const title = document.createElement("strong");
    title.textContent = new Date(year, month, 1).toLocaleDateString("ru-RU", {
      month: "long",
      year: "numeric",
    });
    previous.onclick = () => {
      month--;
      if (month < 0) {
        month = 11;
        year--;
      }
      draw();
    };
    next.onclick = () => {
      month++;
      if (month > 11) {
        month = 0;
        year++;
      }
      draw();
    };
    header.append(previous, title, next);
    picker.append(header);
    const grid = document.createElement("div");
    grid.className = "date-popup__grid";
    for (const day of ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]) {
      const label = document.createElement("span");
      label.className = "date-popup__weekday";
      label.textContent = day;
      grid.append(label);
    }
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    for (let i = 0; i < offset; i++)
      grid.append(document.createElement("span"));
    const today = format(new Date());
    for (let day = 1; day <= new Date(year, month + 1, 0).getDate(); day++) {
      const date = new Date(year, month, day, 12);
      const value = format(date);
      const button = makeButton(
        "date-popup__day",
        String(day),
        date.toLocaleDateString("ru-RU", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
      );
      button.dataset.date = value;
      if (value === field.value) {
        button.classList.add("date-popup__selected");
        button.setAttribute("aria-pressed", "true");
      }
      if (value === today) button.classList.add("date-popup__today");
      button.disabled = Boolean(
        (field.min && value < field.min) || (field.max && value > field.max),
      );
      button.onclick = () => {
        field.value = value;
        if (!inline) closeControlPopup(true);
        field.dispatchEvent(new Event("change", { bubbles: true }));
      };
      button.onkeydown = (event) => {
        const offsets = {
          ArrowLeft: -1,
          ArrowRight: 1,
          ArrowUp: -7,
          ArrowDown: 7,
        };
        if (!(event.key in offsets)) return;
        event.preventDefault();
        date.setDate(date.getDate() + offsets[event.key]);
        year = date.getFullYear();
        month = date.getMonth();
        draw(format(date));
      };
      grid.append(button);
    }
    picker.append(grid);
    const actions = document.createElement("div");
    actions.className = "date-popup__actions";
    const clear = makeButton("date-popup__action", "Очистить");
    clear.onclick = () => {
      field.value = "";
      if (!inline) closeControlPopup(true);
      field.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const now = makeButton("date-popup__action", "Сегодня");
    const todayValue = format(new Date());
    now.disabled = Boolean(
      (field.min && todayValue < field.min) ||
      (field.max && todayValue > field.max),
    );
    now.onclick = () => {
      field.value = format(new Date());
      if (!inline) closeControlPopup(true);
      field.dispatchEvent(new Event("change", { bubbles: true }));
    };
    actions.append(clear, now);
    picker.append(actions);
    if (!inline) positionControlPopup();
    if (focusDate) picker.querySelector(`[data-date="${focusDate}"]`)?.focus();
  }
  draw();
}

document.addEventListener(
  "click",
  (event) => {
    if (
      controlPopup &&
      !controlPopup.contains(event.target) &&
      !controlTrigger?.contains(event.target)
    )
      closeControlPopup();
  },
  true,
);
document.addEventListener(
  "keydown",
  (event) => {
    if (!controlPopup) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      closeControlPopup(true);
      return;
    }
    if (
      controlPopup.classList.contains("select-popup") &&
      ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)
    ) {
      event.preventDefault();
      const options = [
        ...controlPopup.querySelectorAll("button:not(:disabled)"),
      ];
      const index = options.indexOf(document.activeElement);
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? options.length - 1
            : Math.max(
                0,
                Math.min(
                  options.length - 1,
                  index + (event.key === "ArrowDown" ? 1 : -1),
                ),
              );
      options[next]?.focus();
    }
  },
  true,
);
window.addEventListener("resize", positionControlPopup);
window.addEventListener(
  "scroll",
  (event) => {
    if (controlPopup && !controlPopup.contains(event.target))
      positionControlPopup();
  },
  true,
);
