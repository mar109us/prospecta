function createOption(layer) {
  const option = document.createElement("div");
  option.className = "toggle";
  option.style.setProperty("--layer-colour", layer.colour);

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = layer.toggleId;

  const label = document.createElement("label");
  label.htmlFor = layer.toggleId;
  label.id = `${layer.datasetName}-label`;
  label.textContent = layer.label;
  if (layer.note) label.title = layer.note;

  option.appendChild(checkbox);
  option.appendChild(label);
  return option;
}

export function buildResourceOptions(containerId, layers) {
  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`Cannot build resource options: no element with id "${containerId}".`);
    return;
  }

  for (const layer of layers) {
    if (layer.partOf) continue;
    container.appendChild(createOption(layer));
  }
}

export function colourToggleRow(toggleId, colour) {
  const checkbox = document.getElementById(toggleId);
  if (!checkbox) {
    console.error(`Cannot colour toggle row: no element with id "${toggleId}".`);
    return;
  }
  checkbox.parentElement.style.setProperty("--layer-colour", colour);
}
