import { buildResourceOptions, colourToggleRow } from "../view/layersCard.js";

function check(testName, isPassing) {
  if (isPassing) {
    console.log(`PASS ${testName}`);
    return;
  }
  console.error(`FAIL ${testName}`);
}

function makeLayer(datasetName) {
  return {
    datasetName: datasetName,
    label: datasetName,
    colour: "#123456",
    toggleId: `${datasetName}-test-toggle`,
  };
}

function buildTestCard() {
  const container = document.createElement("div");
  container.id = "layers-card-test";
  document.body.appendChild(container);

  const polar = {
    datasetName: "polarTest",
    label: "polarTest",
    partOf: "hydrogenTest",
  };
  const layers = [makeLayer("ironTest"), makeLayer("hydrogenTest"), polar, makeLayer("olivineTest")];
  buildResourceOptions(container.id, layers);
  return container;
}

function testOneToggleForEachLayer() {
  const container = buildTestCard();
  check("builds one toggle for each layer that is not a part", container.getElementsByClassName("toggle").length === 3);
  container.remove();
}

function testTogglesSitInOneFlatList() {
  const container = buildTestCard();
  const first = document.getElementById("ironTest-test-toggle").parentElement;
  const last = document.getElementById("olivineTest-test-toggle").parentElement;
  check("all toggles sit in one flat list", first.parentElement === container && last.parentElement === container);
  container.remove();
}

function testPartLayerGetsNoCheckbox() {
  const container = buildTestCard();
  check("a part layer gets no checkbox", document.getElementById("polarTest-test-toggle") === null);
  container.remove();
}

function testNoLegendsOrSwatches() {
  const container = buildTestCard();
  const legends = container.getElementsByClassName("legend");
  const swatches = container.getElementsByClassName("panel__swatch");
  check("toggles have no legend and no swatch", legends.length === 0 && swatches.length === 0);
  container.remove();
}

function testCheckboxIsARealInput() {
  const container = buildTestCard();
  const checkbox = document.getElementById("ironTest-test-toggle");
  check("the checkbox is a real input", checkbox.tagName === "INPUT" && checkbox.type === "checkbox");
  container.remove();
}

function testLabelBelongsToTheCheckbox() {
  const container = buildTestCard();
  const label = document.getElementById("ironTest-label");
  check("the label is tied to its checkbox", label.tagName === "LABEL" && label.htmlFor === "ironTest-test-toggle");
  check("the label shows the layer name", label.textContent === "ironTest");
  container.remove();
}

function testToggleCarriesTheLayerColour() {
  const container = buildTestCard();
  const option = document.getElementById("ironTest-test-toggle").parentElement;
  check("a toggle carries its layer colour", option.style.getPropertyValue("--layer-colour") === "#123456");
  container.remove();
}

function testColourToggleRowSetsTheColour() {
  const container = buildTestCard();
  colourToggleRow("olivineTest-test-toggle", "#abcdef");
  const option = document.getElementById("olivineTest-test-toggle").parentElement;
  check("colourToggleRow changes the colour of a toggle", option.style.getPropertyValue("--layer-colour") === "#abcdef");
  container.remove();
}

testOneToggleForEachLayer();
testTogglesSitInOneFlatList();
testPartLayerGetsNoCheckbox();
testNoLegendsOrSwatches();
testCheckboxIsARealInput();
testLabelBelongsToTheCheckbox();
testToggleCarriesTheLayerColour();
testColourToggleRowSetsTheColour();
