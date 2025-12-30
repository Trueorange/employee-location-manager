/**
 * Utility functions for creating map marker icons
 */

/**
 * Creates an SVG icon for map pins
 * @param {string} color - The color of the pin
 * @param {boolean} isActive - Whether the pin is currently active/selected
 * @returns {string} Data URL for the SVG icon
 */
export function makePinSvg(color, isActive) {
  const w = isActive ? 48 : 32;
  const h = isActive ? 72 : 48;
  return (
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg width='${w}' height='${h}' viewBox='0 0 32 48' xmlns='http://www.w3.org/2000/svg'>
        <ellipse cx='16' cy='16' rx='14' ry='14' fill='${color || "#1976d2"}'/>
        <path d='M16 48C16 48 28 28 16 28C4 28 16 48 16 48Z' fill='${
          color || "#1976d2"
        }'/>
        <circle cx='16' cy='16' r='6' fill='white'/>
      </svg>`
    )
  );
}

/**
 * Creates an icon configuration for a location pin
 * @param {Object} pin - The pin object with color property
 * @param {boolean} isActive - Whether the pin is currently active
 * @returns {Object} Icon configuration for Google Maps
 */
export function pinIconFor(pin, isActive) {
  return {
    url: makePinSvg(pin.color, isActive),
    scaledSize: new window.google.maps.Size(
      isActive ? 48 : 32,
      isActive ? 72 : 48
    ),
    anchor: new window.google.maps.Point(
      isActive ? 24 : 16,
      isActive ? 72 : 48
    ),
  };
}

/**
 * Creates an icon configuration for employee markers
 * @param {boolean} isActive - Whether the employee marker is currently active
 * @returns {Object} Icon configuration for Google Maps
 */
export function empIconFor(isActive) {
  const size = isActive ? 48 : 36;
  return {
    url: `data:image/svg+xml;utf8,${encodeURIComponent(`
      <svg width='${size}' height='${size}' viewBox='0 0 36 36' xmlns='http://www.w3.org/2000/svg'>
        <circle cx='18' cy='12' r='9' fill='#388e3c'/>
        <ellipse cx='18' cy='28' rx='14' ry='8' fill='#388e3c'/>
        <circle cx='18' cy='12' r='6' fill='white'/>
      </svg>
    `)}`,
    scaledSize: new window.google.maps.Size(size, size),
    anchor: new window.google.maps.Point(size / 2, size),
  };
}
