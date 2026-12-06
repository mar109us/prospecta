import { layerColour, layerLabel } from "./text.js";
import { UI } from "../settings.js";

const PAINT_DELAY_MS = 20;

const shown = {
  spots: [],
};

let fadeTimer = null;
let emptyTimer = null;

function createText(className, text) {
  const element = document.createElement("span");
  element.className = className;
  element.textContent = text;
  return element;
}

function createResourceRow(route) {
  const chip = createText("site__chip", "");
  chip.style.setProperty("--layer-colour", layerColour(route.name));

  const row = document.createElement("span");
  row.className = "site__row";
  row.appendChild(chip);
  row.appendChild(createText("site__label", layerLabel(route.name)));
  row.appendChild(createText("site__value", `${Math.round(route.routeKm)} km`));
  return row;
}

function createGroundRow(label, value) {
  const row = document.createElement("span");
  row.className = "site__row site__row--ground";
  row.appendChild(createText("site__label", label));
  row.appendChild(createText("site__value", value));
  return row;
}

function createFacts(spot) {
  const facts = document.createElement("span");
  facts.className = "site__facts";
  for (const route of spot.routes) {
    facts.appendChild(createResourceRow(route));
  }
  facts.appendChild(createGroundRow("slope", `${spot.surroundingSlopeDeg.toFixed(1)}°`));
  facts.appendChild(createGroundRow("flat ground", `${Math.round(spot.flatShare * 100)}%`));
  return facts;
}

function createSelectButton(spot) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "site__select";
  button.setAttribute("aria-pressed", "false");
  button.appendChild(createText("site__rank", `${spot.rank}`));
  button.appendChild(createFacts(spot));
  return button;
}

function createVisitButton(spot, handlers) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button button--go site__visit";
  button.textContent = "visit";
  button.disabled = true;
  button.addEventListener("click", (event) => {
    // The card behind the button must not treat this click as "select".
    event.stopPropagation();
    handlers.onVisit(spot);
  });
  return button;
}

function createSite(spot, handlers) {
  const site = document.createElement("article");
  site.className = "site";
  site.appendChild(createSelectButton(spot));
  if (handlers.onVisit) site.appendChild(createVisitButton(spot, handlers));
  site.addEventListener("click", () => handlers.onSelect(spot));
  return site;
}

function showStatus(message) {
  const status = document.getElementById("search-status");
  clearTimeout(fadeTimer);
  clearTimeout(emptyTimer);
  status.classList.remove("is-fading");
  status.textContent = message;
}

function fadeStatusAway() {
  const status = document.getElementById("search-status");
  fadeTimer = setTimeout(() => status.classList.add("is-fading"), UI.statusVisibleMs);
  emptyTimer = setTimeout(() => showStatus(""), UI.statusVisibleMs + UI.statusFadeMs);
}

function createDot() {
  const dot = document.createElement("span");
  dot.className = "sites__dot";
  return dot;
}

export function renderSites(spots, handlers) {
  const strip = document.getElementById("search-result-cards");
  const dots = document.getElementById("site-dots");
  const empty = document.getElementById("sites-empty");
  shown.spots = spots;
  strip.textContent = "";
  dots.textContent = "";

  for (const spot of spots) {
    strip.appendChild(createSite(spot, handlers));
    dots.appendChild(createDot());
  }

  if (spots.length === 0) {
    empty.hidden = false;
  } else {
    empty.hidden = true;
  }
}

function middleOf(strip, site) {
  return site.offsetLeft - strip.offsetLeft + site.offsetWidth / 2;
}

function centredIndex(strip) {
  const stripMiddle = strip.scrollLeft + strip.clientWidth / 2;
  let closestIndex = -1;
  let closestDistance = Infinity;
  for (let index = 0; index < strip.children.length; index++) {
    const distance = Math.abs(middleOf(strip, strip.children[index]) - stripMiddle);
    if (distance < closestDistance) {
      closestIndex = index;
      closestDistance = distance;
    }
  }
  return closestIndex;
}

function centreInStrip(strip, site) {
  strip.scrollLeft = middleOf(strip, site) - strip.clientWidth / 2;
}

export function showSelectedSite(spot) {
  const strip = document.getElementById("search-result-cards");
  const dots = document.getElementById("site-dots");
  let selectedIndex = -1;

  for (let index = 0; index < strip.children.length; index++) {
    const site = strip.children[index];
    let isSelected = false;
    if (shown.spots[index] === spot) isSelected = true;
    if (isSelected) selectedIndex = index;

    site.classList.toggle("is-selected", isSelected);
    site.getElementsByClassName("site__select")[0].setAttribute("aria-pressed", `${isSelected}`);
    dots.children[index].classList.toggle("is-current", isSelected);

    const visitButtons = site.getElementsByClassName("site__visit");
    if (visitButtons.length > 0) visitButtons[0].disabled = !isSelected;
  }

  if (selectedIndex === -1) return;
  if (centredIndex(strip) !== selectedIndex) centreInStrip(strip, strip.children[selectedIndex]);
}

function selectCentredSite(handlers) {
  const strip = document.getElementById("search-result-cards");
  const index = centredIndex(strip);
  if (index === -1) return;
  if (strip.children[index].classList.contains("is-selected")) return;
  handlers.onSelect(shown.spots[index]);
}

function startSearch(handlers) {
  showStatus("searching…");
  renderSites([], handlers);

  setTimeout(() => {
    const result = handlers.search();
    showStatus(result.message);
    if (result.message !== "") fadeStatusAway();
    renderSites(result.spots, handlers);
    handlers.onFound(result.spots);
  }, PAINT_DELAY_MS);
}

function clearSites(handlers) {
  handlers.onClear();
  showStatus("");
  renderSites([], handlers);
}

export function connectSitesCard(handlers) {
  document.documentElement.style.setProperty("--status-fade-time", `${UI.statusFadeMs}ms`);
  const findButton = document.getElementById("search-button");
  const clearButton = document.getElementById("clear-resources");
  const strip = document.getElementById("search-result-cards");
  findButton.addEventListener("click", () => startSearch(handlers));
  clearButton.addEventListener("click", () => clearSites(handlers));
  strip.addEventListener("scroll", () => selectCentredSite(handlers));
}
