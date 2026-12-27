const $ = id => document.getElementById(id);
const STORAGE_KEY = "everyday-stretch";

// ---------- Saved sets, settings and history ----------

function newItem(poseId, seconds = 30) {
  // left and right are only used by poses with two sides. 0 seconds skips that side.
  return { poseId, on: true, seconds, left: seconds, right: seconds, sets: 1 };
}

// difficulty is a label the user picks: "Easy", "Medium", "Hard", or "" for none.
const newSet = (name, items = []) => ({ name, difficulty: "", items });
const originalItems = () => DEFAULT_ROUTINE.map(([poseId, seconds]) => newItem(poseId, seconds));
const DEFAULT_SETTINGS = {
  preview: 10, switchTime: 8,
  voice: true, voiceName: "", voiceSpeed: 1, // an empty name means the device's own choice
  music: true, musicVolume: 40,
  recordActivity: true, // off means finished workouts are not added to the history
};

function defaults() {
  // history holds the days with a finished workout, like "2026-12-26".
  return { sets: [newSet("Everyday stretch", originalItems())], ...DEFAULT_SETTINGS, history: [] };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      // Older versions kept a single unnamed list of poses.
      const { items, ...rest } = saved;
      if (items && !rest.sets) rest.sets = [newSet("My set", items)];
      const loaded = { ...defaults(), ...rest };
      // Older versions could leave a removed pose behind.
      for (const set of loaded.sets) set.items = set.items.filter(item => POSES[item.poseId] && !item.removed);
      return loaded;
    }
  } catch (error) {
    console.warn("Could not read the saved sets. Using the original list.", error);
  }
  return defaults();
}

function save() {
  // A new set is not stored until it has a pose, in case the app is closed before then.
  const sets = state.sets.filter(set => set !== editing || !editingIsNew || set.items.length);
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, sets }));
}

let state = load();
let editing = null; // the set open on the Build screen
let editingIsNew = false;
let openIndex = null;
let category = 0; // body area open under Add poses
let minutes = 0; // time picked on the Pick a Set screen. 0 means the full set.

// ---------- Turn the routine into a list of timed steps ----------

function buildSteps({ items, preview, switchTime }) {
  const steps = [];
  items.forEach((item, itemIndex) => {
    if (!item.on) return;
    const sides = POSES[item.poseId].base
      ? ["left", "right"].map(side => ({ side, seconds: item[side] }))
      : [{ side: null, seconds: item.seconds }];
    let first = true;
    for (let set = 1; set <= item.sets; set++) {
      for (const { side, seconds } of sides) {
        if (!seconds) continue;
        const shared = { itemIndex, poseId: item.poseId, side, set, sets: item.sets };
        steps.push({ ...shared, type: "preview", first, seconds: first ? preview : switchTime });
        steps.push({ ...shared, type: "hold", seconds });
        first = false;
      }
    }
  });
  return steps;
}

const totalSeconds = steps => steps.reduce((sum, step) => sum + step.seconds, 0);
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const stepsFor = items => buildSteps({ ...state, items });

function summarize(items) {
  const steps = stepsFor(items);
  const count = new Set(steps.map(step => step.itemIndex)).size;
  if (!count) return "No poses yet";
  return `${count} ${count === 1 ? "pose" : "poses"}, about ${Math.max(1, Math.round(totalSeconds(steps) / 60))} min`;
}

// Switched on, with some time to hold it.
const isUsed = item => item.on && (POSES[item.poseId].base ? item.left + item.right : item.seconds) > 0;

// "left" or "right" when a pose is set to one side only.
function onlySide({ poseId, left, right }) {
  if (!POSES[poseId].base || !left === !right) return null;
  return left ? "left" : "right";
}

// Pick poses that fit the time limit. Takes one pose from each body area in turn, so a
// short session stays balanced, then puts them back in the set's own order. A left side
// and right side that were split are picked together, so neither side is missed.
function shorten(items, limitMinutes) {
  const cost = unit => totalSeconds(stepsFor(unit));
  const usable = items.filter(item => cost([item]) > 0);
  let left = limitMinutes * 60;
  if (!limitMinutes || cost(usable) <= left) return usable;

  const units = []; // each is one pose, or a split pair
  for (const item of usable) {
    const side = onlySide(item);
    const mate = side && units.find(unit => unit.length === 1 && unit[0].poseId === item.poseId
      && onlySide(unit[0]) && onlySide(unit[0]) !== side);
    if (mate) mate.push(item);
    else units.push([item]);
  }
  const groups = CATEGORIES.map(({ poses }) => units.filter(([item]) => poses.includes(item.poseId)));
  const picked = new Set();
  let added = true;
  while (added) {
    added = false;
    for (const group of groups) {
      const unit = group.find(unit => !picked.has(unit) && cost(unit) <= left);
      if (!unit) continue;
      picked.add(unit);
      left -= cost(unit);
      added = true;
    }
  }
  // If every pose is longer than the limit, use the shortest one.
  if (!picked.size) picked.add(units.reduce((a, b) => (cost(b) < cost(a) ? b : a)));
  const chosen = [...picked].flat();
  return usable.filter(item => chosen.includes(item));
}

// ---------- History ----------

const HISTORY_DAYS = 30;

function dayKey(date) {
  const pad = number => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function historyText() {
  const today = new Date();
  let count = 0;
  for (let ago = 0; ago < HISTORY_DAYS; ago++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ago);
    if (state.history.includes(dayKey(day))) count++;
  }
  return `${count} of the last ${HISTORY_DAYS} days`;
}

function recordWorkout() {
  if (!state.recordActivity) {
    $("doneNote").textContent = "Record activity is off, so this session was not counted.";
    return;
  }
  const today = dayKey(new Date());
  if (!state.history.includes(today)) state.history.push(today);
  save();
  $("doneNote").textContent = `You stretched on ${historyText()}.`;
}

