const $ = selector => document.querySelector(selector);
// The nine places of a page. ROWS in genai-kit/support.js draws the same map for visitors.
const PLACES = [
  ["Top of the page", "rectangle"],
  ["After the first quarter, left", "square"],
  ["After the first quarter, middle", "square"],
  ["After the first quarter, right", "rectangle"],
  ["Middle of the page", "rectangle"],
  ["After the third quarter, left", "rectangle"],
  ["After the third quarter, middle", "square"],
  ["After the third quarter, right", "square"],
  ["End of the page", "rectangle"],
];
const ROWS = [[1], [2, 3, 4], [5], [6, 7, 8], [9]];
// Name, title and colour. White text must stay readable on the colour.
const APPS = [
  ["portal", "Learning portal", "#2457e6"],
  ["python-visual", "Python", "#2b6cb0"],
  ["sql-visual", "SQL", "#b4460f"],
  ["mongo-visual", "MongoDB", "#0b7a4b"],
  ["fastapi-visual", "FastAPI", "#00757f"],
  ["queue-visual", "Queues and background jobs", "#a15c00"],
  ["python-concurrency-visual", "Python concurrency", "#6d3fe0"],
  ["ml-visual", "Machine learning", "#c81e74"],
  ["rag-visual", "RAG", "#0369a1"],
  ["agents-visual", "AI agents", "#9333c9"],
  ["multiagents-visual", "Multi-agent systems", "#4a7510"],
  ["agentic-visual", "Agentic AI patterns", "#8a5a2b"],
  ["system-visual", "System design", "#be123c"],
];
const editor = $("#editor"), adForm = $("#editor form"), donationForm = $("#donation form"), inviteForm = $("#invite form"), loginForm = $("#login form");
let ads = [], platform = "", editing = null, toastTimer;

const make = (tag, className, ...inside) => {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...inside);
  return node;
};
const button = (text, className, click) => Object.assign(make("button", className, text), { type: "button", onclick: click });
const platformName = app => app ? APPS.find(([name]) => name === app)[1] : "All platforms";
const paint = (node, app) => {
  node.style.setProperty("--s", APPS.find(([name]) => name === app)?.[2] || "#46536a");
  return node;
};
const SIZES = { square: "600 × 600", rectangle: "1200 × 400" };

function toast(text, bad = false) {
  $("#toast").textContent = text;
  $("#toast").classList.toggle("bad", bad);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $("#toast").textContent = ""; }, 6000);
}

function show(loggedIn) {
  $("#login").hidden = loggedIn;
  $("#panel").hidden = !loggedIn;
  if (!loggedIn) editor.close();
}

async function api(method, path, body) {
  const file = body instanceof Blob;
  const answer = await fetch("/v1" + path, {
    method,
    headers: body && !file ? { "Content-Type": "application/json" } : {},
    body: file || !body ? body : JSON.stringify(body),
  }).catch(() => { throw Error("The server did not answer. Try again."); });
  if (answer.status === 204) return null;
  const data = await answer.json().catch(() => null);
  if (answer.ok) return data;
  if (answer.status === 401) show(false);
  const detail = data?.detail;
  throw Error(Array.isArray(detail) ? detail.map(d => `${d.loc.at(-1)}: ${d.msg}`).join(". ") : detail || "The server did not answer. Try again.");
}

// Runs the work of a form once at a time and shows a problem next to its button.
const during = (form, work) => async event => {
  event.preventDefault();
  const save = form.querySelector("button:not([type])"), status = form.querySelector(".status");
  if (save.disabled) return;
  save.disabled = true;
  status.textContent = "";
  try { await work(); } catch (error) { status.textContent = error.message; } finally { save.disabled = false; }
};

function setImage(form, url) {
  const box = form.querySelector(".image"), picture = box.querySelector("img");
  box.dataset.url = url || "";
  if (url) picture.src = url; else picture.removeAttribute("src");
  picture.hidden = box.querySelector("button").hidden = !url;
  box.querySelector("input").value = "";
}

function fill(form, values) {
  for (const field of form.elements) {
    if (!field.name) continue;
    if (field.type === "checkbox") field.checked = values[field.name]; else field.value = values[field.name] ?? "";
  }
  const box = form.querySelector(".image");
  if (box) setImage(form, values[box.dataset.field]);
}

async function read(form) {
  const values = Object.fromEntries(new FormData(form)), box = form.querySelector(".image"), file = box?.querySelector("input").files[0];
  values.active = form.elements.active.checked;
  for (const name of ["app", "link_url", "email"]) if (name in values) values[name] ||= null;
  if (file) setImage(form, (await api("POST", "/images", file)).url);
  if (box) values[box.dataset.field] = box.dataset.url || null;
  return values;
}

