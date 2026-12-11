const KAABA = { lat: 21.4225, lng: 39.8262 };
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Initial great-circle bearing to the Kaaba, in degrees clockwise from true north. */
export function qiblaBearing(lat: number, lng: number): number {
  const from = toRadians(lat);
  const to = toRadians(KAABA.lat);
  const delta = toRadians(KAABA.lng - lng);
  const y = Math.sin(delta);
  const x = Math.cos(from) * Math.tan(to) - Math.sin(from) * Math.cos(delta);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

const COMPASS_POINTS = ["north", "north east", "east", "south east", "south", "south west", "west", "north west"];

export function compassPoint(bearing: number): string {
  return COMPASS_POINTS[Math.round(bearing / 45) % 8];
}
