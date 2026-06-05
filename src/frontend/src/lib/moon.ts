import type { LocationData, MoonData } from "./types";

export function calculateMoonPhase(_location: LocationData): MoonData {
  const now = new Date();

  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  let c = 0;
  let jd = 0;
  let b = 0;

  if (month < 3) {
    const yearAdjusted = year - 1;
    const monthAdjusted = month + 12;
    c = Math.floor(yearAdjusted / 100);
    jd =
      Math.floor(365.25 * yearAdjusted) +
      Math.floor(30.6001 * (monthAdjusted + 1)) +
      day +
      1720994.5;
  } else {
    c = Math.floor(year / 100);
    jd =
      Math.floor(365.25 * year) +
      Math.floor(30.6001 * (month + 1)) +
      day +
      1720994.5;
  }

  b = 2 - c + Math.floor(c / 4);
  jd = jd + b;

  const daysSinceNew = jd - 2451549.5;
  const newMoons = daysSinceNew / 29.53;
  const age = (newMoons - Math.floor(newMoons)) * 29.53;

  const illumination = ((1 - Math.cos((age / 29.53) * 2 * Math.PI)) / 2) * 100;

  let phase = "";
  if (age < 1.84566) {
    phase = "New Moon";
  } else if (age < 5.53699) {
    phase = "Waxing Crescent";
  } else if (age < 9.22831) {
    phase = "First Quarter";
  } else if (age < 12.91963) {
    phase = "Waxing Gibbous";
  } else if (age < 16.61096) {
    phase = "Full Moon";
  } else if (age < 20.30228) {
    phase = "Waning Gibbous";
  } else if (age < 23.99361) {
    phase = "Last Quarter";
  } else if (age < 27.68493) {
    phase = "Waning Crescent";
  } else {
    phase = "New Moon";
  }

  return {
    phase,
    illumination: Math.round(illumination),
    age,
  };
}