// The home screen's row of days, ending with today.
function renderWeek() {
  const today = new Date();
  $("weekDays").innerHTML = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6 + i);
    const done = state.history.includes(dayKey(day));
    const name = day.toLocaleDateString("en-US", { weekday: "long" });
    return `<span role="img" class="${done ? "hit" : ""} ${i === 6 ? "now" : ""}" aria-label="${name}${done ? ", stretched" : ""}">${name[0]}</span>`;
  }).join("");
}

let shownMonth = null; // first day of the month on the Activity screen

function showHistory() {
  const today = new Date();
  shownMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  $("historyText").innerHTML = historyText().replace(/^\d+/, "<strong>$&</strong>");
  renderMonth();
  show("history");
}

function changeMonth(by) {
  shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + by, 1);
  renderMonth();
}

function renderMonth() {
  const [year, month] = [shownMonth.getFullYear(), shownMonth.getMonth()];
  const today = dayKey(new Date());
  $("monthName").textContent = shownMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  $("monthNext").disabled = dayKey(new Date(year, month + 1, 1)) > today;

  const names = ["S", "M", "T", "W", "T", "F", "S"].map(name => `<small>${name}</small>`);
  const blanks = Array(shownMonth.getDay()).fill("<span></span>");
  const days = Array.from({ length: new Date(year, month + 1, 0).getDate() }, (_, i) => {
    const key = dayKey(new Date(year, month, i + 1));
    const done = state.history.includes(key);
    return `<span class="day ${done ? "done" : ""} ${key === today ? "today" : ""}" ${done ? `aria-label="${i + 1}, stretched"` : ""}>${i + 1}</span>`;
  });
  $("days").innerHTML = [...names, ...blanks, ...days].join("");
}

// ---------- Home and Pick a Set ----------

function showHome() {
  renderWeek();
  show("home");
}

function showChoose() {
  renderChoose();
  show("choose");
}

function renderChoose() {
  markPressed("lengths", button => Number(button.dataset.minutes) === minutes);
  $("noSets").hidden = state.sets.length > 0;
  $("setList").replaceChildren(...state.sets.map(renderChoice));
  renderStyles();
}

function renderChoice(set) {
  const items = shorten(set.items, minutes);
  const li = document.createElement("li");
  const picture = items.length ? drawPose(items[0].poseId, shownSide(items[0])) : "";
  li.innerHTML = `<div class="thumb">${picture}</div>
    <div class="label"><h2></h2><p></p><button class="edit-set">Edit</button></div>
    <button class="start-set primary"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 1l13 7-13 7z"/></svg></button>`;
  li.querySelector("h2").textContent = set.name;
  li.querySelector("p").textContent = [summarize(items), set.difficulty].filter(Boolean).join(", ");
  const [edit, start] = li.querySelectorAll("button");
  edit.setAttribute("aria-label", `Edit ${set.name}`);
  edit.onclick = () => openBuilder(set);
  start.setAttribute("aria-label", `Start ${set.name}`);
  start.disabled = items.length === 0;
  start.onclick = () => startWorkout(items);
  return li;
}

// ---------- Yoga styles ----------

let openStyle = null; // the style shown on its own screen

// A style can name one side for a pose. The other side then gets 0 seconds, which skips it.
const styleItems = style => style.poses.map(([poseId, seconds, side]) => {
  const item = newItem(poseId, seconds);
  if (side) item[side === "left" ? "right" : "left"] = 0;
  return item;
});

function renderStyles() {
  for (const card of document.querySelectorAll(".styleCard")) card.remove();
  $("newSet").before(...STYLES.map(style => {
    const card = document.createElement("button");
    card.className = "styleCard";
    card.style.setProperty("--light", style.colors[0]);
    card.style.setProperty("--deep-end", style.colors[1]);
    card.innerHTML = `${drawPose(style.cover, POSES[style.cover].base)}<span class="styleLabel"><strong>${style.name}</strong><small>${summarize(styleItems(style))}</small></span>`;
    card.onclick = () => showStyle(style);
    return card;
  }));
}

function showStyle(style) {
  openStyle = style;
  const items = styleItems(style);
  const cover = document.querySelector(".cover");
  cover.style.setProperty("--light", style.colors[0]);
  cover.style.setProperty("--deep-end", style.colors[1]);
  $("styleName").textContent = style.name;
  $("styleAbout").textContent = style.about;
  $("styleTime").textContent = summarize(items);
  $("stylePicture").innerHTML = drawPose(style.cover, POSES[style.cover].base);
  $("stylePoses").innerHTML = items.map(item =>
    `<li><div class="thumb">${drawPose(item.poseId, shownSide(item))}</div><div class="label"><strong>${POSES[item.poseId].name}</strong><small>${describe(item)}</small></div></li>`).join("");
  show("style");
}

// Add a number to a name that is already taken.
function freeName(wanted) {
  let name = wanted;
  for (let number = 2; state.sets.some(set => set.name === name); number++) name = `${wanted} ${number}`;
  return name;
}

// The copy is an ordinary set, so it opens in Build a Set, ready to change.
function copyStyle() {
  const set = newSet(freeName(openStyle.name), styleItems(openStyle));
  state.sets.push(set);
  save();
  openBuilder(set);
}

function markPressed(groupId, isPressed) {
  for (const button of $(groupId).children) button.setAttribute("aria-pressed", isPressed(button));
}

// ---------- Build a Set ----------

function openBuilder(set) {
  editingIsNew = !set;
  if (!set) {
    let number = state.sets.length + 1;
    while (state.sets.some(other => other.name === `My set ${number}`)) number++;
    set = newSet(`My set ${number}`);
    state.sets.push(set);
  }
  editing = set;
  openIndex = null;
  stopRenaming();
  $("difficulty").value = set.difficulty;
  renderSet();
  show("build", () => showTab(set.items.length ? "set" : "add"));
}

