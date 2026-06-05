import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown, TrendingUp, Waves } from "lucide-react";
import type { LocationData, TideData } from "../lib/types";

interface TideCardProps {
  data: TideData | null;
  location: LocationData;
}

export default function TideCard({ data }: TideCardProps) {
  const isUnavailable =
    !data || data.error || data.currentStatus === "unavailable";

  if (isUnavailable) {
    return (
      <Card className="shadow-lg border-accent/20 bg-gradient-to-br from-card to-accent/5">
        <CardHeader>
          <div className="flex items-center gap-2">
            <img
              src="/assets/generated/tide-waves.dim_100x100.png"
              alt="Tide"
              className="w-10 h-10"
            />
            <CardTitle className="text-xl">Tidal Information</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Waves className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
            <p className="text-sm text-muted-foreground">
              {data?.error ?? "Tidal data not available for this location"}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow border-accent/20 bg-gradient-to-br from-card to-accent/5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <img
            src="/assets/generated/tide-waves.dim_100x100.png"
            alt="Tide"
            className="w-10 h-10"
          />
          <CardTitle className="text-xl">Tidal Information</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center py-3">
          <Waves className="w-10 h-10 mx-auto mb-2 text-accent" />
          <p className="text-xl font-semibold text-foreground capitalize">
            {data.currentStatus}
          </p>
        </div>
        <div className="space-y-2">
          {data.nextTides.slice(0, 4).map((tide, index) => (
            <div
              key={`${tide.date}-${tide.time}-${tide.type}-${index}`}
              className="flex justify-between items-center p-3 bg-muted/50 rounded-lg"
            >
              <div className="flex items-center gap-2">
                {tide.type === "high" ? (
                  <TrendingUp className="h-4 w-4 text-primary flex-shrink-0" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-accent flex-shrink-0" />
                )}
                <span className="text-sm font-medium">
                  {tide.type === "high" ? "High Tide" : "Low Tide"}
                </span>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{tide.time}</p>
                <p className="text-xs text-muted-foreground">
                  {tide.date} &middot; {tide.height.toFixed(2)} m
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
