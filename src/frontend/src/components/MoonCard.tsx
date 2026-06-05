import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { MoonData } from "../lib/types";

interface MoonCardProps {
  data: MoonData;
}

export default function MoonCard({ data }: MoonCardProps) {
  const getMoonEmoji = (phase: string) => {
    const phaseMap: Record<string, string> = {
      "New Moon": "🌑",
      "Waxing Crescent": "🌒",
      "First Quarter": "🌓",
      "Waxing Gibbous": "🌔",
      "Full Moon": "🌕",
      "Waning Gibbous": "🌖",
      "Last Quarter": "🌗",
      "Waning Crescent": "🌘",
    };
    return phaseMap[phase] || "🌙";
  };

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow border-primary/20 bg-gradient-to-br from-card to-primary/5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <img
            src="/assets/generated/moon-phases.dim_400x400.png"
            alt="Moon"
            className="w-10 h-10 rounded-full"
          />
          <CardTitle className="text-xl">Moon Phase</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center py-4">
          <div className="text-6xl mb-2">{getMoonEmoji(data.phase)}</div>
          <p className="text-2xl font-semibold text-foreground">{data.phase}</p>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">Illumination</span>
            <span className="text-lg font-semibold">{data.illumination}%</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
            <span className="text-sm text-muted-foreground">Age</span>
            <span className="text-lg font-semibold">
              {data.age.toFixed(1)} days
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
