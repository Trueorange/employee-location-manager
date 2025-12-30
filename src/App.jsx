import "./App.css";
import {
  GoogleMap,
  Marker,
  InfoWindow,
  useJsApiLoader,
} from "@react-google-maps/api";
// import securityAgentIcon from "./assets/security-agent.svg";
import { GOOGLE_MAPS_API_KEY, mapContainerStyle } from "./google-maps-config";
import React, { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { AddAddressBubble } from "./components/AddAddressBubble";
import { DraggableEmployeeForm } from "./components/DraggableEmployeeForm";
import { geocodeAddress, reverseGeocode } from "./utils/geocoding";
import { initialPins, initialEmployees } from "./data/initialData";
import { floatingButtonStyles } from "./styles/components";
import { pinIconFor, empIconFor } from "./utils/mapIcons";
import { useMapState } from "./hooks/useMapState";
import { useEmployeeState } from "./hooks/useEmployeeState";
import { useSidebarState } from "./hooks/useSidebarState";
// import { useMapControls } from "./hooks/useMapControls";
// import { usePinEditing } from "./hooks/usePinEditing";
// import { useEmployeeMap } from "./hooks/useEmployeeMap";
import { useMapControls } from "./hooks/useMapControls";
import { usePinEditing } from "./hooks/usePinEditing";
import { useEmployeeMap } from "./hooks/useEmployeeMap";
import { useClosestEmployees } from "./hooks/useClosestEmployees";

// Utility function to filter employees based on filter values
function filterEmployees(employees, filterValues) {
  const {
    minHours,
    maxHours,
    minNextWeekHours,
    maxNextWeekHours,
    statuses,
    week40plus,
    weekUnder40,
    nextWeek40plus,
    nextWeekUnder40,
  } = filterValues;

  const hasFilter =
    minHours ||
    maxHours ||
    minNextWeekHours ||
    maxNextWeekHours ||
    statuses.length > 0 ||
    week40plus ||
    weekUnder40 ||
    nextWeek40plus ||
    nextWeekUnder40;

  if (!hasFilter) return employees;

  return employees.filter((emp) => {
    let pass = true;
    const h = Number(emp.hours);
    const n = Number(emp.nextWeekHours);
    if (week40plus) pass = pass && h >= 40;
    if (weekUnder40) pass = pass && h < 40;
    if (minHours) pass = pass && h >= Number(minHours);
    if (maxHours) pass = pass && h <= Number(maxHours);
    if (nextWeek40plus) pass = pass && n >= 40;
    if (nextWeekUnder40) pass = pass && n < 40;
    if (minNextWeekHours) pass = pass && n >= Number(minNextWeekHours);
    if (maxNextWeekHours) pass = pass && n <= Number(maxNextWeekHours);
    if (statuses.length > 0)
      pass = pass && statuses.includes(emp.status || "Active");
    return pass;
  });
}

export default function App() {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
  });

  // Custom hooks for state management
  const {
    pins,
    setPins,
    mapCenter,
    hoveredPin,
    setHoveredPin,
    activePin,
    setActivePin,
    activeEmpPin,
    setActiveEmpPin,
  } = useMapState(initialPins);

  const { employees, setEmployees } = useEmployeeState(initialEmployees);

  // Sidebar filter state
  const [sidebarFilterValues, setSidebarFilterValues] = useState({
    minHours: "",
    maxHours: "",
    minNextWeekHours: "",
    maxNextWeekHours: "",
    statuses: [],
    week40plus: false,
    weekUnder40: false,
    nextWeek40plus: false,
    nextWeekUnder40: false,
  });

  // Pin visibility state
  const [hiddenPinIndices, setHiddenPinIndices] = useState(new Set());
  const [allPinsHidden, setAllPinsHidden] = useState(false);

  // Toggle all pins hidden/shown
  const handleToggleAllPins = () => {
    setAllPinsHidden((prev) => {
      const newState = !prev;
      setHiddenPinIndices(
        newState ? new Set(pins.map((_, i) => i)) : new Set()
      );
      return newState;
    });
  };

  const {
    sidebarWidth,
    activeTab,
    setActiveTab,
    collapsed,
    handleToggleCollapse,
    onResizeStart,
  } = useSidebarState();

  const { mapRef, centerMap } = useMapControls();

  const { editPinIdx, setEditPinIdx, editPinData, setEditPinData } =
    usePinEditing();

  // Employee map functionality
  const {
    showAllEmpPins,
    empPins,
    handleShowAllEmpPins,
    handleHideAllEmpPins,
    onFocusEmployee,
  } = useEmployeeMap(
    employees,
    setEmployees,
    centerMap,
    setActivePin,
    setActiveEmpPin
  );

  // Closest employees functionality
  const {
    closestEmpPins,
    closestMenu,
    findClosestEmployees,
    hideClosestEmployees,
    removeClosestEmployee,
  } = useClosestEmployees(centerMap);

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
  }, []);

  function handleAddPin(pin) {
    setPins((prev) => [...prev, pin]);
    centerMap(pin.lat, pin.lng, 15);
  }
  function handleRemovePin(idx) {
    setPins((prev) => prev.filter((_, i) => i !== idx));
  }
  function handleRenamePin(idx, newName, details) {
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
  }

  // --- Focus handlers (use centerMap to pan/zoom the live map) ---
  function onFocusPin(index) {
    const p = pins[index];
    if (!p || typeof p.lat !== "number" || typeof p.lng !== "number") return;
    setActivePin(index);
    centerMap(p.lat, p.lng, 15);
    setActiveEmpPin(null);
    handleHideAllEmpPins();
    hideClosestEmployees();
  }

  // Refresh functions for future integration with external data sources
  const handleRefreshLocations = async () => {
    console.log("Refreshing locations from external source...");
    // TODO: Implement API call to fetch updated locations
    // Example:
    // try {
    //   const response = await fetch('/api/locations');
    //   const newLocations = await response.json();
    //   // Update locations, add new ones, remove obsolete ones
    //   setPins(newLocations);
    // } catch (error) {
    //   console.error('Failed to refresh locations:', error);
    // }
  };

  const handleRefreshEmployees = async () => {
    console.log("Refreshing employees from external source...");
    // TODO: Implement API call to fetch updated employees
    // Example:
    // try {
    //   const response = await fetch('/api/employees');
    //   const newEmployees = await response.json();
    //   // Update employees, add new ones, remove obsolete ones
    //   setEmployees(newEmployees);
    // } catch (error) {
    //   console.error('Failed to refresh employees:', error);
    // }
  };

  // Handle pin visibility toggle
  const handleTogglePinVisibility = (pinIndex, isNowHidden) => {
    setHiddenPinIndices((prev) => {
      const newSet = new Set(prev);
      if (isNowHidden) {
        newSet.add(pinIndex); // Hide
      } else {
        newSet.delete(pinIndex); // Show
      }
      return newSet;
    });
  };

  // MapControls: Floating map control buttons for add, show/hide all locations, show/hide all employees
  function MapControls({
    onAddLocation,
    onShowHideAllLocations,
    allPinsHidden,
    onHideAllEmployees,
    showAllEmpPins,
    filterEmployees,
    employees,
    sidebarFilterValues,
    handleShowAllEmpPins,
  }) {
    return (
      <div
        style={{
          position: "absolute",
          top: 32,
          right: 32,
          zIndex: 1002,
          display: "flex",
          flexDirection: "column",
          gap: 16,
          alignItems: "center",
          background: "rgba(30, 30, 30, 0.7)",
          borderRadius: 16,
          padding: "16px 8px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.18)",
        }}
      >
        {/* Add Location Button (top) */}

        <AddAddressBubble onAdd={onAddLocation} />

        {/* Show/Hide All Employees Button (bottom) */}
        {/* Show/Hide All Locations Button (now above employees button, below Add) */}
        <button
          onClick={onShowHideAllLocations}
          style={{
            ...floatingButtonStyles.large(32, 75),
            margin: "16px 0 8px 0",
            background: allPinsHidden ? "#d32f2f" : "#1976d2",
            border: "none",
            boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
          title={
            allPinsHidden ? "Show/Unhide All Locations" : "Hide All Locations"
          }
          aria-label={
            allPinsHidden ? "Show/Unhide All Locations" : "Hide All Locations"
          }
        >
          {/* Pin/location icon, visually distinct */}
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <g>
              <ellipse
                cx="16"
                cy="24"
                rx="7"
                ry="6"
                fill="#fff"
                stroke="#1976d2"
                strokeWidth="2"
              />
              <path
                d="M16 6C12 6 9 9.13 9 13.1c0 4.7 6.1 11.2 6.4 11.5.3.3.8.3 1.1 0 .3-.3 6.4-6.8 6.4-11.5C23 9.13 20 6 16 6z"
                fill={allPinsHidden ? "#d32f2f" : "#1976d2"}
                stroke="#fff"
                strokeWidth="2"
              />
              <circle
                cx="16"
                cy="13"
                r="3"
                fill="#fff"
                stroke={allPinsHidden ? "#d32f2f" : "#1976d2"}
                strokeWidth="2"
              />
              {/* Pin tip */}
              <ellipse
                cx="16"
                cy="28"
                rx="2"
                ry="1.2"
                fill={allPinsHidden ? "#d32f2f" : "#1976d2"}
              />
              {allPinsHidden && (
                <line
                  x1="10"
                  y1="8"
                  x2="22"
                  y2="20"
                  stroke="#d32f2f"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
            </g>
          </svg>
        </button>
        {showAllEmpPins ? (
          <button
            onClick={onHideAllEmployees}
            style={floatingButtonStyles.large(32, 150)}
            title="Hide Employee Pins"
            aria-label="Hide Employee Pins"
          >
            {/* Eye-off icon */}
            <svg width="32" height="32" viewBox="0 0 32 32">
              <ellipse cx="16" cy="16" rx="13" ry="9" fill="#d32f2f" />
              <ellipse cx="16" cy="16" rx="7" ry="5" fill="#fff" />
              <ellipse cx="16" cy="16" rx="3" ry="3" fill="#d32f2f" />
              <line
                x1="7"
                y1="25"
                x2="25"
                y2="7"
                stroke="#fff"
                strokeWidth="3"
              />
            </svg>
          </button>
        ) : (
          <button
            onClick={() => {
              const filtered = filterEmployees(employees, sidebarFilterValues);
              handleShowAllEmpPins(filtered);
            }}
            style={floatingButtonStyles.large(32, 150)}
            title="Show All Employee Pins"
            aria-label="Show All Employee Pins"
          >
            {/* Eye icon */}
            <svg width="32" height="32" viewBox="0 0 32 32">
              <ellipse cx="16" cy="16" rx="13" ry="9" fill="#1976d2" />
              <ellipse cx="16" cy="16" rx="7" ry="5" fill="#fff" />
              <ellipse cx="16" cy="16" rx="3" ry="3" fill="#1976d2" />
            </svg>
          </button>
        )}
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ color: "red", padding: 40 }}>
        Failed to load Google Maps API
      </div>
    );
  }
  if (!isLoaded) {
    return <div style={{ color: "#1976d2", padding: 40 }}>Loading map...</div>;
  }

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh" }}>
      <Sidebar
        pins={pins}
        width={sidebarWidth}
        onResizeStart={onResizeStart}
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        onRemovePin={handleRemovePin}
        onRenamePin={handleRenamePin}
        employees={employees}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setEmployees={setEmployees}
        activePin={activePin}
        activeEmpPin={activeEmpPin}
        onFocusPin={onFocusPin}
        onFocusEmployee={onFocusEmployee}
        closestMenu={closestMenu}
        findClosestEmployees={findClosestEmployees}
        hideClosestEmployees={hideClosestEmployees}
        removeClosestEmployee={removeClosestEmployee}
        filterValues={sidebarFilterValues}
        setFilterValues={setSidebarFilterValues}
        onRefreshLocations={handleRefreshLocations}
        onRefreshEmployees={handleRefreshEmployees}
        onTogglePinVisibility={handleTogglePinVisibility}
      />

      <div style={{ flex: 1, position: "relative" }}>
        {/* Map control buttons */}
        <MapControls
          onAddLocation={handleAddPin}
          onShowHideAllLocations={handleToggleAllPins}
          allPinsHidden={allPinsHidden}
          onShowAllEmployees={() => {
            const filtered = filterEmployees(employees, sidebarFilterValues);
            handleShowAllEmpPins(filtered);
          }}
          onHideAllEmployees={handleHideAllEmpPins}
          showAllEmpPins={showAllEmpPins}
          filterEmployees={filterEmployees}
          employees={employees}
          sidebarFilterValues={sidebarFilterValues}
          handleShowAllEmpPins={handleShowAllEmpPins}
        />

        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={{ lat: mapCenter[0], lng: mapCenter[1] }}
          zoom={13}
          onLoad={(map) => {
            mapRef.current = map;
          }}
          onUnmount={() => {
            mapRef.current = null;
          }}
          options={{
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: false,
            zoomControl: false,
            rotateControl: false,
            tiltControl: false,
            clickableIcons: false,
          }}
          onClick={async (e) => {
            if (!e.latLng) return;
            const lat = e.latLng.lat();
            const lng = e.latLng.lng();
            const idx = pins.length;
            setPins((prev) => [
              ...prev,
              { lat, lng, address: {}, color: "#1976d2", name: "", desc: "" },
            ]);
            try {
              const { address } = await reverseGeocode(lat, lng);
              setPins((prev) => {
                const c = [...prev];
                c[idx] = { ...c[idx], address };
                return c;
              });
            } catch {
              setPins((prev) => {
                const c = [...prev];
                c[idx] = { ...c[idx], address: {} };
                return c;
              });
            }
          }}
        >
          {/* Location pins; enlarge if active */}
          {pins
            .map((p, i) => {
              if (
                typeof p.lat !== "number" ||
                typeof p.lng !== "number" ||
                hiddenPinIndices.has(i)
              ) {
                return null;
              }
              const isActive = activePin === i;
              return (
                <Marker
                  key={i}
                  position={{ lat: p.lat, lng: p.lng }}
                  icon={pinIconFor(p, isActive)}
                  onMouseOver={() => setHoveredPin(i)}
                  onMouseOut={() => setHoveredPin(null)}
                  onClick={() => {
                    onFocusPin(i); // clicking map pins also focuses them
                  }}
                  title={p.name || `Pin #${i + 1}`}
                />
              );
            })
            .filter(Boolean)}

          {hoveredPin !== null &&
            pins[hoveredPin] &&
            typeof pins[hoveredPin].lat === "number" && (
              <InfoWindow
                position={{
                  lat: pins[hoveredPin].lat,
                  lng: pins[hoveredPin].lng,
                }}
                onCloseClick={() => setHoveredPin(null)}
                options={{ pixelOffset: { width: 0, height: -40 } }}
              >
                <div style={{ fontWeight: 600 }}>
                  {pins[hoveredPin].name || `Pin #${hoveredPin + 1}`}
                </div>
              </InfoWindow>
            )}

          {activePin !== null &&
            pins[activePin] &&
            typeof pins[activePin].lat === "number" && (
              <InfoWindow
                position={{
                  lat: pins[activePin].lat,
                  lng: pins[activePin].lng,
                }}
                onCloseClick={() => setActivePin(null)}
              >
                {editPinIdx === activePin ? (
                  <div style={{ minWidth: 180 }}>
                    <input
                      value={editPinData.name}
                      onChange={(e) =>
                        setEditPinData((d) => ({ ...d, name: e.target.value }))
                      }
                      placeholder="Name"
                      style={{ width: "100%", marginBottom: 4 }}
                    />
                    <input
                      value={editPinData.address}
                      onChange={(e) =>
                        setEditPinData((d) => ({
                          ...d,
                          address: e.target.value,
                        }))
                      }
                      placeholder="Address"
                      style={{ width: "100%", marginBottom: 4 }}
                    />
                    <textarea
                      value={editPinData.desc}
                      onChange={(e) =>
                        setEditPinData((d) => ({ ...d, desc: e.target.value }))
                      }
                      placeholder="Description"
                      style={{ width: "100%", marginBottom: 4 }}
                    />
                    <button
                      onClick={() => {
                        setPins((prev) =>
                          prev.map((p, idx) =>
                            idx === activePin ? { ...p, ...editPinData } : p
                          )
                        );
                        setEditPinIdx(null);
                      }}
                    >
                      Save
                    </button>
                    <button onClick={() => setEditPinIdx(null)}>Cancel</button>
                  </div>
                ) : (
                  <div style={{ minWidth: 180 }}>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>
                      {pins[activePin].name || `Pin #${activePin + 1}`}
                    </div>
                    <div style={{ fontSize: 13, marginTop: 6 }}>
                      {pins[activePin].address || ""}
                    </div>
                    <div style={{ fontSize: 13, marginTop: 6 }}>
                      {pins[activePin].desc || ""}
                    </div>
                    <div style={{ marginTop: 10, display: "flex", gap: 8 }}>
                      <button
                        onClick={() => {
                          setEditPinIdx(activePin);
                          setEditPinData({
                            name: pins[activePin].name || "",
                            address: pins[activePin].address || "",
                            desc: pins[activePin].desc || "",
                          });
                        }}
                      >
                        Edit
                      </button>
                      <button onClick={() => setActivePin(null)}>Close</button>
                      <button
                        onClick={() => {
                          setPins((prev) =>
                            prev.filter((_, idx) => idx !== activePin)
                          );
                          setActivePin(null);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </InfoWindow>
            )}

          {/* Employee pin (single, enlarged) */}
          {showAllEmpPins &&
            empPins.map((emp, i) => {
              const isActive = true; // only one shown in focus mode
              return (
                <Marker
                  key={`emp-pin-${i}`}
                  position={{ lat: emp.lat, lng: emp.lng }}
                  icon={empIconFor(isActive)}
                  onClick={() => setActiveEmpPin(i)}
                  title={emp.name}
                />
              );
            })}

          {/* Closest employee pins */}
          {closestEmpPins.map((emp, i) => {
            const isActive = false; // Show as smaller pins
            return (
              <Marker
                key={`closest-emp-${emp.idx}-${i}`}
                position={{ lat: emp.lat, lng: emp.lng }}
                icon={empIconFor(isActive)}
                title={`${emp.name} (${emp.dist?.toFixed(2)}km away)`}
              />
            );
          })}

          {activeEmpPin !== null && empPins[0] && (
            <InfoWindow
              position={{ lat: empPins[0].lat, lng: empPins[0].lng }}
              onCloseClick={() => setActiveEmpPin(null)}
            >
              <div style={{ minWidth: 160 }}>
                <b>{empPins[0].name}</b>
                <div style={{ fontSize: 13, marginTop: 6 }}>
                  {empPins[0].address}
                </div>
                <div style={{ fontSize: 13 }}>{empPins[0].phone}</div>
              </div>
            </InfoWindow>
          )}

          {/* Info windows for closest employees when hovered */}
          {closestEmpPins.map((emp, i) => (
            <InfoWindow
              key={`closest-info-${emp.idx}-${i}`}
              position={{ lat: emp.lat, lng: emp.lng }}
              options={{ pixelOffset: { width: 0, height: -30 } }}
            >
              <div style={{ minWidth: 140, fontSize: 12 }}>
                <b>{emp.name}</b>
                <div style={{ marginTop: 4, color: "#666" }}>
                  {emp.dist?.toFixed(2)}km away
                </div>
                <div style={{ marginTop: 2 }}>{emp.phone}</div>
              </div>
            </InfoWindow>
          ))}
        </GoogleMap>
      </div>
    </div>
  );
}
