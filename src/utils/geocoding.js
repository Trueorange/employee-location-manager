import { GOOGLE_MAPS_API_KEY } from "../google-maps-config";

/* ---------------------------
   Geocoding helpers
---------------------------- */
export async function geocodeAddress(address) {
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
    address
  )}&key=${GOOGLE_MAPS_API_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.results.length) throw new Error("Address not found");
  return {
    lat: data.results[0].geometry.location.lat,
    lng: data.results[0].geometry.location.lng,
    display_name: data.results[0].formatted_address,
    address: data.results[0].address_components,
  };
}

export async function reverseGeocode(lat, lng) {
  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${GOOGLE_MAPS_API_KEY}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.results.length) throw new Error("Address not found");
  return { address: data.results[0].formatted_address };
}
