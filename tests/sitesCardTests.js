import { renderSites, showSelectedSite } from "../view/sitesCard.js";

function check(testName, isPassing) {
  if (isPassing) {
    console.log(`PASS ${testName}`);
    return;
  }
  console.error(`FAIL ${testName}`);
}

function buildTestCard() {
  const container = document.createElement("div");
  container.innerHTML = `
    <p id="sites-empty"></p>
    <div id="search-result-cards"></div>
    <div id="site-dots"></div>
  `;
  document.body.appendChild(container);
  return container;
}

function makeSpot(rank) {
  return {
    rank: rank,
    lat: 10,
    lon: 20,
    routes: [
      {
        name: "iron",
        routeKm: 120.4,
      },
      {
        name: "titanium",
        routeKm: 80.6,
      },
    ],
    surroundingSlopeDeg: 2.14,
    flatShare: 0.861,
  };
}

function makeHandlers(calls) {
  return {
    onSelect: (spot) => calls.selected.push(spot),
    onVisit: (spot) => calls.visited.push(spot),
  };
}

function makeCalls() {
  return {
    selected: [],
    visited: [],
  };
}

function visitButton(card) {
  return card.getElementsByClassName("site__visit")[0];
}

function cards() {
  return document.getElementById("search-result-cards").children;
}

function textsOf(card, className) {
  const texts = [];
  for (const element of card.getElementsByClassName(className)) {
    texts.push(element.textContent);
  }
  return texts.join("|");
}

function testOneCardForEachSite() {
  const container = buildTestCard();
  renderSites([makeSpot(1), makeSpot(2), makeSpot(3)], makeHandlers(makeCalls()));
  check("renders one card for each site", cards().length === 3);
  check("each card is an article", cards()[0].tagName === "ARTICLE");
  container.remove();
}

function testEmptyTextShowsWithoutSites() {
  const container = buildTestCard();
  const empty = document.getElementById("sites-empty");
  renderSites([], makeHandlers(makeCalls()));
  check("shows the empty text when there are no sites", empty.hidden === false);
  renderSites([makeSpot(1)], makeHandlers(makeCalls()));
  check("hides the empty text when there are sites", empty.hidden === true);
  container.remove();
}

function testNewSearchReplacesOldCards() {
  const container = buildTestCard();
  renderSites([makeSpot(1), makeSpot(2)], makeHandlers(makeCalls()));
  renderSites([makeSpot(1)], makeHandlers(makeCalls()));
  check("a new list replaces the old cards", cards().length === 1);
  container.remove();
}

function testCardShowsRankRoutesAndGround() {
  const container = buildTestCard();
  renderSites([makeSpot(2)], makeHandlers(makeCalls()));
  const card = cards()[0];
  check("a card shows its rank", textsOf(card, "site__rank") === "2");
  check("a card has a row for each route, then slope and flat ground", card.getElementsByClassName("site__row").length === 4);
  check("a card names each row", textsOf(card, "site__label") === "Iron|Titanium|slope|flat ground");
  check("a card rounds the drive, slope and flat share", textsOf(card, "site__value") === "120 km|81 km|2.1°|86%");
  check("only resource rows get a colour chip", card.getElementsByClassName("site__chip").length === 2);
  container.remove();
}

function testOnlyTheSelectedSiteIsMarked() {
  const container = buildTestCard();
  const spots = [makeSpot(1), makeSpot(2), makeSpot(3)];
  renderSites(spots, makeHandlers(makeCalls()));
  showSelectedSite(spots[1]);
  check("marks the selected site", cards()[1].classList.contains("is-selected"));
  check("marks only one site", container.getElementsByClassName("is-selected").length === 1);

  const pressed = cards()[1].getElementsByClassName("site__select")[0].getAttribute("aria-pressed");
  check("sets aria-pressed on the selected site's button", pressed === "true");

  showSelectedSite(null);
  check("marks no site when nothing is selected", container.getElementsByClassName("is-selected").length === 0);
  container.remove();
}

function testClickingACardSelectsItsSite() {
  const container = buildTestCard();
  const calls = makeCalls();
  const spots = [makeSpot(1), makeSpot(2)];
  renderSites(spots, makeHandlers(calls));
  cards()[1].getElementsByClassName("site__select")[0].click();
  check("clicking a card calls onSelect with its site", calls.selected.length === 1 && calls.selected[0] === spots[1]);
  container.remove();
}

function testOnlyTheSelectedSiteCanBeVisited() {
  const container = buildTestCard();
  const spots = [makeSpot(1), makeSpot(2)];
  renderSites(spots, makeHandlers(makeCalls()));
  check("visit is switched off before a site is selected", visitButton(cards()[0]).disabled && visitButton(cards()[1]).disabled);
  showSelectedSite(spots[1]);
  check("visit is switched on for the selected site only", visitButton(cards()[0]).disabled && !visitButton(cards()[1]).disabled);
  container.remove();
}

function testClickingVisitVisitsWithoutSelecting() {
  const container = buildTestCard();
  const calls = makeCalls();
  const spots = [makeSpot(1), makeSpot(2)];
  renderSites(spots, makeHandlers(calls));
  showSelectedSite(spots[0]);
  visitButton(cards()[0]).click();
  check("clicking visit calls onVisit with its site", calls.visited.length === 1 && calls.visited[0] === spots[0]);
  check("clicking visit does not select the site again", calls.selected.length === 0);
  container.remove();
}

function testDotsFollowTheSelectedSite() {
  const container = buildTestCard();
  const spots = [makeSpot(1), makeSpot(2), makeSpot(3)];
  renderSites(spots, makeHandlers(makeCalls()));
  const dots = document.getElementById("site-dots").children;
  check("draws one dot for each site", dots.length === 3);
  showSelectedSite(spots[2]);
  check("marks the dot of the selected site", dots[2].classList.contains("is-current"));
  check("marks only one dot", container.getElementsByClassName("is-current").length === 1);
  renderSites([], makeHandlers(makeCalls()));
  check("removes the dots when there are no sites", dots.length === 0);
  container.remove();
}

function testNoVisitButtonWithoutAHandler() {
  const container = buildTestCard();
  const handlers = {
    onSelect: () => {},
    onVisit: null,
  };
  renderSites([makeSpot(1)], handlers);
  check("cards get no visit button when walking is off", cards()[0].getElementsByClassName("site__visit").length === 0);
  container.remove();
}

testOneCardForEachSite();
testEmptyTextShowsWithoutSites();
testNewSearchReplacesOldCards();
testCardShowsRankRoutesAndGround();
testOnlyTheSelectedSiteIsMarked();
testClickingACardSelectsItsSite();
testOnlyTheSelectedSiteCanBeVisited();
testClickingVisitVisitsWithoutSelecting();
testDotsFollowTheSelectedSite();
testNoVisitButtonWithoutAHandler();