// Edits are saved as they are made. This only tidies up on the way out.
function finishEditing() {
  // A new set that never got any poses is not worth keeping.
  if (editingIsNew && !editing.items.length) removeSet(editing);
  save();
}

// The title turns into a text box while it is being renamed.
function startRenaming() {
  $("setName").value = editing.name;
  showRenaming(true);
  $("setName").select();
}

function stopRenaming() {
  $("setTitle").textContent = editing.name;
  showRenaming(false);
}

function showRenaming(on) {
  $("setName").hidden = !on;
  $("setTitle").hidden = on;
  $("rename").hidden = on;
}

function removeSet(set) {
  state.sets = state.sets.filter(other => other !== set);
}

// The side to draw for a pose in a set. A pose done on one side only shows that side.
const shownSide = item => onlySide(item) ?? POSES[item.poseId].base;

function describe(item) {
  if (!item.on) return "Off";
  if (!isUsed(item)) return "No time set";
  const { left, right } = item;
  let time = `${item.seconds}s`;
  if (POSES[item.poseId].base) {
    if (left === right) time = `${left}s each side`;
    else if (!left) time = `Right side, ${right}s`;
    else if (!right) time = `Left side, ${left}s`;
    else time = `Left ${left}s, right ${right}s`;
  }
  return item.sets > 1 ? `${item.sets} sets, ${time}` : time;
}

function updateSummary() {
  $("buildSummary").textContent = summarize(editing.items);
  $("tabSet").textContent = `Poses (${editing.items.filter(isUsed).length})`;
}

function renderSet() {
  updateSummary();
  $("emptySet").hidden = editing.items.length > 0;
  $("dragHint").hidden = editing.items.length < 2;
  $("routine").replaceChildren(...editing.items.map(renderItem));
}

const PLAY_ICON = `<svg class="playIcon" viewBox="0 0 24 24" aria-hidden="true"><path class="playShape" d="M7 4v16l13-8z"/><path class="stopShape" d="M6 6h12v12H6z"/></svg>`;
let stopPlaying = null;

// Play the drawing in the same tile as the button. Tapping again stops it. One plays at a time.
function togglePlay(button) {
  const wasPlaying = button.classList.contains("playing");
  stopPlaying?.();
  if (wasPlaying) return;
  button.classList.add("playing");
  stopPlaying = animatePose(button.closest("li").querySelector(".pose"), button.dataset.play, button.dataset.side || undefined, {
    onEnd: () => { button.classList.remove("playing"); stopPlaying = null; },
  });
}

function renderLibrary() {
  $("categories").innerHTML = CATEGORIES.map(({ name }, i) =>
    `<button data-category="${i}" aria-pressed="${i === category}">${name}</button>`).join("");
  $("library").innerHTML = CATEGORIES[category].poses.map(id => {
    const { name, base } = POSES[id];
    return `<li data-pose="${id}">
      <div class="preview">${drawPose(id, base)}<button class="play" data-play="${id}" data-side="${base ?? ""}" aria-label="Play ${name}">${PLAY_ICON}</button></div>
      <strong>${name}</strong>
      <div class="stepper"><button data-remove="${id}" aria-label="Remove one ${name}">−</button><output></output><button data-add="${id}" aria-label="Add one ${name}">+</button></div></li>`;
  }).join("");
  updateCounts();
}

function updateCounts() {
  for (const li of $("library").children) {
    const count = editing.items.filter(item => item.poseId === li.dataset.pose).length;
    li.className = count ? "added" : "";
    li.querySelector("output").textContent = count;
    li.querySelector("[data-remove]").disabled = count === 0;
  }
}

function showTab(tab) {
  $("setView").hidden = tab !== "set";
  $("addView").hidden = tab !== "add";
  $("tabSet").setAttribute("aria-pressed", tab === "set");
  $("tabAdd").setAttribute("aria-pressed", tab === "add");
  if (tab === "add") renderLibrary();
  scrollTo(0, 0);
}

function renderItem(item, index) {
  const pose = POSES[item.poseId];
  const li = document.createElement("li");
  li.className = `${item.on ? "" : "off"} ${openIndex === index ? "expanded" : ""}`;
  li.dataset.index = index;
  li.innerHTML = `
    <button class="tile open" aria-expanded="${openIndex === index}">
      ${drawPose(item.poseId, shownSide(item))}
      <span class="label"><strong>${index + 1}. ${pose.name}</strong><small></small></span>
    </button>`;
  const small = li.querySelector("small");
  small.textContent = describe(item);
  li.querySelector(".open").onclick = () => {
    openIndex = openIndex === index ? null : index;
    renderSet();
  };
  if (openIndex === index) {
    li.insertAdjacentHTML("beforeend", `<div class="tileButtons">
      <button class="play" data-play="${item.poseId}" data-side="${shownSide(item) ?? ""}" aria-label="Play ${pose.name}">${PLAY_ICON}</button>
      <button class="copy" aria-label="Duplicate ${pose.name}" title="Duplicate"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 9h11v11H9zM15 9V4H4v11h5"/></svg></button>
      <button class="close" aria-label="Close ${pose.name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>`);
    li.querySelector(".play").onclick = event => togglePlay(event.currentTarget);
    li.querySelector(".copy").onclick = () => replaceItem(index, item, { ...item });
    li.querySelector(".close").onclick = li.querySelector(".open").onclick;
    li.append(renderEditor(item, index, small));
  }
  return li;
}

// Put one or more poses where one was. Used to duplicate a pose and to split its sides.
function replaceItem(index, ...items) {
  editing.items.splice(index, 1, ...items);
  save();
  renderSet();
}