const adsOn = (app, slot) => ads.filter(ad => ad.slot === slot && (!ad.app || ad.app === app));

function showHint() {
  const [, shape] = PLACES[adForm.elements.slot.value - 1];
  $("#image-hint").textContent = `(${shape}, for example ${SIZES[shape]}, up to 4 MB)`;
}

function edit(ad, slot = 1) {
  editing = ad?.id ?? null;
  $("#editor-title").textContent = ad ? "Edit ad" : "New ad";
  adForm.querySelector(".status").textContent = "";
  fill(adForm, ad || { app: platform, slot, active: true });
  showHint();
  editor.showModal();
}

function actions(ad) {
  const change = button("Edit", "plain", () => edit(ad));
  const remove = button("Delete", "plain delete", async () => {
    if (!confirm(`Delete "${ad.title}" from ${platformName(ad.app)}?`)) return;
    try { await api("DELETE", `/ads/${ad.id}`); toast("Ad deleted."); await loadAds(); } catch (error) { toast(error.message, true); }
  });
  change.setAttribute("aria-label", `Edit ${ad.title}`);
  remove.setAttribute("aria-label", `Delete ${ad.title}`);
  return make("div", "actions", change, remove);
}

const image = ad => Object.assign(new Image(), { src: ad.image_url, alt: "" });
const tags = (ad, name, ...more) => make("div", "tags", paint(make("span", "tag app", name), ad.app), ...more.map(text => make("span", "tag", text)), ...(ad.active ? [] : [make("span", "tag off", "Switched off")]));

function place(slot) {
  const [name, shape] = PLACES[slot - 1], here = adsOn(platform, slot), playing = here.filter(ad => ad.active).length;
  const box = make("article", `place ${shape}${here.length ? "" : " empty"}`, make("header", "", make("b", "", slot), `${shape[0].toUpperCase()}${shape.slice(1)}`, ...(here.length ? [] : [make("span", "", SIZES[shape])])));
  box.setAttribute("aria-label", `Place ${slot}, ${name}, ${shape}`);
  if (playing > 1) box.append(make("p", "", `${playing} ads take turns here.`));
  for (const ad of here) {
    const about = make("div", "", make("strong", "", ad.title), make("p", "", ad.text), tags(ad, ad.app ? `Only ${platformName(ad.app)}` : "All platforms"));
    box.append(make("div", ad.active ? "ad" : "ad off", ...(ad.image_url ? [image(ad)] : []), about, actions(ad)));
  }
  const add = button(here.length ? "+ Add another" : "+ Add ad", "plain", () => edit(null, slot));
  add.setAttribute("aria-label", `${add.textContent.slice(2)} to place ${slot}`);
  box.append(add);
  return box;
}

function draw() {
  $("#ad-count").textContent = ads.length || "";
  const list = $("#platforms"), { scrollTop, scrollLeft } = list;
  list.replaceChildren(...[["", "All platforms"], ...APPS].map(([app, title]) => {
    const full = PLACES.map((_, index) => adsOn(app, index + 1).some(ad => ad.active)), count = full.filter(Boolean).length;
    const choose = paint(button("", "", () => { platform = app; draw(); $("#platforms [aria-current]").focus({ preventScroll: true }); }), app);
    choose.append(make("span", "mini", ...full.map((on, index) => make("i", `${PLACES[index][1]}${on ? " full" : ""}`))), title, make("small", "", `${count} of ${PLACES.length}`));
    if (app === platform) {
      choose.setAttribute("aria-current", "true");
      $("#filled").replaceChildren(make("b", "", count), ` of ${PLACES.length} places filled`);
    }
    return choose;
  }));
  list.scrollTo(scrollLeft, scrollTop);
  paint($("#map"), platform);
  $("#platform-name").textContent = platformName(platform);
  $("#platform-note").textContent = platform ? "The page from top to bottom. Free places show your invitation to advertise." : "Ads here show on every platform. Free places show your invitation to advertise.";
  $("#places").replaceChildren(...ROWS.flatMap((row, index) => {
    const boxes = make("div", "places-row", ...row.map(place));
    if (row.length === 1) boxes.firstChild.classList.add("only");
    return index ? [make("div", "lesson", "Lesson"), boxes] : [boxes];
  }));
  const order = ["", ...APPS.map(([app]) => app)], sorted = [...ads].sort((a, b) => order.indexOf(a.app || "") - order.indexOf(b.app || "") || a.slot - b.slot);
  $("#list").replaceChildren(...(sorted.length ? sorted.map(ad => make("div", "item",
    ad.image_url ? image(ad) : make("div", "blank", "No image"),
    make("div", "", make("strong", "", ad.title), make("p", "", ad.text), tags(ad, platformName(ad.app), `${ad.slot}. ${PLACES[ad.slot - 1].join(", ")}`)),
    actions(ad))) : [make("p", "nothing", "No ads yet. Press “New ad” to add the first one.")]));
}

