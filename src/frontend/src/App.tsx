import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useEffect, useState } from "react";
import BackendHealthCheck from "./components/BackendHealthCheck";
import DataDashboard from "./components/DataDashboard";
import FavoritesList from "./components/FavoritesList";
import Footer from "./components/Footer";
import Header from "./components/Header";
import LocationSearch from "./components/LocationSearch";
import type { LocationData } from "./lib/types";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 2,
      staleTime: 30 * 1000,
    },
    mutations: {
      retry: 1,
    },
  },
});

function AppContent() {
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(
    null,
  );
  const [_backendReady, setBackendReady] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-accent/5">
      <Header />
      <BackendHealthCheck onHealthCheckComplete={setBackendReady} />
      <main className="flex-1 container mx-auto px-4 py-8 space-y-8">
        <section className="text-center space-y-4 py-8">
          <div className="relative inline-block w-full max-w-4xl">
            <img
              src="/assets/generated/dashboard-hero.dim_800x400.png"
              alt="Dashboard Hero"
              className="w-full rounded-2xl shadow-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/50 to-transparent rounded-2xl flex items-end justify-center pb-8">
              <div className="px-4">
                <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-2">
                  AstroWeather Dashboard
                </h1>
                <p className="text-base md:text-lg text-muted-foreground">
                  Explore live moon phases, tides, and weather for any location
                  on Earth
                </p>
              </div>
            </div>
          </div>
        </section>

        <LocationSearch onLocationSelect={setSelectedLocation} />

        {selectedLocation && <DataDashboard location={selectedLocation} />}

        <FavoritesList onLocationSelect={setSelectedLocation} />
      </main>
      <Footer />
      <Toaster richColors position="top-center" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <AppContent />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