function renderEditor(item, index, small) {
  const box = document.createElement("div");
  box.className = "edit";
  const numberField = (label, key, min, max) =>
    `<label>${label}<input type="number" inputmode="numeric" data-key="${key}" min="${min}" max="${max}" value="${item[key]}"></label>`;
  const twoSided = POSES[item.poseId].base;
  const side = onlySide(item);
  const left = side === "right" ? "" : numberField("Left sec", "left", 0, 600);
  const right = side === "left" ? "" : numberField("Right sec", "right", 0, 600);
  box.innerHTML = `
    <div class="fields">
      ${twoSided ? left + right : numberField("Seconds", "seconds", 5, 600)}
      ${numberField("Sets", "sets", 1, 10)}
      <label>Include<input class="include" type="checkbox" ${item.on ? "checked" : ""}></label>
    </div>
    ${twoSided ? `<button class="sides">${side ? "Do both sides here" : "Split left and right"}</button>` : ""}`;

  if (twoSided) box.querySelector(".sides").onclick = () => {
    const seconds = item.left || item.right || 30;
    if (side) replaceItem(index, { ...item, left: seconds, right: seconds });
    else replaceItem(index, { ...item, left: item.left || seconds, right: 0 }, { ...item, left: 0, right: item.right || seconds });
  };
  box.querySelector(".include").onchange = event => {
    item.on = event.target.checked;
    save();
    renderSet();
  };
  box.querySelectorAll("[data-key]").forEach(input => {
    input.onchange = () => {
      item[input.dataset.key] = readNumber(input);
      save();
      if (twoSided && !item[input.dataset.key]) return renderSet(); // now one side only
      small.textContent = describe(item);
      updateSummary();
    };
  });
  return box;
}

// Reorder by dragging. A mouse drags right away. A finger has to hold first, so that a
// normal swipe still scrolls the page.
function setUpDragging() {
  const list = $("routine");
  const HOLD_MS = 300;
  let press = null; // { li, x, y, timer, dragging, lastOver }

  function begin() {
    press.dragging = true;
    press.li.classList.add("dragging");
    navigator.vibrate?.(15);
    requestAnimationFrame(scrollNearEdge);
  }

  function moveToPointer() {
    const over = document.elementFromPoint(press.x, press.y)?.closest("#routine > li");
    if (over === press.lastOver) return; // still on the same tile, so do not swap back
    press.lastOver = over;
    if (!over || over === press.li) return;
    const tiles = [...list.children];
    if (tiles.indexOf(press.li) < tiles.indexOf(over)) over.after(press.li);
    else over.before(press.li);
  }

  function scrollNearEdge() {
    if (!press?.dragging) return;
    const bottom = innerHeight - $("nav").offsetHeight;
    const speed = press.y < 110 ? -6 : press.y > bottom - 60 ? 6 : 0;
    if (speed) {
      scrollBy(0, speed);
      moveToPointer();
    }
    requestAnimationFrame(scrollNearEdge);
  }

  function end() {
    if (!press) return;
    clearTimeout(press.timer);
    const { dragging } = press;
    press = null;
    if (!dragging) return;
    const openItem = editing.items[openIndex];
    editing.items = [...list.children].map(li => editing.items[li.dataset.index]);
    openIndex = openItem ? editing.items.indexOf(openItem) : null;
    save();
    renderSet();
  }

  list.addEventListener("pointerdown", event => {
    const li = event.target.closest(".open")?.parentElement;
    if (!li || event.button || press) return;
    press = { li, x: event.clientX, y: event.clientY, lastOver: li };
    if (event.pointerType !== "mouse") press.timer = setTimeout(begin, HOLD_MS);
  });
  document.addEventListener("pointermove", event => {
    if (!press) return;
    const moved = Math.hypot(event.clientX - press.x, event.clientY - press.y);
    if (!press.dragging) {
      if (moved < 6) return;
      if (event.pointerType !== "mouse") return end(); // a swipe, so let the page scroll
      begin();
    }
    press.x = event.clientX;
    press.y = event.clientY;
    moveToPointer();
  });
  document.addEventListener("pointerup", end);
  document.addEventListener("pointercancel", end);
  // Stop the page from scrolling, and the phone's long-press menu, during a drag.
  document.addEventListener("touchmove", event => { if (press?.dragging) event.preventDefault(); }, { passive: false });
  list.addEventListener("contextmenu", event => event.preventDefault());
}

// Keep a typed number inside the field's limits and show the corrected value.
function readNumber(input) {
  const value = Math.round(Number(input.value)) || 0;
  input.value = Math.min(Number(input.max), Math.max(Number(input.min), value));
  return Number(input.value);
}

