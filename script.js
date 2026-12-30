/* Bali Moto Ride — prototype configuration.
   Replace telegramUsername with the owner's real @username and set demoMode to false
   when the demo photos, models, prices and contacts have been confirmed. */
const CONFIG = {
  telegramUsername: "YOUR_TELEGRAM_USERNAME",
  demoMode: true,
};

const bikes = [
  {
    id: "scoopy",
    name: "Honda Scoopy 110",
    bestFor: "Easy city rides and relaxed exploring",
    specs: "Automatic · 110 cc · 2 seats",
    price: 80000,
    photo: "honda-scoopy.jpg",
  },
  {
    id: "nmax",
    name: "Yamaha NMAX 155",
    bestFor: "Comfortable longer rides",
    specs: "Automatic · 155 cc · 2 seats",
    price: 140000,
    photo: "yamaha-nmax.jpg",
  },
  {
    id: "pcx",
    name: "Honda PCX 160",
    bestFor: "Smooth, spacious island trips",
    specs: "Automatic · 160 cc · 2 seats",
    price: 160000,
    photo: "honda-pcx.jpg",
  },
  {
    id: "forza",
    name: "Honda Forza 250",
    bestFor: "Premium comfort and confident touring",
    specs: "Automatic · 250 cc · 2 seats",
    price: 250000,
    photo: "honda-forza.jpg",
  },
];

const $ = (selector) => document.querySelector(selector);
const money = (value) => (value ? `IDR ${value.toLocaleString("en-US")}` : "—");

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const grid = $("#fleetGrid");
const select = $("#bike");

bikes.forEach((bike, index) => {
  const card = document.createElement("article");
  card.className = "bike";

  const media = document.createElement("div");
  media.className = "bike-media";
  const img = document.createElement("img");
  img.loading = "lazy";
  img.src = `assets/${bike.photo}`;
  img.alt = `${bike.name} demo photo`;
  media.append(img);

  const body = document.createElement("div");
  body.className = "bike-body";

  const title = document.createElement("h3");
  title.textContent = bike.name;

  const best = document.createElement("p");
  best.className = "best-for";
  const bestLabel = document.createElement("b");
  bestLabel.textContent = "Best for: ";
  best.append(bestLabel, document.createTextNode(bike.bestFor));

  const specs = document.createElement("p");
  specs.className = "specs";
  specs.textContent = bike.specs;

  const price = document.createElement("p");
  price.className = "price";
  const priceStrong = document.createElement("strong");
  priceStrong.textContent = `From ${money(bike.price)} / day`;
  price.append(priceStrong);

  const note = document.createElement("small");
  note.textContent = "Demo photo and specs — actual bike may vary.";

  const choose = document.createElement("button");
  choose.className = "button primary choose";
  choose.type = "button";
  choose.dataset.bike = String(index);
  choose.textContent = "Choose this ride";

  body.append(title, best, specs, price, note, choose);
  card.append(media, body);
  grid.append(card);

  const option = document.createElement("option");
  option.value = String(index);
  option.textContent = `${bike.name} — ${money(bike.price)}/day`;
  select.append(option);
});

const today = localToday();
$("#pickup").min = today;
$("#returnDate").min = today;

function calc() {
  const bike = bikes[Number(select.value)];
  const pickup = $("#pickup").value;
  const returnValue = $("#returnDate").value;
  const days = pickup && returnValue
    ? Math.max(0, Math.round((new Date(returnValue) - new Date(pickup)) / 86400000))
    : 0;

  $("#days").textContent = days || "—";
  $("#rate").textContent = bike ? money(bike.price) : "—";
  $("#total").textContent = days && bike ? money(days * bike.price) : "IDR —";
}

function clearError(el) {
  el.classList.remove("invalid");
  el.setAttribute("aria-invalid", "false");
  const msg = document.getElementById(`${el.id}Error`);
  if (msg) msg.textContent = "";
}

function setError(id, message) {
  const el = document.getElementById(id);
  el.classList.add("invalid");
  el.setAttribute("aria-invalid", "true");
  document.getElementById(`${id}Error`).textContent = message;
}

/* Mobile navigation */
const menuButton = $(".menu");
const nav = $("#primary-nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menuButton.querySelector(".menu-icon").textContent = open ? "✕" : "☰";
}

menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});

/* Form field listeners */
$("#pickup").addEventListener("change", () => {
  clearError($("#pickup"));
  const next = new Date($("#pickup").value);
  next.setDate(next.getDate() + 1);
  $("#returnDate").min = Number.isNaN(next.getTime()) ? today : localTodayFrom(next);
  calc();
});

