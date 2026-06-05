import Map "mo:core/Map";
import Text "mo:core/Text";
import Timer "mo:base/Timer";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Float "mo:core/Float";
import Runtime "mo:core/Runtime";



actor LocationDashboard {

  public type Coordinates = {
    latitude : Float;
    longitude : Float;
  };

  public type FavoriteLocation = {
    name : Text;
    locationName : Text;
    coordinates : Coordinates;
  };

  public type Earthquake = {
    magnitude : Float;
    location : Text;
    distance : Float;
    depth : Float;
    time : Int;
    url : Text;
  };

  let favorites = Map.empty<Text, FavoriteLocation>();

  public func addFavorite(id : Text, name : Text, locationName : Text, latitude : Float, longitude : Float) : async () {
    let favorite : FavoriteLocation = {
      name;
      locationName;
      coordinates = {
        latitude;
        longitude;
      };
    };
    favorites.add(id, favorite);
  };

  public func removeFavorite(id : Text) : async () {
    favorites.remove(id);
  };

  public query func getFavorite(id : Text) : async FavoriteLocation {
    switch (favorites.get(id)) {
      case null { Runtime.trap("Favorite not found") };
      case (?favorite) { favorite };
    };
  };

  public type FavoriteSummary = {
    name : Text;
    locationName : Text;
    latitude : Float;
    longitude : Float;
  };

  public query func getAllFavorites() : async [FavoriteSummary] {
    favorites.values().map<FavoriteLocation, FavoriteSummary>(func(fav) {
      {
        name = fav.name;
        locationName = fav.locationName;
        latitude = fav.coordinates.latitude;
        longitude = fav.coordinates.longitude;
      };
    }).toArray();
  };

  // Health check function
  public query func healthCheck() : async Text {
    "OK";
  };

  // Keep-alive function
  func keepAlive() : async () {
    // This function does nothing but keeps the actor alive
  };

  // Set up a recurring timer to call keepAlive every hour
  transient let _keepAliveTimer = Timer.recurringTimer<system>(
    #nanoseconds(60 * 60 * 1_000_000_000), // 1 hour in nanoseconds
    keepAlive,
  );

  // Earthquake feature
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  public func getLatestEarthquake(latitude : Float, longitude : Float) : async Text {
    let url = "https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=" # latitude.toText() # "&longitude=" # longitude.toText() # "&maxradiuskm=500&orderby=time&limit=1";
    await OutCall.httpGetRequest(url, [], transform);
  };

  public func calculateDistance(lat1 : Float, lon1 : Float, lat2 : Float, lon2 : Float) : async Float {
    let earthRadius = 6371.0; // Radius of the Earth in km
    let dLat = degreesToRadians(lat2 - lat1);
    let dLon = degreesToRadians(lon2 - lon1);

    let a = Float.sin(dLat / 2.0) * Float.sin(dLat / 2.0) +
    Float.cos(degreesToRadians(lat1)) * Float.cos(degreesToRadians(lat2)) *
    Float.sin(dLon / 2.0) * Float.sin(dLon / 2.0);

    let c = 2.0 * Float.arctan2(Float.sqrt(a), Float.sqrt(1.0 - a));
    earthRadius * c;
  };

  func degreesToRadians(degrees : Float) : Float {
    degrees * 3.141592653589793 / 180.0;
  };
};

