import { closeCard, connectDock, openCard } from "../view/dock.js";

function check(testName, isPassing) {
  if (isPassing) {
    console.log(`PASS ${testName}`);
    return;
  }
  console.error(`FAIL ${testName}`);
}

function addElement(container, tagName, id) {
  const element = document.createElement(tagName);
  element.id = id;
  container.appendChild(element);
  return element;
}

function buildTestDock() {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const shell = addElement(container, "div", "dock-test-shell");
  shell.className = "is-closed";
  addElement(shell, "section", "dock-test-layers-card");
  addElement(shell, "section", "dock-test-sites-card");
  addElement(container, "button", "dock-test-layers-button");
  addElement(container, "button", "dock-test-sites-button");

  const dock = connectDock({
    shellId: "dock-test-shell",
    cardIds: {
      layers: "dock-test-layers-card",
      sites: "dock-test-sites-card",
    },
    buttonIds: {
      layers: "dock-test-layers-button",
      sites: "dock-test-sites-button",
    },
  });
  return {
    container: container,
    dock: dock,
  };
}

function isCardOpen(dock, name) {
  return dock.cards[name].classList.contains("is-open");
}

function testFirstClickOpensTheCard() {
  const parts = buildTestDock();
  parts.dock.buttons.layers.click();
  check("takes is-closed off the shell on the first click", !parts.dock.shell.classList.contains("is-closed"));
  check("opens the layers card on the first click", isCardOpen(parts.dock, "layers"));
  parts.container.remove();
}

function testSecondClickClosesTheShell() {
  const parts = buildTestDock();
  parts.dock.buttons.layers.click();
  parts.dock.buttons.layers.click();
  check("closes the shell when the open card's button is clicked again", parts.dock.shell.classList.contains("is-closed"));
  check("remembers that no card is open", parts.dock.openName === null);
  parts.container.remove();
}

function testOnlyOneCardIsOpen() {
  const parts = buildTestDock();
  parts.dock.buttons.layers.click();
  parts.dock.buttons.sites.click();
  check("opening sites closes layers", isCardOpen(parts.dock, "sites") && !isCardOpen(parts.dock, "layers"));
  parts.container.remove();
}

function testAriaExpandedFollowsTheOpenCard() {
  const parts = buildTestDock();
  const buttons = parts.dock.buttons;
  buttons.sites.click();
  check(
    "sets aria-expanded on the open card's button only",
    buttons.sites.getAttribute("aria-expanded") === "true" && buttons.layers.getAttribute("aria-expanded") === "false",
  );
  buttons.sites.click();
  check("sets aria-expanded to false when the card closes", buttons.sites.getAttribute("aria-expanded") === "false");
  parts.container.remove();
}

function testCardsOpenFromCode() {
  const parts = buildTestDock();
  openCard(parts.dock, "sites");
  check("openCard opens a card without a click", isCardOpen(parts.dock, "sites") && parts.dock.openName === "sites");
  closeCard(parts.dock);
  check("closeCard closes the shell without a click", parts.dock.shell.classList.contains("is-closed"));
  parts.container.remove();
}

testFirstClickOpensTheCard();
testSecondClickClosesTheShell();
testOnlyOneCardIsOpen();
testAriaExpandedFollowsTheOpenCard();
testCardsOpenFromCode();
