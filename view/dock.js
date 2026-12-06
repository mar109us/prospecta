const CARD_NAMES = ["layers", "sites"];

function fitShell(dock) {
  if (dock.openName === null) return;
  const height = dock.cards[dock.openName].offsetHeight;
  if (height === 0) return;
  dock.shell.style.height = `${height}px`;
}

export function openCard(dock, name) {
  if (dock.openName === name) return;
  let isSwitching = false;
  if (dock.openName !== null) isSwitching = true;

  dock.openName = name;
  dock.shell.classList.toggle("is-morphing", isSwitching);
  dock.shell.classList.remove("is-closed");
  for (const cardName of CARD_NAMES) {
    let isOpen = false;
    if (cardName === name) isOpen = true;
    dock.cards[cardName].classList.toggle("is-open", isOpen);
    dock.buttons[cardName].setAttribute("aria-expanded", `${isOpen}`);
  }
  fitShell(dock);
  console.log(`open card: ${name}`);
}

export function closeCard(dock) {
  dock.openName = null;
  dock.shell.classList.add("is-closed");
  for (const cardName of CARD_NAMES) {
    dock.buttons[cardName].setAttribute("aria-expanded", "false");
  }
  console.log("open card: none");
}

function toggleCard(dock, name) {
  if (dock.openName === name) {
    closeCard(dock);
    return;
  }
  openCard(dock, name);
}

function findElements(ids) {
  const elements = {};
  for (const name in ids) {
    const element = document.getElementById(ids[name]);
    if (!element) {
      console.error(`The dock is off: no element with id "${ids[name]}" in main.html.`);
      return null;
    }
    elements[name] = element;
  }
  return elements;
}

export function connectDock(ids) {
  const shell = document.getElementById(ids.shellId);
  if (!shell) {
    console.error(`The dock is off: no element with id "${ids.shellId}" in main.html.`);
    return null;
  }
  const cards = findElements(ids.cardIds);
  const buttons = findElements(ids.buttonIds);
  if (!cards || !buttons) return null;

  const dock = {
    shell: shell,
    cards: cards,
    buttons: buttons,
    openName: null,
  };
  const sizeWatcher = new ResizeObserver(() => fitShell(dock));
  for (const name of CARD_NAMES) {
    sizeWatcher.observe(cards[name]);
    buttons[name].addEventListener("click", () => toggleCard(dock, name));
  }
  return dock;
}
