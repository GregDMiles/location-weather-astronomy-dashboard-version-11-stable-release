import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useBackendHealth } from "../hooks/useQueries";

export default function Header() {
  const { theme, setTheme } = useTheme();
  const { data: isHealthy, isLoading: isCheckingHealth } = useBackendHealth();

  return (
    <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/assets/generated/moon-phases.dim_400x400.png"
            alt="AstroWeather Logo"
            className="w-10 h-10"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">AstroWeather</h1>
              <Badge variant="outline" className="text-xs font-mono">
                v11
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Moon, Tides & Weather
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!isCheckingHealth && (
            <Badge
              variant={isHealthy ? "default" : "destructive"}
              className="hidden sm:flex"
            >
              <span
                className={`w-2 h-2 rounded-full mr-2 ${isHealthy ? "bg-green-500 animate-pulse" : "bg-red-500"}`}
              />
              {isHealthy ? "Connected" : "Disconnected"}
            </Badge>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>
        </div>
      </div>
    </header>
  );
}
