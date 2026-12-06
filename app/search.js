import { findLandingSpots } from "../data/landingSpots.js";
import { cancelSpotFocus, focusOnSpot } from "../view/spotFocus.js";
import { latLonToScenePosition } from "../view/terrainMath.js";
import { createMarkerGroup, showMarkers, updateMarkerVisibility } from "../view/markers.js";
import { clearRoutes, createRouteGroups, showRoutes, updateRoutes } from "../view/routes.js";
import { connectSitesCard, showSelectedSite } from "../view/sitesCard.js";
import { connectMarkerPicking } from "../view/markerPicking.js";
import { setFocus } from "../view/slopeOverlay.js";
import { openCard } from "../view/dock.js";
import { enterFirstPersonAt } from "../view/firstPerson.js";
import { northOf } from "../view/firstPersonMath.js";
import { partIndices } from "../data/layerParts.js";
import { logLandingSpots } from "../debug/logState.js";
import { DEBUG, LANDING, MOON, RESOURCES, SLOPE } from "../settings.js";

function loadedGrids(loaded, index) {
  const indices = [index];
  for (const partIndex of partIndices(RESOURCES.layers, RESOURCES.layers[index].datasetName)) {
    indices.push(partIndex);
  }

  const grids = [];
  for (const layerIndex of indices) {
    const grid = loaded.resourceGrids[layerIndex];
    if (!grid) return null;
    grids.push(grid);
  }
  return grids;
}

function tickedResources(loaded) {
  const ticked = [];
  const stillLoading = [];
  for (let index = 0; index < RESOURCES.layers.length; index++) {
    const layer = RESOURCES.layers[index];
    if (layer.partOf) continue;
    const checkbox = document.getElementById(layer.toggleId);
    if (!checkbox.checked) continue;

    const grids = loadedGrids(loaded, index);
    if (!grids) {
      stillLoading.push(layer.label);
      continue;
    }
    ticked.push({
      name: layer.datasetName,
      grids: grids,
    });
  }
  return {
    ticked: ticked,
    stillLoading: stillLoading,
  };
}

function markerPosition(group, spot) {
  for (const marker of group.children) {
    if (marker.userData.spot === spot) return marker.position;
  }
  return latLonToScenePosition(spot.lat, spot.lon, 1);
}

function selectSpot(search, spot) {
  search.selectedSpot = spot;
  focusOnSpot(search.globe, markerPosition(search.markerGroup, spot));
  showRoutes(search.routeGroups, spot, RESOURCES.layers, search.loaded.elevation, MOON.heightExaggeration);
  if (search.slopeOverlay) setFocus(search.slopeOverlay, spot);
  showSelectedSite(spot);
  console.log(`selected site: ${spot.rank}`);
}

function clearSearch(search) {
  search.selectedSpot = null;
  showMarkers(search.markerGroup, [], search.loaded.elevation, MOON.heightExaggeration);
  clearRoutes(search.routeGroups);
  if (search.slopeOverlay) setFocus(search.slopeOverlay, null);
  cancelSpotFocus(search.globe);
}

function searchProblem(search, resources) {
  if (!search.loaded.slope) return "cannot search: the slope data did not load";
  if (resources.stillLoading.length > 0) return `still loading: ${resources.stillLoading.join(", ")}. try again in a moment`;
  if (resources.ticked.length === 0) return "tick at least one resource first";
  return null;
}

function runSearch(search) {
  clearSearch(search);
  const resources = tickedResources(search.loaded);
  const problem = searchProblem(search, resources);
  if (problem) {
    return {
      spots: [],
      message: problem,
    };
  }

  const spots = findLandingSpots({
    resourceGrids: resources.ticked,
    slopeGrid: search.loaded.slope,
    flatLimitDeg: SLOPE.flatLimitDeg,
    settings: LANDING,
  });
  showMarkers(search.markerGroup, spots, search.loaded.elevation, MOON.heightExaggeration);
  if (DEBUG.isEnabled) logLandingSpots(spots);

  if (spots.length === 0) {
    return {
      spots: spots,
      message: `no area with at least ${Math.round(LANDING.minFlatShare * 100)}% flat ground can reach all ticked resources within ${LANDING.maxDriveSlopeDeg}° slopes`,
    };
  }
  return {
    spots: spots,
    message: "",
  };
}

function showFound(search, spots) {
  if (spots.length === 0) return;
  openCard(search.dock, "sites");
  if (LANDING.isFlyToBestOnSearch) selectSpot(search, spots[0]);
}

function pickMarker(search, spot) {
  if (search.globe.firstPerson) return;
  openCard(search.dock, "sites");
  selectSpot(search, spot);
}

function visitSpot(search, spot) {
  const up = latLonToScenePosition(spot.lat, spot.lon, 1);
  console.log(`visiting site: ${spot.rank}`);
  enterFirstPersonAt(search.globe, search.loaded.elevation, {
    up: up,
    forward: northOf(up),
  });
}

function clearSites(search) {
  clearSearch(search);
  console.log("cleared the ticked resources and the sites");
}

export function connectLandingSearch(globe, loaded, slopeOverlay, dock) {
  const search = {
    globe: globe,
    loaded: loaded,
    slopeOverlay: slopeOverlay,
    dock: dock,
    markerGroup: createMarkerGroup(globe),
    routeGroups: createRouteGroups(globe),
    selectedSpot: null,
  };

  globe.frameCallbacks.push(() => updateMarkerVisibility(search.markerGroup, globe.camera));
  globe.frameCallbacks.push(() => updateRoutes(search.routeGroups, globe.camera));

  let onVisit = null;
  if (loaded.elevation) onVisit = (spot) => visitSpot(search, spot);
  connectSitesCard({
    search: () => runSearch(search),
    onFound: (spots) => showFound(search, spots),
    onSelect: (spot) => selectSpot(search, spot),
    onVisit: onVisit,
    onClear: () => clearSites(search),
  });
  connectMarkerPicking(globe, search.markerGroup, (spot) => pickMarker(search, spot));
}