function setUpScreens() {
  // A time on the home screen opens Pick a Set with that time already chosen.
  $("homeCards").onclick = event => {
    const card = event.target.closest("[data-minutes]");
    if (!card) return;
    minutes = Number(card.dataset.minutes);
    showChoose();
  };
  $("toBuild").onclick = () => openBuilder();
  $("nav").onclick = event => {
    const target = event.target.closest("[data-go]")?.dataset.go;
    if (!target || !$(target).hidden) return; // already there
    leaveScreen();
    if (target === "home") showHome();
    if (target === "choose") showChoose();
    if (target === "build") openBuilder();
    if (target === "history") showHistory();
    if (target === "settings") show("settings");
  };
  $("newSet").onclick = () => openBuilder();
  $("styleBack").onclick = showChoose;
  $("styleStart").onclick = () => startWorkout(styleItems(openStyle));
  $("styleCopy").onclick = copyStyle;
  $("lengths").onclick = event => {
    if (!event.target.dataset.minutes) return;
    minutes = Number(event.target.dataset.minutes);
    renderChoose();
  };
  // While renaming, Save keeps the new name and stays here. Otherwise it closes the set.
  $("buildDone").onclick = () => {
    if (!$("setName").hidden) return stopRenaming();
    finishEditing();
    showChoose();
  };
  $("rename").onclick = startRenaming;
  $("setName").onkeydown = event => { if (event.key === "Enter") stopRenaming(); };
  $("setName").onblur = event => { if (event.relatedTarget !== $("buildDone")) stopRenaming(); };
  $("setName").oninput = () => { editing.name = $("setName").value.trim() || "Untitled set"; save(); };
  $("difficulty").onchange = () => { editing.difficulty = $("difficulty").value; save(); };
  $("deleteSet").onclick = () => {
    if (!confirm(`Delete "${editing.name}"?`)) return;
    removeSet(editing);
    save();
    showChoose();
  };
  $("tabSet").onclick = () => fade(() => showTab("set"));
  $("tabAdd").onclick = () => fade(() => showTab("add"));
  $("categories").onclick = event => {
    if (!event.target.dataset.category) return;
    category = Number(event.target.dataset.category);
    fade(renderLibrary);
  };
  $("library").onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    const { play, add, remove } = button.dataset;
    if (play) return togglePlay(button);
    if (add) editing.items.push(newItem(add, add === "relaxation" ? 120 : 30));
    if (remove) editing.items.splice(editing.items.findLastIndex(item => item.poseId === remove), 1);
    openIndex = null;
    save();
    renderSet();
    updateCounts();
  };
  $("clear").onclick = () => {
    if (!confirm("Remove every pose from your set?")) return;
    editing.items = [];
    openIndex = null;
    save();
    renderSet();
    showTab("add");
  };
  for (const key of ["preview", "switchTime"]) {
    $(key).onchange = () => { state[key] = readNumber($(key)); save(); };
  }
  $("voice").onchange = () => { state.voice = $("voice").checked; save(); showSettings(); };
  $("voiceName").onchange = () => { state.voiceName = $("voiceName").value; save(); testVoice(); };
  $("voiceSpeed").onchange = () => { state.voiceSpeed = Number($("voiceSpeed").value); save(); testVoice(); };
  $("music").onchange = () => { setMusic($("music").checked); sampleMusic(); };
  $("musicVolume").oninput = () => { state.musicVolume = Number($("musicVolume").value); save(); sampleMusic(); };
  $("recordActivity").onchange = () => { state.recordActivity = $("recordActivity").checked; save(); };
  $("playerMusic").onclick = () => setMusic(!state.music);
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = showVoices; // the list can load late
  $("testSound").onclick = testVoice;
  $("reset").onclick = () => {
    if (!confirm("Replace the poses in this set with the original list? Your settings stay the same.")) return;
    editing.items = originalItems();
    openIndex = null;
    save();
    renderSet();
  };
  setUpDragging();
  setUpCopying();
  $("monthBack").onclick = () => changeMonth(-1);
  $("monthNext").onclick = () => changeMonth(1);
  showSettings();
  showHome();
}

function showSettings() {
  $("preview").value = state.preview;
  $("switchTime").value = state.switchTime;
  $("voice").checked = state.voice;
  $("voiceSpeed").value = state.voiceSpeed;
  for (const id of ["voiceName", "voiceSpeed", "testSound"]) $(id).disabled = !state.voice;
  $("music").checked = state.music;
  $("recordActivity").checked = state.recordActivity;
  $("musicVolume").value = state.musicVolume;
  $("musicVolume").disabled = !state.music;
  $("playerMusic").setAttribute("aria-pressed", state.music);
  showVoices();
}

// Macs include joke voices and robotic ones. Leave those out of the list.
const SKIPPED_VOICES = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Fred|Good News|Jester|Junior|Kathy|Organ|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/;

function voices() {
  const all = window.speechSynthesis?.getVoices() ?? [];
  return all.filter(voice => /^en\b/i.test(voice.lang.replace("_", "-")) && !SKIPPED_VOICES.test(voice.name));
}

