export interface WeatherData {
  temperature: number;
  windSpeed: number;
  precipitation: number;
  humidity: number;
  weatherDescription: string;
  sunrise: string;
  sunset: string;
  timezone: string;
  rainfallLast24h: number;
  rainfallNext24h: number;
}

export interface MoonData {
  phase: string;
  illumination: number;
  age: number;
}

export interface TideEvent {
  time: string;
  date: string;
  height: number;
  type: "high" | "low";
}

export interface TideData {
  currentStatus: string;
  nextTides: TideEvent[];
  error?: string;
}

export interface LocationData {
  name: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface EarthquakeData {
  magnitude: number;
  place: string;
  time: string;
  depth: number;
  distance: number;
  latitude: number;
  longitude: number;
  url: string;
}
