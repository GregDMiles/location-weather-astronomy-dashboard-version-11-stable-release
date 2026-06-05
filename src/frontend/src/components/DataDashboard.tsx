import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { AlertCircle, Clock, Loader2, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  useAddFavorite,
  useEarthquakeData,
  useMoonData,
  useTideData,
  useWeatherData,
} from "../hooks/useQueries";
import type { LocationData } from "../lib/types";
import EarthquakeCard from "./EarthquakeCard";
import MoonCard from "./MoonCard";
import TideCard from "./TideCard";
import WeatherCard from "./WeatherCard";

interface DataDashboardProps {
  location: LocationData;
}

export default function DataDashboard({ location }: DataDashboardProps) {
  const [favoriteName, setFavoriteName] = useState("");
  const [localTime, setLocalTime] = useState<string>("");

  const weatherQuery = useWeatherData(location);
  const moonQuery = useMoonData(location);
  const tideQuery = useTideData(location);
  const earthquakeQuery = useEarthquakeData(location);
  const addFavorite = useAddFavorite();

  const handleAddFavorite = async () => {
    if (!favoriteName.trim()) {
      toast.error("Please enter a name for this favorite location");
      return;
    }

    try {
      await addFavorite.mutateAsync({
        name: favoriteName.trim(),
        locationName: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
      });
      toast.success(`Added "${favoriteName}" to favorites`);
      setFavoriteName("");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to add favorite";
      toast.error(errorMessage);
    }
  };

  // Capture local time once when weather data (and timezone) first loads
  useEffect(() => {
    const timezone = weatherQuery.data?.timezone;
    if (!timezone || localTime) return;

    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).formatToParts(now);
    const get = (type: string) =>
      parts.find((p) => p.type === type)?.value ?? "";
    const hour = get("hour");
    const minute = get("minute");
    const dayPeriod = get("dayPeriod");
    const weekday = get("weekday");
    const day = get("day");
    const month = get("month");
    const year = get("year");
    setLocalTime(
      `${hour}:${minute} ${dayPeriod}, ${weekday} ${day} ${month} ${year}`,
    );
  }, [weatherQuery.data?.timezone, localTime]);

  const isLoading =
    weatherQuery.isLoading ||
    moonQuery.isLoading ||
    tideQuery.isLoading ||
    earthquakeQuery.isLoading;
  const hasError =
    weatherQuery.error ||
    moonQuery.error ||
    tideQuery.error ||
    earthquakeQuery.error;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <img
              src="/assets/generated/location-pin.dim_64x64.png"
              alt=""
              className="w-6 h-6"
            />
            {location.name}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <div className="text-sm text-muted-foreground">
              Coordinates: {location.latitude.toFixed(4)}°,{" "}
              {location.longitude.toFixed(4)}°
            </div>
            {localTime && (
              <div
                className="flex items-center gap-1.5 text-sm font-medium text-foreground bg-primary/10 px-3 py-1 rounded-full"
                data-ocid="location.local_time"
              >
                <Clock className="h-3.5 w-3.5 text-primary" />
                <span>{localTime}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Enter a name for this location..."
              value={favoriteName}
              onChange={(e) => setFavoriteName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAddFavorite();
                }
              }}
              disabled={addFavorite.isPending}
            />
            <Button
              onClick={handleAddFavorite}
              disabled={addFavorite.isPending || !favoriteName.trim()}
            >
              {addFavorite.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Star className="mr-2 h-4 w-4" />
                  Add to Favorites
                </>
              )}
            </Button>
          </div>

          {addFavorite.error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {addFavorite.error instanceof Error
                  ? addFavorite.error.message
                  : "Failed to add favorite. Please try again."}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      )}

      {hasError && !isLoading && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load some data. Please check your internet connection and
            try again.
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !hasError && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {moonQuery.data && <MoonCard data={moonQuery.data} />}
            {tideQuery.data !== undefined && (
              <TideCard data={tideQuery.data ?? null} location={location} />
            )}
            {weatherQuery.data && <WeatherCard data={weatherQuery.data} />}
          </div>

          <div className="grid grid-cols-1">
            <EarthquakeCard
              data={earthquakeQuery.data ?? null}
              isLoading={earthquakeQuery.isLoading}
              error={earthquakeQuery.error}
            />
          </div>
        </div>
      )}
    </div>
  );
}
