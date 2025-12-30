/**
 * Utility functions for map bounds and zoom calculations
 */

/**
 * Calculate the bounds that encompass multiple points
 * @param {Array} points - Array of points with lat/lng properties
 * @returns {Object} Bounds object with north, south, east, west
 */
export function calculateBounds(points) {
  if (!points || points.length === 0) return null;

  let north = points[0].lat;
  let south = points[0].lat;
  let east = points[0].lng;
  let west = points[0].lng;

  points.forEach((point) => {
    if (point.lat > north) north = point.lat;
    if (point.lat < south) south = point.lat;
    if (point.lng > east) east = point.lng;
    if (point.lng < west) west = point.lng;
  });

  return { north, south, east, west };
}

/**
 * Calculate center point from bounds
 * @param {Object} bounds - Bounds object with north, south, east, west
 * @returns {Object} Center point with lat/lng
 */
export function getBoundsCenter(bounds) {
  if (!bounds) return null;

  return {
    lat: (bounds.north + bounds.south) / 2,
    lng: (bounds.east + bounds.west) / 2,
  };
}

/**
 * Calculate appropriate zoom level for given bounds
 * @param {Object} bounds - Bounds object with north, south, east, west
 * @param {Object} mapDimensions - Map container dimensions {width, height}
 * @returns {number} Appropriate zoom level
 */
export function calculateZoomLevel(
  bounds,
  mapDimensions = { width: 800, height: 600 }
) {
  if (!bounds) return 13;

  const WORLD_DIM = { height: 256, width: 256 };
  const ZOOM_MAX = 21;

  function latRad(lat) {
    const sin = Math.sin((lat * Math.PI) / 180);
    const radX2 = Math.log((1 + sin) / (1 - sin)) / 2;
    return Math.max(Math.min(radX2, Math.PI), -Math.PI) / 2;
  }

  function zoom(mapPx, worldPx, fraction) {
    return Math.floor(Math.log(mapPx / worldPx / fraction) / Math.LN2);
  }

  const latFraction = (latRad(bounds.north) - latRad(bounds.south)) / Math.PI;
  const lngDiff = bounds.east - bounds.west;
  const lngFraction = (lngDiff < 0 ? lngDiff + 360 : lngDiff) / 360;

  const latZoom = zoom(mapDimensions.height, WORLD_DIM.height, latFraction);
  const lngZoom = zoom(mapDimensions.width, WORLD_DIM.width, lngFraction);

  // Add some padding by reducing zoom level by 1
  return Math.max(1, Math.min(latZoom, lngZoom, ZOOM_MAX) - 1);
}

/**
 * Fit map to show multiple points with appropriate zoom and center
 * @param {Array} points - Array of points with lat/lng properties
 * @param {Function} centerMap - Function to center and zoom the map
 * @param {Object} mapDimensions - Optional map dimensions for zoom calculation
 */
export function fitMapToPoints(points, centerMap, mapDimensions) {
  if (!points || points.length === 0) return;

  if (points.length === 1) {
    // Single point - use default zoom
    centerMap(points[0].lat, points[0].lng, 15);
    return;
  }

  const bounds = calculateBounds(points);
  const center = getBoundsCenter(bounds);
  const zoom = calculateZoomLevel(bounds, mapDimensions);

  if (center && centerMap) {
    centerMap(center.lat, center.lng, zoom);
  }
}
