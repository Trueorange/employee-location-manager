import { useState, useEffect } from "react";
import { geocodeAddress } from "../utils/geocoding";

/**
 * Custom hook for managing map state including center, pins, and geocoding
 */
export function useMapState(initialPins) {
  const [pins, setPins] = useState(initialPins);
  const [mapCenter, setMapCenter] = useState([45.5017, -73.5673]);
  const [activePin, setActivePin] = useState(null);
  const [hoveredPin, setHoveredPin] = useState(null);

  // Geocode all pins on mount
  useEffect(() => {
    async function geocodeAllPins() {
      const updated = await Promise.all(
        pins.map(async (pin) => {
          if (pin.address && !pin.lat) {
            try {
              const geo = await geocodeAddress(pin.address);
              return { ...pin, lat: geo.lat, lng: geo.lng };
            } catch {
              return pin;
            }
          }
          return pin;
        })
      );
      setPins(updated);
    }
    geocodeAllPins();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  const handleAddPin = (pin) => {
    setPins((prev) => [...prev, pin]);
  };

  const handleRemovePin = (idx) => {
    setPins((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleRenamePin = (idx, newName, details) => {
    setPins((prev) =>
      prev.map((p, i) => {
        if (i !== idx) return p;
        if (details) {
          return {
            ...p,
            address: details.address,
            desc: details.desc,
            color: details.color,
          };
        }
        if (typeof newName === "string") {
          return { ...p, name: newName };
        }
        return p;
      })
    );
  };

  return {
    pins,
    setPins,
    mapCenter,
    setMapCenter,
    activePin,
    setActivePin,
    hoveredPin,
    setHoveredPin,
    handleAddPin,
    handleRemovePin,
    handleRenamePin,
  };
}
