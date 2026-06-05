import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchEarthquakeData } from "../lib/earthquakes";
import { calculateMoonPhase } from "../lib/moon";
import { fetchTideData } from "../lib/tides";
import type {
  EarthquakeData,
  LocationData,
  MoonData,
  TideData,
  WeatherData,
} from "../lib/types";
import { fetchWeatherData } from "../lib/weather";
import { useActor } from "./useActor";

export interface FavoriteLocation {
  name: string;
  locationName: string;
  latitude: number;
  longitude: number;
}

export interface FavoriteLocationWithId extends FavoriteLocation {
  id: string;
}

function generateFavoriteId(
  locationName: string,
  latitude: number,
  longitude: number,
): string {
  return `${locationName.toLowerCase().replace(/\s+/g, "-")}-${latitude.toFixed(4)}-${longitude.toFixed(4)}`;
}

// Helper function to check if error is a canister-related error
function isCanisterError(error: unknown): boolean {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return (
      message.includes("canister") ||
      message.includes("unreachable") ||
      message.includes("stopped") ||
      message.includes("not available") ||
      message.includes("etimedout") ||
      message.includes("enetunreach") ||
      message.includes("fetch failed") ||
      message.includes("network") ||
      message.includes("timeout")
    );
  }
  return false;
}

// Backend health check hook
export function useBackendHealth() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ["backend-health"],
    queryFn: async () => {
      if (!actor) {
        throw new Error("Backend actor not available");
      }

      try {
        const response = await actor.healthCheck();
        return response === "OK";
      } catch (error) {
        console.error("Health check failed:", error);
        throw error;
      }
    },
    enabled: !!actor && !isFetching,
    retry: 5,
    retryDelay: (attemptIndex) => {
      // Exponential backoff: 1s, 2s, 4s, 8s, 16s
      return Math.min(1000 * 2 ** attemptIndex, 16000);
    },
    staleTime: 30 * 1000, // Check health every 30 seconds
    refetchInterval: 60 * 1000, // Periodic health check every minute
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

export function useGetAllFavorites() {
  const { actor, isFetching } = useActor();

  return useQuery<FavoriteLocationWithId[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      if (!actor) {
        throw new Error("Backend connection not available");
      }

      try {
        const favorites = await actor.getAllFavorites();

        return favorites.map((fav) => ({
          name: fav.name,
          locationName: fav.locationName,
          latitude: fav.latitude,
          longitude: fav.longitude,
          id: generateFavoriteId(fav.locationName, fav.latitude, fav.longitude),
        }));
      } catch (error) {
        if (isCanisterError(error)) {
          console.warn("Backend canister unreachable, retrying...", error);
          throw error;
        }
        throw error;
      }
    },
    enabled: !!actor && !isFetching,
    retry: (failureCount, error) => {
      // Retry up to 3 times for canister errors
      if (isCanisterError(error) && failureCount < 3) {
        return true;
      }
      return false;
    },
    retryDelay: (attemptIndex) => {
      // Exponential backoff: 1s, 2s, 4s
      return Math.min(1000 * 2 ** attemptIndex, 4000);
    },
    staleTime: 30 * 1000, // Consider data stale after 30 seconds
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

export function useAddFavorite() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      name: string;
      locationName: string;
      latitude: number;
      longitude: number;
    }) => {
      if (!actor) {
        throw new Error(
          "Backend connection not available. Please refresh the page and try again.",
        );
      }

      const id = generateFavoriteId(
        params.locationName,
        params.latitude,
        params.longitude,
      );

      try {
        await actor.addFavorite(
          id,
          params.name,
          params.locationName,
          params.latitude,
          params.longitude,
        );

        return {
          id,
          name: params.name,
          latitude: params.latitude,
          longitude: params.longitude,
        };
      } catch (error) {
        if (isCanisterError(error)) {
          throw new Error(
            "Unable to connect to backend. The canister may be temporarily unavailable. Please try again.",
          );
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    retry: (failureCount, error) => {
      // Retry once for canister errors
      if (isCanisterError(error) && failureCount < 1) {
        return true;
      }
      return false;
    },
    retryDelay: 1000,
  });
}

export function useRemoveFavorite() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) {
        throw new Error(
          "Backend connection not available. Please refresh the page and try again.",
        );
      }

      try {
        await actor.removeFavorite(id);
        return id;
      } catch (error) {
        if (isCanisterError(error)) {
          throw new Error(
            "Unable to connect to backend. The canister may be temporarily unavailable. Please try again.",
          );
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    retry: (failureCount, error) => {
      // Retry once for canister errors
      if (isCanisterError(error) && failureCount < 1) {
        return true;
      }
      return false;
    },
    retryDelay: 1000,
  });
}

export function useWeatherData(location: LocationData) {
  return useQuery<WeatherData>({
    queryKey: ["weather", location.latitude, location.longitude],
    queryFn: () => fetchWeatherData(location),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: !!location,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
  });
}

export function useMoonData(location: LocationData) {
  return useQuery<MoonData>({
    queryKey: ["moon", location.latitude, location.longitude],
    queryFn: () => calculateMoonPhase(location),
    staleTime: 60 * 60 * 1000, // 1 hour
    enabled: !!location,
    retry: 2,
    retryDelay: 1000,
  });
}

export function useTideData(location: LocationData) {
  return useQuery<TideData | null>({
    queryKey: ["tide", location.latitude, location.longitude],
    queryFn: () => fetchTideData(location),
    staleTime: 30 * 60 * 1000, // 30 minutes
    enabled: !!location,
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 5000),
  });
}

export function useEarthquakeData(location: LocationData) {
  return useQuery<EarthquakeData | null>({
    queryKey: ["earthquake", location.latitude, location.longitude],
    queryFn: () => fetchEarthquakeData(location),
    staleTime: 10 * 60 * 1000, // 10 minutes - earthquakes don't change frequently
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
    enabled: !!location,
    retry: 3,
    retryDelay: (attemptIndex) => {
      // Exponential backoff: 1s, 2s, 4s
      return Math.min(1000 * 2 ** attemptIndex, 4000);
    },
  });
}