function showVoices() {
  const options = voices().map(({ name, lang, localService }) => {
    const accent = lang.replace("_", "-").split("-")[1];
    const label = /\(|US|UK/.test(name) || !accent ? name : `${name} (${accent})`;
    return new Option(localService ? label : `${label}, online`, name);
  });
  $("voiceName").replaceChildren(new Option("Device default", ""), ...options);
  $("voiceName").value = state.voiceName;
  if ($("voiceName").selectedIndex < 0) $("voiceName").value = ""; // chosen on another device
}

function testVoice() {
  unlockSound();
  say("Next, child's pose. Sit back on your heels, arms long, forehead down.");
}

// ---------- Copy sets to another device ----------

// A code looks like MEOWGA2-Everyday.20stretch-1abc45d30.0x2-k3f: the start, then a name and
// its poses for each set, then three check letters. In the poses part, the first digit is the
// difficulty and each letter is a pose. After a pose comes only what differs from 30 seconds
// on both sides, 1 set, switched on: "45" is the time, "30.0" is left and right, "x2" is two
// sets, and "o" is off. Only letters, digits, dots and dashes, so a message cannot change it.
const CODE_START = "MEOWGA2-";
const POSE_LETTERS = "abcdefghijklmnpqrstuvwyzABCDEFGHIJKLMNOPQRSTUVWXY"; // no o or x. Z starts a second round
const DIFFICULTIES = ["", "Easy", "Medium", "Hard"];

function poseToCode(poseId) {
  const place = POSE_ORDER.indexOf(poseId);
  if (place < 0) throw new Error(`${poseId} is missing from POSE_ORDER`);
  return place < POSE_LETTERS.length ? POSE_LETTERS[place] : `Z${POSE_LETTERS[place - POSE_LETTERS.length]}`;
}

function itemToCode({ poseId, on, seconds, left = seconds, right = seconds, sets }) {
  if (!POSES[poseId].base) left = right = seconds;
  const time = left !== right ? `${left}.${right}` : left === 30 ? "" : left;
  return `${poseToCode(poseId)}${time}${sets > 1 ? `x${sets}` : ""}${on ? "" : "o"}`;
}

// Letters and digits stay as they are. Anything else becomes a dot and two hex digits per byte.
const nameToCode = name => Array.from(new TextEncoder().encode(name), byte => {
  const letter = String.fromCharCode(byte);
  return /[A-Za-z0-9]/.test(letter) ? letter : `.${byte.toString(16).padStart(2, "0")}`;
}).join("");

function checkLetters(text) {
  let sum = 0;
  for (const letter of text) sum = (sum * 31 + letter.charCodeAt(0)) % 46649;
  return sum.toString(36).padStart(3, "0");
}

function setsToCode(sets) {
  const parts = sets.map(({ name, difficulty, items }) =>
    `${nameToCode(name)}-${Math.max(0, DIFFICULTIES.indexOf(difficulty))}${items.map(itemToCode).join("")}`);
  const code = CODE_START + parts.join("-");
  return `${code}-${checkLetters(code)}`;
}

function wholeNumber(value, min, max) {
  if (!Number.isInteger(value) || value < min || value > max) throw new Error("bad number");
  return value;
}

function codeToItem([, letters, time, right, sets, off]) {
  const place = POSE_LETTERS.indexOf(letters.at(-1)) + (letters.length > 1 ? POSE_LETTERS.length : 0);
  if (!POSE_ORDER[place]) throw new Error("newer");
  const item = newItem(POSE_ORDER[place], wholeNumber(Number(time ?? 30), 0, 600));
  if (right) item.right = wholeNumber(Number(right), 0, 600);
  item.seconds ||= item.right || 30;
  item.sets = wholeNumber(Number(sets ?? 1), 1, 10);
  item.on = !off;
  return item;
}

// Throws an error if the code is damaged or incomplete.
function codeToSets(text) {
  const code = text.replace(/\s/g, "");
  if (code.startsWith("MEOWGA1.")) return oldCodeToSets(code);
  const end = code.lastIndexOf("-");
  if (!code.startsWith(CODE_START) || checkLetters(code.slice(0, end)) !== code.slice(end + 1)) throw new Error("damaged");
  const parts = code.slice(CODE_START.length, end).split("-");
  const sets = [];
  for (let i = 0; i + 1 < parts.length; i += 2) {
    const poses = parts[i + 1].slice(1);
    const found = [...poses.matchAll(/(Z?[a-np-wyzA-Y])(?:(\d+)(?:\.(\d+))?)?(?:x(\d+))?(o)?/g)];
    if (found.map(match => match[0]).join("") !== poses) throw new Error("damaged");
    sets.push({
      name: decodeURIComponent(parts[i].replaceAll(".", "%")) || "Untitled set",
      difficulty: DIFFICULTIES[parts[i + 1][0]] ?? "",
      items: found.map(codeToItem),
    });
  }
  return sets;
}

// Codes copied before the short ones, which start with MEOWGA1.
function oldCodeToSets(code) {
  const bytes = Uint8Array.from(atob(code.slice(8)), letter => letter.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes)).map(([name, difficulty, items]) => ({
    name: String(name).trim().slice(0, 50) || "Untitled set",
    difficulty: DIFFICULTIES.includes(difficulty) ? difficulty : "",
    items: items.filter(([poseId]) => Object.hasOwn(POSES, poseId)).map(([poseId, on, seconds, left, right, sets]) => ({
      poseId, on: Boolean(on), seconds: wholeNumber(seconds, 0, 600), left: wholeNumber(left, 0, 600),
      right: wholeNumber(right, 0, 600), sets: wholeNumber(sets, 1, 10),
    })),
  }));
}

// Sets already here are kept. Exact copies are skipped, and a taken name gets a number.
// The one exception is the starting set: if it was never changed, the copied one replaces it.
function addSets(incoming) {
  const same = (a, b) => setsToCode([a]) === setsToCode([b]);
  const [starter] = defaults().sets;
  let added = 0;
  for (const set of incoming) {
    if (state.sets.some(other => same(other, set))) continue;
    const at = state.sets.findIndex(other => other.name === set.name && same(other, starter));
    if (at >= 0) state.sets[at] = set;
    else state.sets.push({ ...set, name: freeName(set.name) });
    added++;
  }
  save();
  return added;
}

function setUpCopying() {
  const box = $("setCode");
  const openBox = (text, adding) => {
    box.hidden = false;
    box.readOnly = !adding;
    box.value = text;
    $("addCode").hidden = !adding;
    box.focus();
    box.select();
  };
  $("copySets").onclick = async () => {
    const code = setsToCode(state.sets);
    $("addCode").hidden = box.hidden = true;
    try {
      await navigator.clipboard.writeText(code);
      $("copyNote").textContent = "Copied. Send it to your other device, then tap Add copied sets there.";
    } catch {
      openBox(code, false);
      $("copyNote").textContent = "Copy all of this text and send it to your other device.";
    }
  };
  $("pasteSets").onclick = () => {
    openBox("", true);
    $("copyNote").textContent = "Paste the copied text here, then tap Add.";
  };
  $("addCode").onclick = () => {
    try {
      const added = addSets(codeToSets(box.value));
      $("copyNote").textContent = added ? `Added ${added} ${added === 1 ? "set" : "sets"}. See Workout.` : "You already have these sets.";
      $("addCode").hidden = box.hidden = true;
    } catch (error) {
      $("copyNote").textContent = error.message === "newer"
        ? "These sets have a pose this version does not know yet. Close the app, open it again, and retry."
        : "That text is not complete. Copy it again and paste all of it.";
    }
  };
}

// ---------- Sound and screen ----------

let audio = null;

// Phones only allow sound after a tap, so this runs from the Start button.
function unlockSound() {
  audio ??= new AudioContext();
  audio.resume();
}

function beep(frequency = 660, length = 0.15) {
  if (!audio) return;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.frequency.value = frequency;
  volume.gain.setValueAtTime(0.4, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + length);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + length);
}

