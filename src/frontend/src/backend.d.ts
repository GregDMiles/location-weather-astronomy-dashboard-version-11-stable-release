import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface Coordinates {
    latitude: number;
    longitude: number;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface FavoriteSummary {
    latitude: number;
    name: string;
    longitude: number;
    locationName: string;
}
export interface FavoriteLocation {
    name: string;
    locationName: string;
    coordinates: Coordinates;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface backendInterface {
    addFavorite(id: string, name: string, locationName: string, latitude: number, longitude: number): Promise<void>;
    calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): Promise<number>;
    getAllFavorites(): Promise<Array<FavoriteSummary>>;
    getFavorite(id: string): Promise<FavoriteLocation>;
    getLatestEarthquake(latitude: number, longitude: number): Promise<string>;
    healthCheck(): Promise<string>;
    removeFavorite(id: string): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
}
