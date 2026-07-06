import { DEMO_USERS } from "./users";

interface PositionState {
  lat: number;
  lng: number;
  lastUpdate: number;
}

const positionStore = new Map<string, PositionState>();

const MOVE_INTERVAL_MS = 30000;
const MAX_MOVE_METERS = 50;
const METERS_PER_LAT = 111320;
const METERS_PER_LNG = 111320 * Math.cos((27.7 * Math.PI) / 180);

function randomOffset(maxMeters: number): number {
  return (Math.random() - 0.5) * 2 * maxMeters;
}

export function initializePositions(): void {
  for (const user of DEMO_USERS) {
    if (!positionStore.has(user.id)) {
      positionStore.set(user.id, {
        lat: user.latitude,
        lng: user.longitude,
        lastUpdate: Date.now(),
      });
    }
  }
}

export function getCurrentPosition(userId: string): { lat: number; lng: number } {
  const user = DEMO_USERS.find((u) => u.id === userId);
  if (!user) return { lat: 27.6782, lng: 85.3183 };

  let state = positionStore.get(userId);
  if (!state) {
    state = { lat: user.latitude, lng: user.longitude, lastUpdate: Date.now() };
    positionStore.set(userId, state);
  }

  const now = Date.now();
  const elapsed = now - state.lastUpdate;
  const movesSinceUpdate = Math.floor(elapsed / MOVE_INTERVAL_MS);

  if (movesSinceUpdate > 0) {
    let { lat, lng } = state;

    for (let i = 0; i < movesSinceUpdate; i++) {
      const dLat = randomOffset(MAX_MOVE_METERS) / METERS_PER_LAT;
      const dLng = randomOffset(MAX_MOVE_METERS) / METERS_PER_LNG;
      lat += dLat;
      lng += dLng;
    }

    state.lat = lat;
    state.lng = lng;
    state.lastUpdate = now - (elapsed % MOVE_INTERVAL_MS);
  }

  return { lat: state.lat, lng: state.lng };
}

export function getDistanceBetween(userId1: string, userId2: string): number {
  const pos1 = getCurrentPosition(userId1);
  const pos2 = getCurrentPosition(userId2);

  const dLat = ((pos2.lat - pos1.lat) * Math.PI) / 180;
  const dLng = ((pos2.lng - pos1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((pos1.lat * Math.PI) / 180) *
      Math.cos((pos2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371000 * c;
}

export function getAllPositions(): Array<{ userId: string; firstName: string; lat: number; lng: number }> {
  initializePositions();
  return DEMO_USERS.map((u) => {
    const pos = getCurrentPosition(u.id);
    return { userId: u.id, firstName: u.firstName, ...pos };
  });
}
