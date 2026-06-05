import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, ExternalLink, Loader2 } from "lucide-react";
import type { EarthquakeData } from "../lib/types";

interface EarthquakeCardProps {
  data: EarthquakeData | null;
  isLoading?: boolean;
  error?: Error | null;
}

export default function EarthquakeCard({
  data,
  isLoading,
  error,
}: EarthquakeCardProps) {
  const getMagnitudeColor = (magnitude: number) => {
    if (magnitude >= 7) return "text-red-600 dark:text-red-500";
    if (magnitude >= 5) return "text-orange-500 dark:text-orange-400";
    if (magnitude >= 3) return "text-yellow-600 dark:text-yellow-500";
    return "text-muted-foreground";
  };

  const getMagnitudeSeverity = (magnitude: number) => {
    if (magnitude >= 7) return "Major";
    if (magnitude >= 5) return "Moderate";
    if (magnitude >= 3) return "Light";
    return "Minor";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <img
            src="/assets/generated/earthquake-icon-transparent.dim_100x100.png"
            alt=""
            className="w-6 h-6"
          />
          Recent Earthquakes
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {error && !isLoading && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error.message || "Failed to load earthquake data"}
            </AlertDescription>
          </Alert>
        )}

        {!isLoading && !error && !data && (
          <div className="text-center py-8 text-muted-foreground">
            No recent earthquakes nearby (within 500 km)
          </div>
        )}

        {!isLoading && !error && data && (
          <div className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-sm text-muted-foreground">
                  Magnitude:
                </span>
                <span
                  className={`text-3xl font-bold ${getMagnitudeColor(data.magnitude)}`}
                >
                  {data.magnitude.toFixed(1)}
                </span>
                <span
                  className={`text-sm font-medium ${getMagnitudeColor(data.magnitude)}`}
                >
                  ({getMagnitudeSeverity(data.magnitude)})
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-muted-foreground min-w-[80px]">
                    Location:
                  </span>
                  <span className="font-medium">{data.place}</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground min-w-[80px]">
                    Distance:
                  </span>
                  <span className="font-medium">{data.distance} km away</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground min-w-[80px]">
                    Depth:
                  </span>
                  <span className="font-medium">{data.depth} km</span>
                </div>

                <div className="flex items-start gap-2">
                  <span className="text-muted-foreground min-w-[80px]">
                    Time:
                  </span>
                  <span className="font-medium">{data.time}</span>
                </div>
              </div>

              <a
                href={data.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline mt-2"
              >
                View details on USGS
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
