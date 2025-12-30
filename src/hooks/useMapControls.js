import { useRef } from "react";

/**
 * Custom hook for managing Google Maps interactions and centering
 */
export function useMapControls() {
  const mapRef = useRef(null);

  const centerMap = (lat, lng, zoom = 15) => {
    if (mapRef.current) {
      mapRef.current.panTo({ lat, lng });
      if (zoom) mapRef.current.setZoom(zoom);
    }
  };

  const onMapLoad = (map) => {
    mapRef.current = map;
  };

  const onMapUnmount = () => {
    mapRef.current = null;
  };

  return {
    mapRef,
    centerMap,
    onMapLoad,
    onMapUnmount,
  };
}
