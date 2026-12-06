import * as THREE from "three";
import { DETAIL } from "../settings.js";
import { setMaskTiles } from "./detailMask.js";
import { lookPoint, stepArrival, tileLook, wantedTiles, zoomDetail } from "./detailMath.js";
import { applyDetail, disposeTile, loadTile } from "./detailTile.js";
import { scenePositionToLatLon } from "./terrainMath.js";

const CAMERA_FORWARD = new THREE.Vector3(0, 0, -1);
const MAX_FRAME_MS = 100;

async function fetchTileList(folderUrl) {
  const url = `${folderUrl}/tiles.json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No detail tiles at ${url} (HTTP ${response.status}). Bake them with tools/convert/convertDetail.py.`);
  }
  return response.json();
}

function cameraLook(camera) {
  const forward = CAMERA_FORWARD.clone().applyQuaternion(camera.quaternion);
  let point = lookPoint(camera.position, forward);
  if (!point) point = camera.position.clone().normalize();
  return scenePositionToLatLon(point.x, point.y, point.z);
}

async function loadIntoCache(globe, detail, tile, entry) {
  detail.loadingCount++;
  try {
    entry.loaded = await loadTile(globe, tile, detail.context);
    entry.status = "ready";
  } catch (error) {
    entry.status = "failed";
    console.error(error);
    detail.onError(`Detail tile ${tile.id} could not be loaded. ${error.message}`);
  }
  detail.loadingCount--;
}

function startLoads(globe, detail, wanted) {
  for (const tile of wanted) {
    if (detail.loadingCount >= DETAIL.maxConcurrentLoads) return;
    if (detail.cache.has(tile.id)) continue;
    const entry = {
      status: "loading",
      loaded: null,
      arrival: 0,
    };
    detail.cache.set(tile.id, entry);
    loadIntoCache(globe, detail, tile, entry);
  }
}

function markRecentlyUsed(detail, wantedIds) {
  for (const id of wantedIds) {
    const entry = detail.cache.get(id);
    if (!entry) continue;
    detail.cache.delete(id);
    detail.cache.set(id, entry);
  }
}

function logShownTiles(detail, tileLooks) {
  let shownIds = "";
  for (const tileLook of tileLooks) {
    shownIds += `${tileLook.tile.id} `;
  }
  if (shownIds === detail.shownIds) return;
  detail.shownIds = shownIds;
  console.table(tileLooks);
}

function animateTiles(globe, detail, deltaMs) {
  const altitude = globe.camera.position.length() - 1;
  const zoom = zoomDetail(altitude, DETAIL);
  let hasChanged = false;
  if (zoom !== detail.lastZoom) hasChanged = true;
  detail.lastZoom = zoom;

  const tileLooks = [];
  for (const id of detail.cache.keys()) {
    const entry = detail.cache.get(id);
    if (!entry.loaded) continue;
    let isWanted = false;
    if (detail.wantedIds.includes(id)) isWanted = true;
    const arrival = stepArrival(entry.arrival, isWanted, deltaMs, DETAIL);
    if (arrival !== entry.arrival) hasChanged = true;
    entry.arrival = arrival;
    const look = tileLook(arrival, zoom);
    applyDetail(entry.loaded, look);
    if (!look.isVisible) continue;
    tileLooks.push({
      tile: entry.loaded.tile,
      detail: look.detail,
    });
  }
  if (!hasChanged) return;
  setMaskTiles(globe.detailMask, tileLooks);
  logShownTiles(detail, tileLooks);
}

function evictOldTiles(detail, wantedIds) {
  for (const id of detail.cache.keys()) {
    if (detail.cache.size <= DETAIL.cacheTiles) return;
    const entry = detail.cache.get(id);
    if (wantedIds.includes(id)) continue;
    if (entry.status === "loading") continue;
    if (entry.arrival > 0) continue;
    if (entry.loaded) disposeTile(entry.loaded);
    detail.cache.delete(id);
  }
}

function updateDetail(globe, detail) {
  const now = performance.now();
  const deltaMs = Math.min(now - detail.lastFrame, MAX_FRAME_MS);
  detail.lastFrame = now;
  animateTiles(globe, detail, deltaMs);
  if (now - detail.lastCheck < DETAIL.updateIntervalMs) return;
  detail.lastCheck = now;

  let wanted = [];
  const altitude = globe.camera.position.length() - 1;
  if (altitude < DETAIL.loadAltitude) {
    const look = cameraLook(globe.camera);
    wanted = wantedTiles(detail.tiles, look.lat, look.lon, DETAIL);
    startLoads(globe, detail, wanted);
  }

  const wantedIds = [];
  for (const tile of wanted) {
    wantedIds.push(tile.id);
  }
  detail.wantedIds = wantedIds;
  markRecentlyUsed(detail, wantedIds);
  evictOldTiles(detail, wantedIds);
}

export async function connectDetail(globe, context, onError) {
  const listing = await fetchTileList(context.folderUrl);
  context.segments = listing.segments;
  const detail = {
    tiles: listing.tiles,
    context: context,
    onError: onError,
    cache: new Map(),
    loadingCount: 0,
    lastCheck: 0,
    lastFrame: performance.now(),
    wantedIds: [],
    shownIds: "",
    lastZoom: -1,
  };
  globe.detail = detail;
  globe.frameCallbacks.push(() => updateDetail(globe, detail));
  console.log(`Detail tiles: ${listing.tiles.length} tiles available`);
}