async function loadAds() {
  ads = await api("GET", "/ads");
  draw();
}

// What visitors sent: messages from advertisers, and donors.
async function loadReceived(path, count, list, nothing) {
  const received = await api("GET", path);
  $(count).textContent = received.length || "";
  $(list).replaceChildren(...(received.length ? received.map(one => {
    const about = make("div", "", make("strong", "", `${one.name}, ${one.contact || one.email}`), make("p", "", one.message), make("small", "", `${new Date(one.created_at).toLocaleString()} · ${one.page}`));
    return make("div", "item message", about, make("div", "actions", button("Delete", "plain delete", async () => {
      if (!confirm(`Delete what ${one.name} sent?`)) return;
      try { await api("DELETE", `${path}/${one.id}`); toast("Deleted."); await loadReceived(path, count, list, nothing); } catch (error) { toast(error.message, true); }
    })));
  }) : [make("p", "nothing", nothing)]));
}
const RECEIVED = {
  messages: () => loadReceived("/inquiries", "#message-count", "#inquiries", "No messages yet. They arrive here when somebody uses the contact form."),
  donors: () => loadReceived("/donors", "#donor-count", "#donor-list", "No donors yet. They appear here when somebody presses “I have donated” and fills in the form."),
};

async function open() {
  const [, , , invite, donation] = await Promise.all([loadAds(), RECEIVED.messages(), RECEIVED.donors(), api("GET", "/invite"), api("GET", "/donation")]);
  fill(inviteForm, invite);
  fill(donationForm, donation);
  show(true);
}

for (const tab of document.querySelectorAll("[data-view]")) tab.onclick = () => {
  for (const other of document.querySelectorAll("[data-view]")) {
    other.toggleAttribute("aria-current", other === tab);
    if (other === tab) other.setAttribute("aria-current", "page");
    $(`#${other.dataset.view}`).hidden = other !== tab;
  }
  RECEIVED[tab.dataset.view]?.().catch(error => toast(error.message, true));
};
for (const mode of document.querySelectorAll("[data-mode]")) mode.onclick = () => {
  for (const other of document.querySelectorAll("[data-mode]")) {
    other.setAttribute("aria-pressed", other === mode);
    $(`#${other.dataset.mode}`).hidden = other !== mode;
  }
};

loginForm.onsubmit = during(loginForm, async () => {
  await api("POST", "/session", Object.fromEntries(new FormData(loginForm)));
  loginForm.reset();
  await open();
});
$("#logout").onclick = async () => { try { await api("DELETE", "/session"); location.reload(); } catch (error) { toast(error.message, true); } };

$("#new-ad").onclick = () => edit(null);
$("#cancel").onclick = () => editor.close();
adForm.onsubmit = during(adForm, async () => {
  const values = await read(adForm);
  await api(editing ? "PUT" : "POST", editing ? `/ads/${editing}` : "/ads", { ...values, slot: +values.slot });
  editor.close();
  toast("Ad saved. Visitors see it within ten minutes.");
  await loadAds();
});
inviteForm.onsubmit = during(inviteForm, async () => { fill(inviteForm, await api("PUT", "/invite", await read(inviteForm))); toast("Invitation saved."); });
donationForm.onsubmit = during(donationForm, async () => { fill(donationForm, await api("PUT", "/donation", await read(donationForm))); toast("Donation box saved."); });

for (const form of [adForm, donationForm]) {
  const box = form.querySelector(".image"), picture = box.querySelector("img"), remove = box.querySelector("button");
  remove.onclick = () => setImage(form, "");
  box.querySelector("input").onchange = event => {
    const [file] = event.target.files;
    if (!file) return setImage(form, box.dataset.url);
    picture.src = URL.createObjectURL(file);
    picture.hidden = remove.hidden = false;
  };
}
adForm.elements.app.append(...APPS.map(([app, title]) => new Option(title, app)));
adForm.elements.slot.append(...PLACES.map(([name, shape], index) => new Option(`${index + 1}. ${name} (${shape})`, index + 1)));
adForm.elements.slot.onchange = showHint;

open().catch(error => { show(false); if (error.message !== "Log in first") loginForm.querySelector(".status").textContent = error.message; });
