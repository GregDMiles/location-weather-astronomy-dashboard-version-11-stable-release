import type { LocationData, WeatherData } from "./types";

export async function fetchWeatherData(
  location: LocationData,
): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=sunrise,sunset,precipitation_sum&timezone=auto&past_days=1&forecast_days=1`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to fetch weather data");
  }

  const data = await response.json();
  const current = data.current;
  const daily = data.daily;

  const weatherDescriptions: Record<number, string> = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail",
  };

  // Format sunrise and sunset times to local time (HH:MM format)
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // daily arrays: index 0 = yesterday (past_days=1), index 1 = today, index 2 = tomorrow
  const precipSum: number[] = daily.precipitation_sum ?? [];
  const rainfallLast24h = Number((precipSum[0] ?? 0).toFixed(1));
  const rainfallNext24h = Number((precipSum[2] ?? 0).toFixed(1));

  return {
    temperature: Math.round(current.temperature_2m),
    windSpeed: Math.round(current.wind_speed_10m),
    precipitation: current.precipitation || 0,
    humidity: current.relative_humidity_2m,
    weatherDescription: weatherDescriptions[current.weather_code] || "Unknown",
    sunrise: formatTime(daily.sunrise[1] ?? daily.sunrise[0]),
    sunset: formatTime(daily.sunset[1] ?? daily.sunset[0]),
    timezone: data.timezone || "UTC",
    rainfallLast24h,
    rainfallNext24h,
  };
}
