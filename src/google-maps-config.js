import { GoogleMap, Marker, InfoWindow } from "@react-google-maps/api";

// Use environment variable for API key security
// Create a .env file with: VITE_GOOGLE_MAPS_API_KEY=your_key_here
export const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

export const mapContainerStyle = {
  width: "100%",
  height: "100%",
};
