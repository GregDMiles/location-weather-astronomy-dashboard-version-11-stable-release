import type { EarthquakeData, LocationData } from "./types";

interface USGSFeature {
  id: string;
  properties: {
    mag: number;
    place: string;
    time: number;
    url: string;
  };
  geometry: {
    coordinates: [number, number, number]; // [longitude, latitude, depth]
  };
}

interface USGSResponse {
  features: USGSFeature[];
}

// Calculate distance between two coordinates using Haversine formula
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function fetchEarthquakeData(
  location: LocationData,
): Promise<EarthquakeData | null> {
  try {
    // Search for earthquakes within the last 30 days in a radius around the location
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const startTime = thirtyDaysAgo.toISOString().split("T")[0];
    const endTime = now.toISOString().split("T")[0];

    // Use a radius search (500km) to find nearby earthquakes
    const params = new URLSearchParams({
      format: "geojson",
      starttime: startTime,
      endtime: endTime,
      latitude: location.latitude.toString(),
      longitude: location.longitude.toString(),
      maxradiuskm: "500",
      minmagnitude: "2.5",
      orderby: "time",
      limit: "100",
    });

    const url = `https://earthquake.usgs.gov/fdsnws/event/1/query?${params.toString()}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        if (response.status === 503) {
          throw new Error("USGS service temporarily unavailable");
        }
        if (response.status === 400) {
          throw new Error("Invalid location parameters");
        }
        throw new Error(`USGS API error: ${response.status}`);
      }

      const data: USGSResponse = await response.json();

      if (!data.features || data.features.length === 0) {
        return null;
      }

      // Find the closest earthquake to the location
      let closestQuake: USGSFeature | null = null;
      let minDistance = Number.POSITIVE_INFINITY;

      for (const feature of data.features) {
        const [lon, lat, _depth] = feature.geometry.coordinates;
        const distance = calculateDistance(
          location.latitude,
          location.longitude,
          lat,
          lon,
        );

        if (distance < minDistance) {
          minDistance = distance;
          closestQuake = feature;
        }
      }

      if (!closestQuake) {
        return null;
      }

      const [lon, lat, depth] = closestQuake.geometry.coordinates;
      const quakeTime = new Date(closestQuake.properties.time);

      return {
        magnitude: closestQuake.properties.mag,
        place: closestQuake.properties.place,
        time: quakeTime.toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          timeZoneName: "short",
        }),
        depth: Math.round(depth),
        distance: Math.round(minDistance),
        latitude: lat,
        longitude: lon,
        url: closestQuake.properties.url,
      };
    } catch (fetchError) {
      clearTimeout(timeoutId);
      if (fetchError instanceof Error && fetchError.name === "AbortError") {
        throw new Error("Request timeout - USGS service is slow to respond");
      }
      throw fetchError;
    }
  } catch (error) {
    console.error("Error fetching earthquake data:", error);
    throw error;
  }
}
