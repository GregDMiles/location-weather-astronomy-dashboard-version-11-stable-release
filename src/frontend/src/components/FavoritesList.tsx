import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Loader2, MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useGetAllFavorites, useRemoveFavorite } from "../hooks/useQueries";
import type { LocationData } from "../lib/types";

interface FavoritesListProps {
  onLocationSelect: (location: LocationData) => void;
}

export default function FavoritesList({
  onLocationSelect,
}: FavoritesListProps) {
  const {
    data: favorites = [],
    isLoading,
    error,
    refetch,
  } = useGetAllFavorites();
  const removeFavorite = useRemoveFavorite();

  const handleDelete = async (id: string, name: string) => {
    try {
      await removeFavorite.mutateAsync(id);
      toast.success(`Removed "${name}" from favorites`);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to remove favorite";
      toast.error(errorMessage);
    }
  };

  const handleLocationClick = (favorite: (typeof favorites)[0]) => {
    onLocationSelect({
      name: favorite.locationName || favorite.name,
      latitude: favorite.latitude,
      longitude: favorite.longitude,
    });
    toast.success(`Loaded ${favorite.name}`);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <img
              src="/assets/generated/favorite-star.dim_64x64.png"
              alt=""
              className="w-6 h-6"
            />
            Favorite Locations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <img
              src="/assets/generated/favorite-star.dim_64x64.png"
              alt=""
              className="w-6 h-6"
            />
            Favorite Locations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>
                Unable to load favorites. The backend may be temporarily
                unavailable.
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                className="ml-4"
              >
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <img
            src="/assets/generated/favorite-star.dim_64x64.png"
            alt=""
            className="w-6 h-6"
          />
          Favorite Locations
        </CardTitle>
      </CardHeader>
      <CardContent>
        {favorites.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            No favorite locations saved yet. Search for a location and add it to
            favorites!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((favorite) => (
              <button
                key={favorite.id}
                className="border rounded-lg p-4 hover:bg-accent/50 transition-colors cursor-pointer group relative text-left w-full"
                onClick={() => handleLocationClick(favorite)}
                type="button"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                      <h3 className="font-semibold text-sm break-words">
                        {favorite.name}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {favorite.latitude.toFixed(4)}°,{" "}
                      {favorite.longitude.toFixed(4)}°
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(favorite.id, favorite.name);
                    }}
                    disabled={removeFavorite.isPending}
                  >
                    {removeFavorite.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
