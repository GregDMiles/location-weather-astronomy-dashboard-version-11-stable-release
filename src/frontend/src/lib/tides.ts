import type { LocationData, TideData } from "./types";

const STORMGLASS_API_KEY =
  "db5d9126-2c86-11f1-af8e-0242ac120004-db5d922a-2c86-11f1-af8e-0242ac120004";

function formatTideTime(
  isoUtcString: string,
  timezone: string | undefined,
): string {
  const date = new Date(isoUtcString);
  // Use location timezone if available, otherwise fall back to browser local
  const tz = timezone && timezone !== "" ? timezone : undefined;
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: tz,
  }).format(date);
}

function formatTideDate(
  isoUtcString: string,
  timezone: string | undefined,
): string {
  const date = new Date(isoUtcString);
  const tz = timezone && timezone !== "" ? timezone : undefined;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: tz,
  }).format(date);
}

export async function fetchTideData(
  location: LocationData,
): Promise<TideData | null> {
  try {
    const now = new Date();
    const end = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const isoStart = now.toISOString();
    const isoEnd = end.toISOString();

    const url = `https://api.stormglass.io/v2/tide/extremes/point?lat=${location.latitude}&lng=${location.longitude}&start=${encodeURIComponent(isoStart)}&end=${encodeURIComponent(isoEnd)}`;

    const response = await fetch(url, {
      headers: {
        Authorization: STORMGLASS_API_KEY,
      },
    });

    if (response.status === 402 || response.status === 429) {
      // Rate limit or quota exceeded
      return {
        currentStatus: "unavailable",
        nextTides: [],
        error: "Daily request limit reached",
      };
    }

    if (!response.ok) {
      return {
        currentStatus: "unavailable",
        nextTides: [],
        error: "Tidal data unavailable",
      };
    }

    const json = await response.json();

    if (!json.data || !Array.isArray(json.data)) {
      return {
        currentStatus: "unavailable",
        nextTides: [],
        error: "Tidal data unavailable",
      };
    }

    const timezone = location.timezone;

    const nextTides: TideData["nextTides"] = json.data
      .slice(0, 4)
      .map((event: { type: string; time: string; height: number }) => ({
        time: formatTideTime(event.time, timezone),
        date: formatTideDate(event.time, timezone),
        height: Number(event.height.toFixed(2)),
        type: event.type === "high" ? "high" : "low",
      }));

    // Determine current status based on first upcoming tide type
    const currentStatus =
      nextTides.length > 0
        ? nextTides[0].type === "high"
          ? "Tide Rising"
          : "Tide Falling"
        : "unknown";

    return {
      currentStatus,
      nextTides,
    };
  } catch (error) {
    console.error("Error fetching StormGlass tide data:", error);
    return {
      currentStatus: "unavailable",
      nextTides: [],
      error: "Tidal data unavailable",
    };
  }
}