let speaking = null; // the latest thing said
let readingCue = false; // true while a pose's instructions are being read

function say(text, isCue = false) {
  readingCue = false;
  if (!state.voice || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  const voice = voices().find(voice => voice.name === state.voiceName);
  if (voice) speech.voice = voice;
  speech.lang = voice?.lang ?? "en-US";
  speech.rate = state.voiceSpeed;
  // Turn the music down while the voice is talking.
  speech.onstart = () => setMusicLevel(0.35);
  speech.onend = speech.onerror = () => {
    if (speech !== speaking) return; // cut off by something newer
    readingCue = false;
    setMusicLevel(1);
  };
  speaking = speech;
  readingCue = isCue;
  speechSynthesis.speak(speech);
}

// Calm background music, made in code so there are no audio files to load. Each chord
// fades in and out slowly and overlaps the next, with a few soft bell notes on top.
const CHORDS = [ // notes in Hz
  [130.81, 196.0, 261.63, 329.63], // C
  [110.0, 164.81, 220.0, 329.63], // A minor
  [87.31, 174.61, 220.0, 349.23], // F
  [98.0, 196.0, 246.94, 293.66], // G
];
const BELLS = [523.25, 587.33, 659.25, 783.99, 880.0];
const CHORD_SECONDS = 8;
let music = null; // { out, timer, chord } while playing
let sampleTimer = null; // set while Settings plays a short sample

function playNote(frequency, start, attack, length, loudness) {
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = "triangle";
  tone.frequency.value = frequency;
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(loudness, start + attack);
  volume.gain.linearRampToValueAtTime(0, start + length);
  tone.connect(volume).connect(music.out);
  tone.start(start);
  tone.stop(start + length);
}

function playChord() {
  const now = audio.currentTime + 0.05;
  for (const note of CHORDS[music.chord % CHORDS.length]) playNote(note, now, 3, CHORD_SECONDS + 3, 0.12);
  for (const delay of [1.5, 4, 6]) {
    if (Math.random() < 0.6) playNote(BELLS[Math.floor(Math.random() * BELLS.length)], now + delay, 0.05, 3, 0.05);
  }
  music.chord++;
}

function setMusicLevel(part) {
  music?.out.gain.setTargetAtTime((state.musicVolume / 100) * part, audio.currentTime, 0.3);
}

// Start or stop the music to match what is going on.
function updateMusic() {
  const wanted = audio && state.music && (sampleTimer || (player && !player.paused));
  if (wanted && !music) {
    const out = audio.createGain();
    const soften = audio.createBiquadFilter(); // takes the edge off the high notes
    soften.frequency.value = 900;
    out.gain.value = 0;
    out.connect(soften).connect(audio.destination);
    music = { out, chord: 0, timer: setInterval(playChord, CHORD_SECONDS * 1000) };
    playChord();
    setMusicLevel(1);
  } else if (!wanted && music) {
    const { out, timer } = music;
    setMusicLevel(0);
    clearInterval(timer);
    music = null;
    setTimeout(() => out.disconnect(), 2000);
  }
}

function setMusic(on) {
  state.music = on;
  save();
  showSettings();
  updateMusic();
}

// Play a few seconds so a change in Settings can be heard.
function sampleMusic() {
  unlockSound();
  clearTimeout(sampleTimer);
  sampleTimer = setTimeout(stopSample, 8000);
  updateMusic();
  setMusicLevel(1);
}

function stopSample() {
  clearTimeout(sampleTimer);
  sampleTimer = null;
  updateMusic();
}

let wakeLock = null;

async function keepScreenOn() {
  try {
    const lock = await navigator.wakeLock.request("screen");
    if (!player) return lock.release(); // the workout ended while we were waiting
    wakeLock = lock;
    $("wakeWarning").hidden = true;
  } catch {
    $("wakeWarning").hidden = false;
  }
}

function letScreenSleep() {
  wakeLock?.release();
  wakeLock = null;
}

// ---------- Workout player ----------

let player = null; // { steps, index, endsAt, left, paused, lastSecond, timer }

// Run a change to the page as a short cross-fade. Older browsers switch right away.
function fade(change) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || document.hidden || !document.startViewTransition) return change();
  // A newer fade can cut this one short. The change itself still happens, so ignore that.
  document.startViewTransition(change).ready.catch(() => {});
}

// The phone's Back button. Each screen sits at a depth, and the browser's history is kept at
// the same depth, so Back always has somewhere to go. At home, Back leaves the app.
const DEPTH = { home: 0, choose: 1, history: 1, settings: 1, done: 1, style: 2, build: 2, player: 3 };
let shown = "home"; // the screen we are on
let moving = false; // true while we are moving through the history ourselves

const historyDepth = () => history.state?.depth ?? 0;
const wantedDepth = () => (player?.paused ? 2 : DEPTH[shown]);

function matchHistory() {
  if (moving) return; // runs again when the move ends
  const wanted = wantedDepth();
  for (let depth = historyDepth() + 1; depth <= wanted; depth++) history.pushState({ depth }, "");
  if (historyDepth() > wanted) {
    moving = true;
    history.go(wanted - historyDepth());
  }
}

// During a workout, the first Back pauses and the second one ends it.
function goBack() {
  if (player) return player.paused ? stopWorkout("home") : setPaused(true);
  leaveScreen();
  if (shown === "style" || shown === "build") showChoose();
  else showHome();
}

addEventListener("popstate", () => {
  const ours = moving;
  moving = false;
  if (!ours && historyDepth() < wantedDepth()) goBack();
  matchHistory();
});

// Tidy up before moving to another screen.
function leaveScreen() {
  if (shown === "build") finishEditing();
  if (shown === "settings") {
    stopSample();
    window.speechSynthesis?.cancel();
  }
}

