import { useState } from "react";
import { geocodeAddress } from "../utils/geocoding";
import { fitMapToPoints } from "../utils/mapBounds";

/**
 * Custom hook for managing closest employees functionality
 * @param {Function} centerMap - Function to center and zoom the map
 * @returns {Object} Closest employees state and handlers
 */
export function useClosestEmployees(centerMap) {
  const [closestEmpPins, setClosestEmpPins] = useState([]);
  const [closestMenu, setClosestMenu] = useState({
    open: false,
    pinIdx: null,
    employees: [],
    distances: [],
  });

  /**
   * Calculate distance between two points using Haversine formula
   */
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const toRad = (v) => (v * Math.PI) / 180;
    const R = 6371; // Earth's radius in km
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  /**
   * Find and display closest employees to a location
   */
  const findClosestEmployees = async (
    pin,
    employees,
    count = 3,
    pinIdx = null
  ) => {
    try {
      // Get pin coordinates
      let pinLat = pin.lat;
      let pinLng = pin.lng;

      if (typeof pinLat !== "number" || typeof pinLng !== "number") {
        try {
          const geo = await geocodeAddress(pin.address);
          pinLat = geo.lat;
          pinLng = geo.lng;
        } catch {
          throw new Error("Could not geocode location address");
        }
      }

      // Geocode all employees and calculate distances
      const empWithGeoAndDistance = await Promise.all(
        employees.map(async (emp, idx) => {
          let lat = emp.lat;
          let lng = emp.lng;

          if (typeof lat !== "number" || typeof lng !== "number") {
            try {
              const geo = await geocodeAddress(emp.address);
              lat = geo.lat;
              lng = geo.lng;
            } catch {
              return null; // Skip employees that can't be geocoded
            }
          }

          const distance = calculateDistance(pinLat, pinLng, lat, lng);
          return { ...emp, lat, lng, idx, dist: distance };
        })
      );

      // Filter out null results and sort by distance
      const validEmployees = empWithGeoAndDistance.filter(Boolean);
      const sortedByDistance = validEmployees.sort((a, b) => a.dist - b.dist);
      const closestEmployees = sortedByDistance.slice(0, count);

      // Update state, store all sorted employees and requested count
      setClosestMenu({
        open: true,
        pinIdx,
        employees: closestEmployees,
        distances: closestEmployees.map((emp) => emp.dist),
        allSortedEmployees: sortedByDistance,
        requestedCount: count,
        removedIdxs: new Set(),
      });

      setClosestEmpPins(closestEmployees);

      // Calculate map bounds to show both the pin and closest employees
      const allPoints = [
        { lat: pinLat, lng: pinLng },
        ...closestEmployees.map((emp) => ({ lat: emp.lat, lng: emp.lng })),
      ];

      // Fit map to show all points
      fitMapToPoints(allPoints, centerMap);

      return closestEmployees;
    } catch (error) {
      console.error("Error finding closest employees:", error);
      alert(error.message || "Could not find closest employees");
      return [];
    }
  };

  /**
   * Hide closest employees
   */
  const hideClosestEmployees = () => {
    setClosestMenu({
      open: false,
      pinIdx: null,
      employees: [],
      distances: [],
    });
    setClosestEmpPins([]);
  };

  /**
   * Remove a single employee from the closest list (by original idx)
   */
  const removeClosestEmployee = (empIdx) => {
    setClosestMenu((prev) => {
      const removedIdxs = new Set(prev.removedIdxs || []);
      removedIdxs.add(empIdx);
      const employees = prev.employees.filter((e) => e.idx !== empIdx);
      let newEmployees = employees;
      // Try to add a new closest employee if available, skipping removed
      if (prev.allSortedEmployees && prev.requestedCount) {
        const usedIdxs = new Set(employees.map(e => e.idx));
        for (const emp of prev.allSortedEmployees) {
          if (!usedIdxs.has(emp.idx) && !removedIdxs.has(emp.idx) && newEmployees.length < prev.requestedCount) {
            newEmployees = [...newEmployees, emp];
            usedIdxs.add(emp.idx);
          }
        }
      }
      const distances = newEmployees.map((e) => e.dist);
      const open = newEmployees.length > 0 ? prev.open : false;
      const pinIdx = newEmployees.length > 0 ? prev.pinIdx : null;
      return { ...prev, employees: newEmployees, distances, open, pinIdx, removedIdxs };
    });
    setClosestEmpPins((prev) => {
      let updated = prev.filter((e) => e.idx !== empIdx);
      // Try to add a new closest employee if available, skipping removed
      if (closestMenu && closestMenu.allSortedEmployees && closestMenu.requestedCount) {
        const removedIdxs = new Set((closestMenu.removedIdxs || []));
        removedIdxs.add(empIdx);
        const usedIdxs = new Set(updated.map(e => e.idx));
        for (const emp of closestMenu.allSortedEmployees) {
          if (!usedIdxs.has(emp.idx) && !removedIdxs.has(emp.idx) && updated.length < closestMenu.requestedCount) {
            updated = [...updated, emp];
            usedIdxs.add(emp.idx);
          }
        }
      }
      return updated;
    });
  };

  /**
   * Focus on a specific closest employee
   */
  const focusClosestEmployee = (employee) => {
    if (employee && employee.lat && employee.lng) {
      centerMap(employee.lat, employee.lng, 16);
    }
  };

  return {
    closestEmpPins,
    closestMenu,
    findClosestEmployees,
    hideClosestEmployees,
    focusClosestEmployee,
    removeClosestEmployee,
    setClosestMenu,
    setClosestEmpPins,
  };
}
