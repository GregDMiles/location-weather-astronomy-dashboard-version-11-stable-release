import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Cloud,
  CloudRain,
  Droplets,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from "lucide-react";
import type { WeatherData } from "../lib/types";

interface WeatherCardProps {
  data: WeatherData;
}

export default function WeatherCard({ data }: WeatherCardProps) {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow border-secondary/20 bg-gradient-to-br from-card to-secondary/5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <img
            src="/assets/generated/weather-icon.dim_100x100.png"
            alt="Weather"
            className="w-10 h-10"
          />
          <CardTitle className="text-xl">Weather Conditions</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center py-4">
          <Thermometer className="w-12 h-12 mx-auto mb-2 text-secondary" />
          <p className="text-4xl font-bold text-foreground">
            {data.temperature}°C
          </p>
          <p className="text-sm text-muted-foreground mt-1 capitalize">
            {data.weatherDescription}
          </p>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-secondary" />
              <span className="text-sm text-muted-foreground">Wind Speed</span>
            </div>
            <span className="text-lg font-semibold">{data.windSpeed} km/h</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-secondary" />
              <span className="text-sm text-muted-foreground">
                Precipitation
              </span>
            </div>
            <span className="text-lg font-semibold">
              {data.precipitation} mm
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-secondary" />
              <span className="text-sm text-muted-foreground">Humidity</span>
            </div>
            <span className="text-lg font-semibold">{data.humidity}%</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Sunrise className="h-4 w-4 text-secondary" />
              <span className="text-sm text-muted-foreground">Sunrise</span>
            </div>
            <span className="text-lg font-semibold">{data.sunrise}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Sunset className="h-4 w-4 text-secondary" />
              <span className="text-sm text-muted-foreground">Sunset</span>
            </div>
            <span className="text-lg font-semibold">{data.sunset}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-blue-500/10 rounded-lg">
            <div className="flex items-center gap-2">
              <CloudRain className="h-4 w-4 text-blue-400" />
              <span className="text-sm text-muted-foreground">Last 24h</span>
            </div>
            <span className="text-lg font-semibold">
              {data.rainfallLast24h} mm
            </span>
          </div>
          <div className="flex justify-between items-center p-3 bg-blue-500/10 rounded-lg">
            <div className="flex items-center gap-2">
              <CloudRain className="h-4 w-4 text-blue-300" />
              <span className="text-sm text-muted-foreground">Next 24h</span>
            </div>
            <span className="text-lg font-semibold">
              {data.rainfallNext24h} mm
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