function show(screen, prepare = () => {}) {
  shown = screen;
  matchHistory();
  const change = () => {
    prepare();
    for (const id of ["home", "choose", "style", "build", "history", "settings", "player", "done"]) $(id).hidden = id !== screen;
    // No menu during a workout, so a stray tap cannot end it.
    $("nav").hidden = screen === "player";
    for (const button of $("nav").children) button.setAttribute("aria-pressed", button.dataset.go === (screen === "style" ? "choose" : screen));
    scrollTo(0, 0);
  };
  if ($(screen).hidden) fade(change);
  else change();
}

function startWorkout(items) {
  const steps = stepsFor(items);
  if (!steps.length || player) return; // a double tap must not start it twice
  unlockSound();
  $("pause").textContent = "Pause";
  player = { steps, paused: false, timer: setInterval(tick, 100) };
  show("player");
  keepScreenOn();
  updateMusic();
  goTo(0);
}

function stopWorkout(screen) {
  clearInterval(player.timer);
  player.stopPreview?.();
  player = null;
  letScreenSleep();
  updateMusic();
  if (screen === "done") return show("done");
  window.speechSynthesis?.cancel();
  showHome();
}

function goTo(index) {
  if (index >= player.steps.length) {
    beep(880, 0.6);
    say("Workout finished.");
    recordWorkout();
    return stopWorkout("done");
  }
  const step = player.steps[index];
  Object.assign(player, { index, left: step.seconds, lastSecond: null, endsAt: Date.now() + step.seconds * 1000 });
  showStep(step);
  announce(step);
  tick();
}

function showStep(step) {
  const { name } = POSES[step.poseId];
  const itemIndexes = [...new Set(player.steps.map(s => s.itemIndex))];
  $("position").textContent = `Pose ${itemIndexes.indexOf(step.itemIndex) + 1} of ${itemIndexes.length}`;
  $("phase").textContent = step.type === "hold" ? "Hold" : step.first ? "Next pose" : "Get ready";
  $("poseName").textContent = name;
  $("sideLabel").textContent = [
    step.side && `${step.side === "left" ? "Left" : "Right"} side`,
    step.sets > 1 && `Set ${step.set} of ${step.sets}`,
  ].filter(Boolean).join(", ");
  $("cue").textContent = poseCue(step.poseId, step.side);
  $("picture").innerHTML = drawPose(step.poseId, step.side);
  playPreview();
}

// The drawing moves during the preview, and stays still during the hold or when paused.
function playPreview() {
  player.stopPreview?.();
  player.stopPreview = null;
  const step = player.steps[player.index];
  if (player.paused || step.type !== "preview") return;
  player.stopPreview = animatePose($("picture").firstElementChild, step.poseId, step.side, { rounds: Infinity });
}

function announce(step) {
  if (step.type === "hold") {
    beep(880, 0.4);
  } else if (step.first) {
    say(`Next, ${POSES[step.poseId].name}. ${poseCue(step.poseId, step.side)}`, true);
  } else {
    say([step.side && `${step.side} side.`, step.sets > 1 && `Set ${step.set}.`].filter(Boolean).join(" "));
  }
}

function tick() {
  if (!player || player.paused) return;
  player.left = (player.endsAt - Date.now()) / 1000;
  if (player.left <= 0) return goTo(player.index + 1);

  const step = player.steps[player.index];
  $("ringLeft").style.strokeDasharray = `${100 * player.left / step.seconds} 100`;
  const second = Math.ceil(player.left);
  if (second === player.lastSecond) return;
  player.lastSecond = second;
  $("count").textContent = second;
  if (second <= 3) {
    beep();
    // Long instructions can still be going. Let them finish, and only beep the countdown.
    if (step.type === "preview" && !readingCue) say(String(second));
  }
  const total = totalSeconds(player.steps);
  const remaining = second + totalSeconds(player.steps.slice(player.index + 1));
  $("remaining").textContent = `${clock(remaining)} left`;
  $("progress").style.width = `${100 * (1 - remaining / total)}%`;
}

function setPaused(paused) {
  if (!player || player.paused === paused) return;
  player.paused = paused;
  if (paused) {
    player.left = Math.max(0, (player.endsAt - Date.now()) / 1000);
    window.speechSynthesis?.cancel();
  } else {
    player.endsAt = Date.now() + player.left * 1000;
    unlockSound();
  }
  $("pause").textContent = paused ? "Resume" : "Pause";
  playPreview();
  updateMusic();
  matchHistory();
}

// Skip goes to the next pose. Back restarts this pose, or goes to the previous one
// if this pose has only just started.
function skipPose() {
  const { steps, index } = player;
  const next = steps.findIndex((s, i) => i > index && s.itemIndex !== steps[index].itemIndex);
  setPaused(false);
  goTo(next === -1 ? steps.length : next);
}

function backPose() {
  const { steps, index, left } = player;
  const startOf = i => steps.findIndex(s => s.itemIndex === steps[i].itemIndex);
  const start = startOf(index);
  const justStarted = index === start && steps[index].seconds - left < 3;
  setPaused(false);
  goTo(justStarted && start > 0 ? startOf(start - 1) : start);
}

$("pause").onclick = () => setPaused(!player.paused);
$("skip").onclick = skipPose;
$("back").onclick = backPose;
$("end").onclick = () => stopWorkout("home");
$("home-again").onclick = showHome;

// Leaving the app pauses the workout. The phone also drops the screen lock then, so ask again on return.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopSample();
  else if (!$("home").hidden) renderWeek(); // it may be a new day
  if (!player) return;
  if (document.hidden) setPaused(true);
  else keepScreenOn();
});

// The Mac launcher opens the page with #phone, to preview it at the size of a Galaxy S24 FE.
// The phone's screen is 360 x 780. About 60 of that goes to the status and navigation bars.
if (location.hash === "#phone") {
  resizeTo(360 + outerWidth - innerWidth, 720 + outerHeight - innerHeight);
}

setUpScreens();
matchHistory();
