import type { LocationData } from "./types";

export async function geocodeLocation(query: string): Promise<LocationData> {
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": "AstroWeather Dashboard",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch location data");
  }

  const data = await response.json();

  if (!data || data.length === 0) {
    throw new Error("Location not found. Please try a different search term.");
  }

  const result = data[0];
  return {
    name: result.display_name,
    latitude: Number.parseFloat(result.lat),
    longitude: Number.parseFloat(result.lon),
  };
}
