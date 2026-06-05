import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { geocodeLocation } from "../lib/geocoding";
import type { LocationData } from "../lib/types";

interface LocationSearchProps {
  onLocationSelect: (location: LocationData) => void;
}

export default function LocationSearch({
  onLocationSelect,
}: LocationSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error("Please enter a location");
      return;
    }

    setIsSearching(true);
    try {
      const location = await geocodeLocation(searchQuery);
      onLocationSelect(location);
      toast.success(`Location found: ${location.name}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to find location",
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <Card className="shadow-lg border-primary/20 bg-gradient-to-br from-card to-primary/5">
      <CardContent className="pt-6">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search for any location (e.g., New York, Tokyo, London)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="pl-10 h-12 text-base"
              disabled={isSearching}
            />
          </div>
          <Button
            onClick={handleSearch}
            disabled={isSearching}
            size="lg"
            className="px-6 w-full sm:w-auto"
          >
            {isSearching ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Search className="h-5 w-5" />
            )}
            <span className="ml-2">Search</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