function localTodayFrom(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

$("#returnDate").addEventListener("change", () => {
  clearError($("#returnDate"));
  calc();
});

select.addEventListener("change", () => {
  clearError(select);
  calc();
});

["name", "contact", "note"].forEach((id) => {
  $(`#${id}`).addEventListener("input", () => clearError(document.getElementById(id)));
});

/* Delegated clicks */
document.addEventListener("click", async (event) => {
  if (event.target.closest("nav a")) {
    setMenu(false);
    return;
  }

  if (nav.classList.contains("open") && !event.target.closest("#site-header")) {
    setMenu(false);
  }

  const choose = event.target.closest(".choose");
  if (choose) {
    select.value = choose.dataset.bike;
    clearError(select);
    $("#booking").scrollIntoView({ behavior: "smooth" });
    calc();
    return;
  }

  if (event.target.closest("#edit")) {
    $("#success").hidden = true;
    $("#bookingForm").hidden = false;
    return;
  }

  const copy = event.target.closest("#copy");
  if (copy) {
    const original = copy.textContent;
    try {
      await navigator.clipboard.writeText(copy.dataset.text);
      copy.textContent = "Copied ✓";
    } catch {
      copy.textContent = "Copy failed — please select and copy manually";
    }
    setTimeout(() => {
      if (copy.isConnected) copy.textContent = original;
    }, 2500);
  }
});

function addRow(parent, label, value, extraClass = "") {
  const row = document.createElement("p");
  row.className = `success-row${extraClass ? ` ${extraClass}` : ""}`;
  const key = document.createElement("span");
  key.textContent = label;
  const val = document.createElement("strong");
  val.textContent = value;
  row.append(key, val);
  parent.append(row);
}

/* Booking form submission */
$("#bookingForm").addEventListener("submit", (event) => {
  event.preventDefault();
  ["bike", "pickup", "returnDate", "name", "contact"].forEach((id) => clearError(document.getElementById(id)));

  const checks = [
    ["bike", !select.value, "Please choose a bike."],
    ["pickup", !$("#pickup").value, "Please select a pick-up date."],
    ["returnDate", !$("#returnDate").value || $("#returnDate").value <= $("#pickup").value, "Please select a return date after the pick-up date."],
    ["name", !$("#name").value.trim(), "Please enter your name."],
    ["contact", !$("#contact").value.trim(), "Please add a Telegram username or contact."],
  ];
  const invalid = checks.find((item) => item[1]);
  if (invalid) {
    setError(invalid[0], invalid[2]);
    document.getElementById(invalid[0]).focus();
    return;
  }

  const bike = bikes[Number(select.value)];
  const days = Math.round((new Date($("#returnDate").value) - new Date($("#pickup").value)) / 86400000);
  const estimated = money(days * bike.price);
  const name = $("#name").value.trim();
  const contact = $("#contact").value.trim();
  const note = $("#note").value.trim() || "—";
  const message = [
    "Booking request — Bali Moto Ride",
    `Name: ${name}`,
    `Contact: ${contact}`,
    `Bike: ${bike.name}`,
    `Dates: ${$("#pickup").value} to ${$("#returnDate").value}`,
    `Rental days: ${days}`,
    `Estimated total: ${estimated}`,
    `Note: ${note}`,
  ].join("\n");

  $("#bookingForm").hidden = true;
  const panel = $("#success");
  panel.hidden = false;
  panel.replaceChildren();

  const icon = document.createElement("div");
  icon.className = "success-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "✓";

  const heading = document.createElement("h3");
  heading.textContent = "Your booking request is ready to send.";

  const lead = document.createElement("p");
  lead.className = "success-lead";
  lead.textContent = "Review the details below, then continue to Telegram or copy the request.";

  const summary = document.createElement("div");
  summary.className = "success-summary";
  addRow(summary, "Bike", bike.name);
  addRow(summary, "Dates", `${$("#pickup").value} → ${$("#returnDate").value}`);
  addRow(summary, "Rental days", String(days));
  addRow(summary, "Guest", `${name} (${contact})`);
  addRow(summary, "Note", note);
  addRow(summary, "Estimated total", estimated, "total-row");

  const actions = document.createElement("div");
  actions.className = "success-actions";

  const edit = document.createElement("button");
  edit.id = "edit";
  edit.type = "button";
  edit.className = "button ghost";
  edit.textContent = "Edit request";
  actions.append(edit);

  const username = CONFIG.telegramUsername.replace(/^@/, "").trim();
  const isDemo = CONFIG.demoMode || !username || username === "YOUR_TELEGRAM_USERNAME";

  if (!isDemo) {
    const telegram = document.createElement("a");
    telegram.className = "button primary";
    telegram.target = "_blank";
    telegram.rel = "noopener noreferrer";
    telegram.href = `https://t.me/${encodeURIComponent(username)}?text=${encodeURIComponent(message)}`;
    telegram.textContent = "Continue to Telegram ↗";
    actions.append(telegram);
  } else {
    const copy = document.createElement("button");
    copy.id = "copy";
    copy.type = "button";
    copy.className = "button primary";
    copy.dataset.text = message;
    copy.textContent = "Copy request";
    actions.append(copy);
  }

  const noteEl = document.createElement("p");
  noteEl.className = "success-note";
  noteEl.textContent = isDemo
    ? "Prototype mode: add the owner's Telegram @username in CONFIG to activate direct Telegram sending."
    : "No online payment is taken. The owner will confirm availability, final price and rental terms in Telegram.";

  panel.append(icon, heading, lead, summary, actions, noteEl);
  panel.focus({ preventScroll: true });
});

calc();
