import "./App.css";
import {
  GoogleMap,
  Marker,
  InfoWindow,
  useJsApiLoader,
} from "@react-google-maps/api";
import securityAgentIcon from "./assets/security-agent.svg";
import { GOOGLE_MAPS_API_KEY, mapContainerStyle } from "./google-maps-config";
import React, { useState, useRef, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { AddAddressBubble } from "./components/AddAddressBubble";
import { DraggableEmployeeForm } from "./components/DraggableEmployeeForm";
import { geocodeAddress } from "./utils/geocoding";
import { initialPins, initialEmployees } from "./data/initialData";



/* ---------------------------
   Sidebar
---------------------------- */
function Sidebar({
  pins,
  width,
  onResizeStart,
  collapsed,
  onToggleCollapse,
  onRemovePin,
  onRenamePin,
  employees,
  activeTab,
  setActiveTab,

  // handlers/state for focusing & highlighting
  activePin,
  activeEmpPin,
  onFocusPin,
  onFocusEmployee,
  setEmployees,
}) {
  const [expanded, setExpanded] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [editError, setEditError] = useState("");

  // Closest employees state
  const [closestMenu, setClosestMenu] = useState({ open: false, pinIdx: null, employees: [], distances: [], anchor: null });

  function startEdit(key, value) {
    setEditing(key);
    setEditValue(value);
  }

  async function finishEdit(key) {
    setEditError("");
    if (key.startsWith("pin-name-")) {
      const idx = parseInt(key.replace("pin-name-", ""));
      onRenamePin(idx, editValue);
      setEditing(null);
      setEditValue("");
    } else if (key.startsWith("pin-details-")) {
      const idx = parseInt(key.replace("pin-details-", ""));
      try {
        const result = await geocodeAddress(editValue.address);
        onRenamePin(idx, undefined, {
          ...editValue,
          address: result.display_name,
        });
        setEditing(null);
        setEditValue("");
      } catch {
        setEditError("Address not found.");
      }
    } else if (key.startsWith("emp-")) {
      const idx = parseInt(key.replace("emp-", ""));
      let addressValid = true;
      try {
        await geocodeAddress(editValue.address);
      } catch {
        addressValid = false;
      }
      const updated = employees.map((e, j) =>
        j === idx
          ? {
              ...e,
              name: editValue.name,
              address: editValue.address,
              phone: editValue.phone,
            }
          : e
      );
      setEmployees(updated);
      setEditing(null);
      setEditValue("");
      if (!addressValid) setEditError("Address not found.");
    }
  }

  return (
    <div
      style={{
        width: collapsed ? 0 : width,
        minWidth: collapsed ? 0 : 180,
        maxWidth: 400,
        background: "#181c2f",
        color: "#fff",
        transition: "width 0.2s cubic-bezier(.4,0,.2,1)",
        overflow: "hidden",
        boxShadow: collapsed ? "none" : "2px 0 12px 0 rgba(20,33,61,0.10)",
        zIndex: 1000,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        padding: 0,
        boxSizing: "border-box",
      }}
    >
      {/* Collapse button anchored to the sidebar edge (no lag) */}
      {!collapsed && (
        <button
          onClick={onToggleCollapse}
          title="Collapse sidebar"
          aria-label="Collapse sidebar"
          style={{
            position: "absolute",
            right: -19, // half of the 38px button to sit centered on the edge
            top: 28,
            zIndex: 3001,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            width: 38,
            height: 38,
            background: "#1976d2",
            borderRadius: "50%",
            border: "none",
            boxShadow: "0 1px 4px rgba(20,33,61,0.10)",
            transition: "transform 0.12s ease",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 38 38">
            <polyline
              points="26,8 12,19 26,30"
              fill="none"
              stroke="#fff"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: collapsed ? 0 : "18px 24px 12px 16px",
          boxSizing: "border-box",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
        className="sidebar-scroll-hide"
      >
        <div
          style={{
            display: "flex",
            gap: 8,
            margin: "18px 0 10px 0",
            alignItems: "center",
            position: "relative",
          }}
        >
          <button
            onClick={() => setActiveTab("pins")}
            style={{
              background: activeTab === "pins" ? "#22305a" : "#181c2f",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              padding: "7px 16px",
              fontWeight: 600,
              cursor: "pointer",
              fontSize: 15,
              flex: 1,
              minWidth: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            Locations
          </button>
          <button
            onClick={() => setActiveTab("employees")}
            style={{
              background: activeTab === "employees" ? "#22305a" : "#181c2f",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              padding: "7px 16px",
              fontWeight: 600,
              cursor: "pointer",
              fontSize: 15,
              flex: 1,
              minWidth: 0,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            Employees
          </button>
        </div>

        {/* Floating expand button when sidebar is collapsed */}
        {collapsed && (
          <button
            onClick={onToggleCollapse}
            style={{
              position: "fixed",
              left: 0,
              top: 80,
              zIndex: 3000,
              background: "#1976d2",
              color: "#fff",
              border: "none",
              borderRadius: "0 18px 18px 0",
              width: 32,
              height: 48,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 8px rgba(20,33,61,0.18)",
              cursor: "pointer",
            }}
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <svg width="18" height="18" viewBox="0 0 20 20">
              <polyline
                points="7,5 13,10 7,15"
                fill="none"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}

        {/* Locations */}
        {!collapsed && activeTab === "pins" && (
          <>
            <h2
              style={{
                margin: "0 0 18px 0",
                fontWeight: 700,
                fontSize: 22,
                letterSpacing: 1,
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                display: "block",
              }}
            >
              Locations
            </h2>
            <ol style={{ paddingLeft: 0, width: "100%" }}>
              {pins.map((pin, i) => {
                const isExpanded = expanded === `pin-${i}`;
                const isEditingName = editing === `pin-name-${i}`;
                const isEditingDetails = editing === `pin-details-${i}`;
                const invalid = !!(pin.address && !pin.lat);
                return (
                  <li
                    key={i}
                    style={{
                      marginBottom: 14,
                      position: "relative",
                      background: isExpanded
                        ? "#22305a"
                        : invalid
                        ? "#8b2323"
                        : "#1f2a48",
                      borderRadius: 10,
                      padding: isExpanded ? "14px 16px" : "8px 12px",
                      boxShadow: isExpanded
                        ? "0 4px 16px 0 rgba(20,33,61,0.13)"
                        : "0 2px 8px 0 rgba(20,33,61,0.08)",
                      color: "#fff",
                      listStyle: "none",
                      cursor: "pointer",
                      border: activePin === i ? "2px solid #fff" : "none",
                      transition: "all 0.15s",
                    }}
                    onClick={() => {
                      setExpanded(isExpanded ? null : `pin-${i}`);
                      onFocusPin(i); // focus map & clear employee pins
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{ display: "flex", alignItems: "center", gap: 8 }}
                      >
                        <span
                          style={{
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            background: pin.color || "#1976d2",
                            border: "2px solid #fff",
                            display: "inline-block",
                          }}
                        />
                        <span
                          style={{
                            fontWeight: 600,
                            fontSize: 15,
                            display: "inline-block",
                            width: "fit-content",
                            cursor: "pointer",
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditing(`pin-name-${i}`);
                            setEditValue(pin.name || "");
                          }}
                          title="Edit location name"
                        >
                          {isEditingName ? (
                            <input
                              value={editValue}
                              autoFocus
                              onChange={(e) => setEditValue(e.target.value)}
                              onClick={(e) => e.stopPropagation()}
                              onBlur={() => {
                                finishEdit(`pin-name-${i}`);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") finishEdit(`pin-name-${i}`);
                                if (e.key === "Escape") setEditing(null);
                              }}
                              style={{
                                width: `${Math.max(2, editValue.length) + 1}ch`,
                                minWidth: 24,
                                maxWidth: 180,
                                borderRadius: 4,
                                border: "1px solid #444",
                                padding: 4,
                                background: "#222",
                                color: "#fff",
                                fontWeight: 600,
                                fontSize: 15,
                              }}
                            />
                          ) : (
                            pin.name || `Location #${i + 1}`
                          )}
                        </span>
                      </span>

                      <span style={{ display: "flex", gap: 6 }}>
                        <span
                          title="Show closest employees to this location"
                          style={{ cursor: "pointer" }}
                          onClick={async (e) => {
                            e.stopPropagation();
                            const x = Number(prompt("How many closest employees do you want to see?", "3"));
                            if (!x || isNaN(x) || x < 1) return;
                            // Get pin lat/lng
                            let pinLat = pin.lat, pinLng = pin.lng;
                            if (typeof pinLat !== "number" || typeof pinLng !== "number") {
                              try {
                                const geo = await geocodeAddress(pin.address);
                                pinLat = geo.lat; pinLng = geo.lng;
                              } catch { alert("Could not geocode location address"); return; }
                            }
                            // Geocode all employees
                            const empWithGeo = await Promise.all(
                              employees.map(async (emp, idx) => {
                                let lat = emp.lat, lng = emp.lng;
                                if (typeof lat !== "number" || typeof lng !== "number") {
                                  try {
                                    const geo = await geocodeAddress(emp.address);
                                    lat = geo.lat; lng = geo.lng;
                                  } catch { return null; }
                                }
                                // Haversine distance
                                function toRad(v) { return (v * Math.PI) / 180; }
                                const R = 6371;
                                const dLat = toRad(pinLat - lat);
                                const dLng = toRad(pinLng - lng);
                                const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat)) * Math.cos(toRad(pinLat)) * Math.sin(dLng/2)**2;
                                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                                const dist = R * c;
                                return { ...emp, lat, lng, idx, dist };
                              })
                            );
                            const filtered = empWithGeo.filter(Boolean).sort((a, b) => a.dist - b.dist).slice(0, x);
                            setClosestMenu({ open: true, pinIdx: i, employees: filtered, anchor: e.currentTarget, distances: filtered.map(e => e.dist) });
                            if (typeof window.setClosestEmpPins === 'function') window.setClosestEmpPins(filtered);
                          }}
                        >
      {/* Closest Employees Menu */}
      {closestMenu.open && (
        <div style={{
          position: "fixed",
          left: (closestMenu.anchor?.getBoundingClientRect().right || 200) + 8,
          top: (closestMenu.anchor?.getBoundingClientRect().top || 100),
          zIndex: 4000,
          background: "#222b",
          color: "#fff",
          borderRadius: 10,
          boxShadow: "0 2px 16px rgba(20,33,61,0.25)",
          padding: 18,
          minWidth: 260,
        }}>
          <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 10 }}>Closest Employees</div>
          {closestMenu.employees.length === 0 && <div>No employees found.</div>}
          <ol style={{ paddingLeft: 0, margin: 0 }}>
            {closestMenu.employees.map((emp, idx) => (
              <li key={emp.idx} style={{ marginBottom: 10, listStyle: "none", borderBottom: "1px solid #333", paddingBottom: 6 }}>
                <div style={{ fontWeight: 600 }}>{emp.name}</div>
                <div style={{ fontSize: 13 }}>{emp.address}</div>
                <div style={{ fontSize: 13 }}>{emp.phone}</div>
                <div style={{ fontSize: 13, color: "#bfc8e6" }}>{emp.dist.toFixed(2)} km</div>
              </li>
            ))}
          </ol>
          <button style={{ marginTop: 10, background: "#1976d2", color: "#fff", border: "none", borderRadius: 5, padding: "6px 16px", fontWeight: 600, cursor: "pointer" }}
            onClick={() => { setClosestMenu({ open: false, pinIdx: null, employees: [], distances: [], anchor: null }); if (typeof window.setClosestEmpPins === 'function') window.setClosestEmpPins([]); }}>
            Close
          </button>
        </div>
      )}
                          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                            <rect
                              x="4"
                              y="10"
                              width="12"
                              height="6"
                              rx="2"
                              stroke="#fff"
                              strokeWidth="1.5"
                            />
                            <rect
                              x="6"
                              y="4"
                              width="8"
                              height="4"
                              rx="1"
                              stroke="#fff"
                              strokeWidth="1.5"
                            />
                            <rect x="8" y="14" width="4" height="2" rx="1" fill="#fff" />
                          </svg>
                        </span>
                        <span
                          title="Show/hide on map"
                          style={{ cursor: "pointer" }}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        >
                          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                            <ellipse
                              cx="10"
                              cy="10"
                              rx="7"
                              ry="4"
                              stroke="#fff"
                              strokeWidth="1.5"
                            />
                            <circle cx="10" cy="10" r="2" fill="#fff" />
                          </svg>
                        </span>
                      </span>
                    </div>

                    {isExpanded &&
                      (isEditingDetails ? (
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            await finishEdit(`pin-details-${i}`);
                          }}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                            position: "relative",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div style={{ paddingTop: 8 }}>
                            <b>Address:</b>
                            <input
                              value={editValue.address}
                              onChange={(e) =>
                                setEditValue((v) => ({
                                  ...v,
                                  address: e.target.value,
                                }))
                              }
                              style={{
                                width: "100%",
                                borderRadius: 4,
                                border: "1px solid #444",
                                padding: 4,
                                background: "#222",
                                color: "#fff",
                                marginTop: 2,
                              }}
                            />
                          </div>
                          <div>
                            <b>Description:</b>
                            <textarea
                              value={editValue.desc}
                              onChange={(e) =>
                                setEditValue((v) => ({
                                  ...v,
                                  desc: e.target.value,
                                }))
                              }
                              rows={3}
                              wrap="soft"
                              style={{
                                width: "100%",
                                minHeight: 48,
                                borderRadius: 4,
                                border: "1px solid #444",
                                padding: 6,
                                background: "#222",
                                color: "#fff",
                                marginTop: 2,
                                resize: "vertical",
                                fontSize: 14,
                                boxSizing: "border-box",
                              }}
                            />
                          </div>
                          <div>
                            <b>Color:</b>
                            <div
                              style={{
                                display: "flex",
                                gap: 8,
                                marginTop: 2,
                                justifyContent: "center",
                              }}
                            >
                              {PIN_COLORS.map((c) => {
                                const colorNames = {
                                  "#1976d2": "Blue",
                                  "#d32f2f": "Red",
                                  "#388e3c": "Green",
                                  "#fbc02d": "Yellow",
                                  "#7b1fa2": "Purple",
                                };
                                return (
                                  <div
                                    key={c}
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      alignItems: "center",
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setEditValue((v) => ({
                                          ...v,
                                          color: c,
                                        }))
                                      }
                                      style={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 8,
                                        border:
                                          editValue.color === c
                                            ? "2.5px solid #fff"
                                            : "1px solid #444",
                                        background: c,
                                        cursor: "pointer",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        marginBottom: 2,
                                      }}
                                      aria-label={`Choose color ${colorNames[c]}`}
                                    />
                                    {editValue.color === c && (
                                      <span
                                        style={{
                                          color: "#fff",
                                          fontSize: 13,
                                          fontWeight: 600,
                                          marginTop: 2,
                                          textAlign: "center",
                                          minWidth: 40,
                                        }}
                                      >
                                        {colorNames[c]}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          <div
                            style={{
                              marginTop: 8,
                              display: "flex",
                              gap: 8,
                              justifyContent: "flex-start",
                              alignItems: "center",
                            }}
                          >
                            <button
                              type="submit"
                              style={{
                                background: "#1976d2",
                                color: "#fff",
                                border: "none",
                                borderRadius: 4,
                                padding: "4px 10px",
                                fontWeight: 600,
                                cursor: "pointer",
                              }}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(null);
                                setEditError("");
                              }}
                              style={{
                                background: "#444",
                                color: "#fff",
                                border: "none",
                                borderRadius: 4,
                                padding: "4px 10px",
                                fontWeight: 600,
                                cursor: "pointer",
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                          {editError && (
                            <div
                              style={{
                                color: "#ff5252",
                                fontWeight: 600,
                                marginTop: 2,
                              }}
                            >
                              {editError}
                            </div>
                          )}
                        </form>
                      ) : (
                        <>
                          <div>
                            <b>Address:</b>{" "}
                            {typeof pin.address === "string"
                              ? pin.address
                              : pin.address?.formatted_address || ""}
                          </div>
                          <div
                            style={{
                              wordBreak: "break-word",
                              whiteSpace: "pre-wrap",
                              overflowWrap: "break-word",
                            }}
                          >
                            <b>Description:</b> {pin.desc}
                          </div>
                          <div>
                            <b>Color:</b>{" "}
                            <span style={{ color: pin.color, fontWeight: 600 }}>
                              {(() => {
                                const colorNames = {
                                  "#1976d2": "Blue",
                                  "#d32f2f": "Red",
                                  "#388e3c": "Green",
                                  "#fbc02d": "Yellow",
                                  "#7b1fa2": "Purple",
                                };
                                return colorNames[pin.color] || pin.color;
                              })()}
                            </span>
                          </div>
                          <div
                            style={{
                              marginTop: 10,
                              display: "flex",
                              gap: 8,
                              justifyContent: "flex-end",
                            }}
                          >
                            <span
                              title="Edit"
                              style={{ cursor: "pointer" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditing(`pin-details-${i}`);
                                setEditValue({
                                  address:
                                    typeof pin.address === "string"
                                      ? pin.address
                                      : pin.address?.formatted_address || "",
                                  desc: pin.desc || "",
                                  color: pin.color || "#1976d2",
                                });
                              }}
                            >
                              <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                <path
                                  d="M3 17l2-2h2l8-8-2-2-8 8v2z"
                                  stroke="#fff"
                                  strokeWidth="1.5"
                                />
                                <path
                                  d="M14 6l2-2a1.414 1.414 0 0 1 2 2l-2 2"
                                  stroke="#fff"
                                  strokeWidth="1.5"
                                />
                              </svg>
                            </span>
                            <span
                              title="Delete"
                              style={{ cursor: "pointer" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemovePin(i);
                              }}
                            >
                              <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                                <line
                                  x1="5"
                                  y1="5"
                                  x2="15"
                                  y2="15"
                                  stroke="#ff5252"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                />
                                <line
                                  x1="15"
                                  y1="5"
                                  x2="5"
                                  y2="15"
                                  stroke="#ff5252"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </span>
                          </div>
                        </>
                      ))}
                  </li>
                );
              })}
            </ol>
          </>
        )}

        {/* Employees */}
        {!collapsed && activeTab === "employees" && (
          <>
            <h2
              style={{
                margin: "0 0 18px 0",
                fontWeight: 700,
                fontSize: 22,
                letterSpacing: 1,
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                display: "block",
              }}
            >
              Employees
            </h2>
            <ol style={{ paddingLeft: 0, width: "100%" }}>
              {employees.map((emp, i) => {
                const isExpanded = expanded === `emp-${i}`;
                const invalid =
                  !!(emp.address && (!emp.address.match(/\d/) || emp.address.includes("redacted")));
                return (
                  <li
                    key={i}
                    style={{
                      marginBottom: 14,
                      position: "relative",
                      background: isExpanded
                        ? "#22305a"
                        : invalid
                        ? "#8b2323"
                        : "#1f2a48",
                      borderRadius: 10,
                      padding: isExpanded ? "14px 16px" : "8px 12px",
                      boxShadow: isExpanded
                        ? "0 4px 16px 0 rgba(20,33,61,0.13)"
                        : "0 2px 8px 0 rgba(20,33,61,0.08)",
                      color: "#fff",
                      listStyle: "none",
                      cursor: "pointer",
                      border: activeEmpPin === i ? "2px solid #fff" : "none",
                      transition: "all 0.15s",
                    }}
                    onClick={async () => {
                      setExpanded(isExpanded ? null : `emp-${i}`);
                      onFocusEmployee(i); // centers map, shows ONE guard pin, clears location pin
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: 15,
                          display: "inline-block",
                          width: "fit-content",
                          cursor: "pointer",
                        }}
                        title="Employee name"
                      >
                        {emp.name}
                      </span>
                      <span
                        title="Edit employee info"
                        style={{ cursor: "pointer" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(`emp-${i}`, { ...emp });
                        }}
                      >
                        <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                          <path
                            d="M3 17l2-2h2l8-8-2-2-8 8v2z"
                            stroke="#fff"
                            strokeWidth="1.5"
                          />
                          <path
                            d="M14 6l2-2a1.414 1.414 0 0 1 2 2l-2 2"
                            stroke="#fff"
                            strokeWidth="1.5"
                          />
                        </svg>
                      </span>
                    </div>
                    {isExpanded && (
                      <div
                        style={{
                          marginTop: 10,
                          fontSize: 14,
                          color: "#e0e6f7",
                        }}
                      >
                        <div>
                          <b>Address:</b> {emp.address}
                        </div>
                        <div>
                          <b>Phone:</b> {emp.phone}
                        </div>
                        {emp.hours && (
                          <div>
                            <b>Hours Scheduled:</b> {emp.hours}
                          </div>
                        )}
                      </div>
                    )}
                    {editing === `emp-${i}` && (
                      <div
                        style={{
                          marginTop: 10,
                          background: "#181c2f",
                          borderRadius: 8,
                          padding: 10,
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div style={{ marginBottom: 6 }}>
                          <b>Edit Employee Info</b>
                        </div>
                        <input
                          value={editValue.name}
                          placeholder="Name"
                          autoFocus
                          onChange={(e) =>
                            setEditValue({ ...editValue, name: e.target.value })
                          }
                          style={{
                            width: "100%",
                            marginBottom: 6,
                            borderRadius: 4,
                            border: "1px solid #444",
                            padding: 4,
                            background: "#222",
                            color: "#fff",
                          }}
                        />
                        <input
                          value={editValue.address}
                          placeholder="Address"
                          onChange={(e) =>
                            setEditValue({
                              ...editValue,
                              address: e.target.value,
                            })
                          }
                          style={{
                            width: "100%",
                            marginBottom: 6,
                            borderRadius: 4,
                            border: "1px solid #444",
                            padding: 4,
                            background: "#222",
                            color: "#fff",
                          }}
                        />
                        <input
                          value={editValue.phone}
                          placeholder="Phone"
                          onChange={(e) =>
                            setEditValue({
                              ...editValue,
                              phone: e.target.value,
                            })
                          }
                          style={{
                            width: "100%",
                            marginBottom: 6,
                            borderRadius: 4,
                            border: "1px solid #444",
                            padding: 4,
                            background: "#222",
                            color: "#fff",
                          }}
                        />
                        <button
                          onClick={() => {
                            const updated = employees.map((e, j) =>
                              j === i ? { ...e, ...editValue } : e
                            );
                            setEmployees(updated);
                            setEditing(null);
                          }}
                          style={{
                            background: "#1976d2",
                            color: "#fff",
                            border: "none",
                            borderRadius: 4,
                            padding: "4px 10px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditing(null)}
                          style={{
                            marginLeft: 8,
                            background: "#444",
                            color: "#fff",
                            border: "none",
                            borderRadius: 4,
                            padding: "4px 10px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>

      {/* Sidebar resize handle */}
      {!collapsed && (
        <div
          onMouseDown={onResizeStart}
          onTouchStart={onResizeStart}
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: 8,
            height: "100%",
            cursor: "ew-resize",
            zIndex: 20,
            background: "rgba(25,118,210,0.08)",
          }}
        />
      )}
    </div>
  );
}

/* ---------------------------
   AddAddressBubble
---------------------------- */
const PIN_COLORS = ["#1976d2", "#d32f2f", "#388e3c", "#fbc02d", "#7b1fa2"];

function AddAddressBubble({ onAdd, sidebarWidth, collapsed }) {
  const [address, setAddress] = useState("");
  const [color, setColor] = useState(PIN_COLORS[0]);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  const [pos, setPos] = useState({ x: window.innerWidth - 260, y: 32 });
  const [dragging, setDragging] = useState(false);
  const offset = useRef({ x: 0, y: 0 });

  const getSidebarPx = React.useCallback(() => {
    if (collapsed) return 32;
    if (typeof sidebarWidth === "string" && sidebarWidth.endsWith("vw")) {
      return (parseFloat(sidebarWidth) / 100) * window.innerWidth;
    }
    if (typeof sidebarWidth === "string" && sidebarWidth.endsWith("px")) {
      return parseFloat(sidebarWidth);
    }
    return Number(sidebarWidth) || 0;
  }, [sidebarWidth, collapsed]);

  const clampPosition = React.useCallback(
    (x, y) => {
      const minX = getSidebarPx();
      const maxX = window.innerWidth - 220;
      const minY = 0;
      const maxY = window.innerHeight - 180;
      return {
        x: Math.max(minX + 8, Math.min(x, maxX)),
        y: Math.max(minY + 8, Math.min(y, maxY)),
      };
    },
    [getSidebarPx]
  );

  function onDragStart(e) {
    e.preventDefault();
    setDragging(true);
    const clientX = e.type === "touchstart" ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === "touchstart" ? e.touches[0].clientY : e.clientY;
    offset.current = {
      x: clientX - pos.x,
      y: clientY - pos.y,
    };
    document.body.style.userSelect = "none";
  }

  useEffect(() => {
    function onDrag(e) {
      if (!dragging) return;
      const clientX = e.type === "touchmove" ? e.touches[0].clientX : e.clientX;
      const clientY = e.type === "touchmove" ? e.touches[0].clientY : e.clientY;
      const { x, y } = clampPosition(
        clientX - offset.current.x,
        clientY - offset.current.y
      );
      setPos({ x, y });
    }
    function onDragEnd() {
      setDragging(false);
      document.body.style.userSelect = "";
    }
    if (dragging) {
      window.addEventListener("mousemove", onDrag);
      window.addEventListener("mouseup", onDragEnd);
      window.addEventListener("touchmove", onDrag, { passive: false });
      window.addEventListener("touchend", onDragEnd);
    }
    return () => {
      window.removeEventListener("mousemove", onDrag);
      window.removeEventListener("mouseup", onDragEnd);
      window.removeEventListener("touchmove", onDrag);
      window.removeEventListener("touchend", onDragEnd);
    };
  }, [dragging, pos, sidebarWidth, collapsed, clampPosition]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await geocodeAddress(address);
      onAdd({
        lat: result.lat,
        lng: result.lng,
        address: result.display_name || address,
        color,
        name,
        desc,
      });
      setAddress("");
      setName("");
      setDesc("");
      setColor(PIN_COLORS[0]);
      setOpen(false);
    } catch {
      setError("Address not found.");
    }
    setLoading(false);
  }

  return (
    <>
      {open ? (
        <form
          onSubmit={handleSubmit}
          style={{
            position: "fixed",
            left: pos.x,
            top: pos.y,
            zIndex: 2000,
            background: "#181818",
            color: "#fff",
            padding: "12px 14px",
            borderRadius: 12,
            boxShadow: "0 2px 16px rgba(20,33,61,0.25)",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            minWidth: 220,
            maxWidth: 260,
            cursor: dragging ? "grabbing" : "default",
            userSelect: "none",
            fontFamily: "Inter, Segoe UI, Arial, sans-serif",
            fontSize: 14,
          }}
        >
          <div
            style={{
              fontWeight: 700,
              marginBottom: 2,
              cursor: "grab",
              background: "#222",
              borderRadius: 8,
              padding: "7px 0",
              margin: "-10px -10px 8px -10px",
              textAlign: "center",
              fontSize: 16,
              letterSpacing: 1,
              position: "relative",
            }}
            onMouseDown={onDragStart}
            onTouchStart={onDragStart}
          >
            Add Location
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                position: "absolute",
                right: 12,
                top: 12,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#bfc8e6",
                padding: 0,
                width: 22,
                height: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Close"
            >
              <svg width="16" height="16" viewBox="0 0 18 18">
                <line x1="5" y1="5" x2="13" y2="13" stroke="#bfc8e6" strokeWidth="2" strokeLinecap="round" />
                <line x1="13" y1="5" x2="5" y2="13" stroke="#bfc8e6" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <input
            type="text"
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            style={{
              padding: 6,
              fontSize: 14,
              borderRadius: 5,
              border: "1px solid #333",
              background: "#222",
              color: "#fff",
              marginBottom: 2,
            }}
          />
          <input
            type="text"
            placeholder="Name (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{
              padding: 6,
              fontSize: 14,
              borderRadius: 5,
              border: "1px solid #333",
              background: "#222",
              color: "#fff",
              marginBottom: 2,
            }}
          />
          <textarea
            placeholder="Description (optional)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={2}
            style={{
              padding: 6,
              fontSize: 14,
              borderRadius: 5,
              border: "1px solid #333",
              background: "#222",
              color: "#fff",
              resize: "vertical",
              marginBottom: 2,
            }}
          />
          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "center",
              margin: "6px 0",
            }}
          >
            {PIN_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  border: color === c ? "2px solid #fff" : "1px solid #444",
                  background: c,
                  cursor: "pointer",
                }}
                aria-label={`Choose color ${c}`}
              />
            ))}
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 2,
              padding: "7px 0",
              background: "#1976d2",
              color: "white",
              border: "none",
              borderRadius: 5,
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
              letterSpacing: 1,
              boxShadow: "0 1px 4px rgba(25,118,210,0.15)",
            }}
          >
            {loading ? "Adding..." : "Add Pin"}
          </button>
          {error && <span style={{ color: "#ff5252", fontSize: 13 }}>{error}</span>}
        </form>
      ) : (
        <button
          onClick={() => setOpen(true)}
          style={{
            position: "fixed",
            right: 32,
            top: 32,
            zIndex: 2000,
            background: "#181818",
            border: "none",
            borderRadius: "50%",
            width: 44,
            height: 44,
            fontSize: 22,
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(20,33,61,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 0,
          }}
          title="Add Location"
        >
          <svg width="24" height="24" viewBox="0 0 32 32">
            <g>
              <ellipse cx="16" cy="13" rx="10" ry="10" fill="#1976d2" />
              <path d="M16 32C16 32 26 20 16 20C6 20 16 32 16 32Z" fill="#1976d2" />
              <circle cx="16" cy="13" r="5" fill="white" />
            </g>
            <g>
              <circle cx="25" cy="25" r="7" fill="#fff" />
              <circle cx="25" cy="25" r="6" fill="#1976d2" />
              <rect x="24" y="21" width="2" height="8" rx="1" fill="#fff" />
              <rect x="21" y="24" width="8" height="2" rx="1" fill="#fff" />
            </g>
          </svg>
        </button>
      )}
    </>
  );
}

/* ---------------------------
   Draggable Employee Form
---------------------------- */
function DraggableEmployeeForm({
  newEmp,
  setNewEmp,
  onClose,
  onSubmit,
  addEmpError,
}) {
  const [pos, setPos] = React.useState({ x: window.innerWidth - 380, y: 180 });
  const [dragging, setDragging] = React.useState(false);
  const offset = React.useRef({ x: 0, y: 0 });

  function onDragStart(e) {
    e.preventDefault();
    setDragging(true);
    const clientX = e.type === "touchstart" ? e.touches[0].clientX : e.clientX;
    const clientY = e.type === "touchstart" ? e.touches[0].clientY : e.clientY;
    offset.current = {
      x: clientX - pos.x,
      y: clientY - pos.y,
    };
    document.body.style.userSelect = "none";
  }

  React.useEffect(() => {
    function onDrag(e) {
      if (!dragging) return;
      const clientX = e.type === "touchmove" ? e.touches[0].clientX : e.clientX;
      const clientY = e.type === "touchmove" ? e.touches[0].clientY : e.clientY;
      setPos({ x: clientX - offset.current.x, y: clientY - offset.current.y });
    }
    function onDragEnd() {
      setDragging(false);
      document.body.style.userSelect = "";
    }
    if (dragging) {
      window.addEventListener("mousemove", onDrag);
      window.addEventListener("mouseup", onDragEnd);
      window.addEventListener("touchmove", onDrag, { passive: false });
      window.addEventListener("touchend", onDragEnd);
    }
    return () => {
      window.removeEventListener("mousemove", onDrag);
      window.removeEventListener("mouseup", onDragEnd);
      window.removeEventListener("touchmove", onDrag);
      window.removeEventListener("touchend", onDragEnd);
    };
  }, [dragging, pos]);

  return (
    <form
      onSubmit={onSubmit}
      style={{
        position: "fixed",
        left: pos.x,
        top: pos.y,
        zIndex: 2100,
        background: "#181818",
        color: "#fff",
        padding: "16px 18px 14px 18px",
        borderRadius: 14,
        boxShadow: "0 2px 16px rgba(20,33,61,0.25)",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        minWidth: 260,
        maxWidth: 320,
        fontFamily: "Inter, Segoe UI, Arial, sans-serif",
        fontSize: 15,
        cursor: dragging ? "grabbing" : "default",
        userSelect: "none",
      }}
    >
      <div
        style={{
          fontWeight: 700,
          marginBottom: 2,
          background: "#222",
          borderRadius: 8,
          padding: "10px 0",
          textAlign: "center",
          fontSize: 18,
          letterSpacing: 1,
          cursor: "grab",
          position: "relative",
        }}
        onMouseDown={onDragStart}
        onTouchStart={onDragStart}
      >
        Add Employee
        <button
          type="button"
          onClick={onClose}
          style={{
            position: "absolute",
            right: 12,
            top: 12,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#bfc8e6",
            padding: 0,
            width: 22,
            height: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          title="Close"
        >
          <svg width="16" height="16" viewBox="0 0 18 18">
            <line x1="5" y1="5" x2="13" y2="13" stroke="#bfc8e6" strokeWidth="2" strokeLinecap="round" />
            <line x1="13" y1="5" x2="5" y2="13" stroke="#bfc8e6" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <input
        type="text"
        placeholder="Name"
        value={newEmp.name}
        onChange={(e) => setNewEmp((emp) => ({ ...emp, name: e.target.value }))}
        required
        style={{
          padding: 7,
          fontSize: 15,
          borderRadius: 5,
          border: "1px solid #333",
          background: "#222",
          color: "#fff",
          marginBottom: 2,
        }}
      />
      <input
        type="text"
        placeholder="Address"
        value={newEmp.address}
        onChange={(e) => setNewEmp((emp) => ({ ...emp, address: e.target.value }))}
        required
        style={{
          padding: 7,
          fontSize: 15,
          borderRadius: 5,
          border: "1px solid #333",
          background: "#222",
          color: "#fff",
          marginBottom: 2,
        }}
      />
      <input
        type="text"
        placeholder="Phone"
        value={newEmp.phone}
        onChange={(e) => setNewEmp((emp) => ({ ...emp, phone: e.target.value }))}
        style={{
          padding: 7,
          fontSize: 15,
          borderRadius: 5,
          border: "1px solid #333",
          background: "#222",
          color: "#fff",
          marginBottom: 2,
        }}
      />
      <input
        type="text"
        placeholder="Hours Scheduled"
        value={newEmp.hours}
        onChange={(e) => setNewEmp((emp) => ({ ...emp, hours: e.target.value }))}
        style={{
          padding: 7,
          fontSize: 15,
          borderRadius: 5,
          border: "1px solid #333",
          background: "#222",
          color: "#fff",
          marginBottom: 2,
        }}
      />
      <button
        type="submit"
        style={{
          marginTop: 2,
          padding: "9px 0",
          background: "#1976d2",
          color: "white",
          border: "none",
          borderRadius: 5,
          fontWeight: 600,
          fontSize: 15,
          cursor: "pointer",
          letterSpacing: 1,
          boxShadow: "0 1px 4px rgba(25,118,210,0.15)",
        }}
      >
        Add Employee
      </button>
      {addEmpError && <span style={{ color: "#ff5252", fontSize: 14 }}>{addEmpError}</span>}
    </form>
  );
}

/* ---------------------------
   Main App
---------------------------- */
export default function App() {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
  });

  const [hoveredPin, setHoveredPin] = useState(null);
  const [activePin, setActivePin] = useState(null);
  const [editPinIdx, setEditPinIdx] = useState(null);
  const [editPinData, setEditPinData] = useState({ name: "", address: "", desc: "" });
  const [activeEmpPin, setActiveEmpPin] = useState(null);

  const initialPins = [
    { name: "1160 Rue Mackay", address: "1160 Rue Mackay, Montreal, QC, Canada", color: "#1976d2", desc: "" },
    { name: "Billiard Stixx", address: "3 Rue de la Place-du-Commerce, Brossard, QC, Canada", color: "#d32f2f", desc: "" },
    { name: "BTB - Patrolling Officer", address: "2250 Boulevard Alfred Nobel, Saint-Laurent, QC, Canada", color: "#388e3c", desc: "" },
    { name: "École de musique Vincent-d’Indy", address: "628 Chem. de la Côte-Sainte-Catherine, Outremont, QC H2V 2C5", color: "#fbc02d", desc: "" },
    { name: "Otika Services", address: "5253 Boulevard Décarie, Suite 200, Montréal, QC", color: "#7b1fa2", desc: "" },
    { name: "Court", address: "", color: "#1976d2", desc: "" },
    { name: "1406 Sainte Elisabeth", address: "1406 Rue Sainte-Elisabeth, Montreal, QC, Canada", color: "#d32f2f", desc: "" },
    { name: "Entrepôt du Nord Cold Storage Inc", address: "1000 Boul Sainte-Marie, Laval, QC H7J 3N3", color: "#388e3c", desc: "" },
    { name: "LumenPulse", address: "1220 Bd Marie-Victorin, Longueuil, QC, Canada", color: "#fbc02d", desc: "" },
    { name: "SIT", address: "25 Rue Vipond, Hudson, QC, Canada", color: "#7b1fa2", desc: "" },
    { name: "Laval Mall Intervention Agent", address: "3900-4000 A. Jean-Noël-Lavoie, Laval, QC H7T 2P7", color: "#1976d2", desc: "" },
    { name: "Mega Centre des Sources", address: "Mega Centre des Sources, Trans-Canada Hwy, Pointe-Claire, QC, Canada", color: "#d32f2f", desc: "" },
    { name: "Shopping Mall Security", address: "R. Sherbrooke E, Pointe-aux-Trembles, QC H1A 3V9, Canada", color: "#388e3c", desc: "" },
  ];

  const [pins, setPins] = useState(initialPins);

  // For closest employees to a location
  const [closestEmpPins, setClosestEmpPins] = useState([]);
  // Expose setter for Sidebar to call (hacky, but works for now)
  window.setClosestEmpPins = setClosestEmpPins;

  // Map ref & center helper (ensures panning works reliably)
  const mapRef = React.useRef(null);
  function centerMap(lat, lng, zoom = 15) {
    if (mapRef.current) {
      mapRef.current.panTo({ lat, lng });
      if (zoom) mapRef.current.setZoom(zoom);
    }
    setMapCenter([lat, lng]); // keep state in sync
  }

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

  const [mapCenter, setMapCenter] = useState([45.5017, -73.5673]);
  const [sidebarWidth, setSidebarWidth] = useState(() => localStorage.getItem("sidebarWidth") || "15vw");
  const [collapsed, setCollapsed] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [activeTab, setActiveTab] = useState("pins");

  const [employees, setEmployees] = useState([
    { name: "Devonte Mills-Smith", address: "5616 Av. Emerald, Côte-Saint-Luc, H4W 2S8", phone: "514-349-3005", hours: "" },
    { name: "Micheal Motafferrie", address: "204 av. Seigniory, Pointe-Claire, QC H9R 1K2", phone: "514-817-7381", hours: "" },
    { name: "Manuele Trinchini", address: "24 Catherine St., Dollard-Des-Ormeaux, H9G 1J5", phone: "514-475-4556", hours: "" },
    { name: "Raphael Kazhdan", address: "8355 rue Labarre, Montreal, QC H4P 2S5", phone: "514-652-5619", hours: "" },
    { name: "Johnson Ayo Banjo", address: "2065 rue Duff Court, apt 105, Lachine, QC H8S 1G1", phone: "438-725-5749", hours: "" },
    { name: "Muritala Olateju Ajosafe", address: "5832 Decarie Blvd, Montreal, QC H3X 2J5", phone: "438-951-6077", hours: "" },
    { name: "Kazeem Saliu", address: "5832 Decarie Blvd, Montreal, QC H3X 2J5", phone: "514-234-4830", hours: "" },
    { name: "Ashley Jean Baptiste", address: "1283 Rue de Brest, Mascouche, QC J7K 3X4", phone: "(514) 625-0673", hours: "" },
    { name: "Adekoya Oyensanwo", address: "25-7040 Avenue Papineau, Montreal, H2E 2G5", phone: "438-357-0492", hours: "" },
    { name: "Imagui Otasowie", address: "1431 Rue Ducas, Lasalle, QC H8N 1A5", phone: "438-270-2895", hours: "" },
    { name: "Emeka Okoro", address: "7700 Ch. de la Côte-de-Liesse, Saint-Laurent, H4T 1E7", phone: "514-617-4447", hours: "" },
    { name: "Dominic Javier Duran", address: "5275 Cavendish Boulevard, QC H4V 2R6", phone: "514-550-4511", hours: "" },
    { name: "Philip Kelechi Eze", address: "29-6695 Avenue Fielding, Montreal, QC H4V 1N4", phone: "— (redacted)", hours: "" },
    { name: "Ibuzo Chukwuka", address: "105-2065 Rue Duff Court, Montreal, QC H8S 1G1", phone: "— (redacted)", hours: "" },
    { name: "Mamadou Lamarana Barry", address: "450 33e Avenue, Lachine, QC H8T 1Y8", phone: "514-691-5065", hours: "" },
    { name: "Liam Mallaley", address: "4737 Avenue du Château, Pierrefonds", phone: "438-499-4737", hours: "" },
    { name: "Chase Thomas", address: "14271 Harry-Worth, Pierrefonds, QC H9H 5H5", phone: "514-973-8458", hours: "" },
    { name: "Ubah Emmanuel", address: "4615 Plamondon Avenue, Montreal, QC H3W 1E5", phone: "438-220-0731", hours: "" },
    { name: "Adeosun Kayode", address: "A-5914 Rue Hurteau, Montreal, QC H4E 2Y2", phone: "437-979-2928", hours: "" },
    { name: "Gilbert Nsiku", address: "5-3419 Avenue Prud’homme, Montreal", phone: "438-779-6090", hours: "" },
    { name: "Ibrahima Tanou Diallo", address: "9091 14ème Avenue, Saint-Michel, QC H1Z 3NN", phone: "438-863-2810", hours: "" },
  ]);

  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmp, setNewEmp] = useState({ name: "", address: "", phone: "", hours: "" });
  const [addEmpError, setAddEmpError] = useState("");
  const [showAllEmpPins, setShowAllEmpPins] = useState(false);
  const [empPins, setEmpPins] = useState([]); // will keep ONE when focusing an employee.

  // Postal code helpers
  function isValidCanadianPostalCode(code) {
    return /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i.test(code.trim());
  }
  function extractPostalCode(address) {
    const match = address.match(/[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d/i);
    return match ? match[0].replace(/ /g, "").toUpperCase() : null;
  }

  async function handleAddEmployee(e) {
    e.preventDefault();
    setAddEmpError("");
    if (!newEmp.name || !newEmp.address) {
      setAddEmpError("Name and postal code required");
      return;
    }
    const postal = extractPostalCode(newEmp.address);
    if (!postal || !isValidCanadianPostalCode(postal)) {
      setAddEmpError("A valid Canadian postal code is required (e.g., H4W 2S8)");
      return;
    }
    try {
      await geocodeAddress(postal);
    } catch {
      setAddEmpError("Postal code could not be geocoded. Please check and try again.");
      return;
    }
    setEmployees((prev) => [...prev, { ...newEmp, address: postal }]);
    setNewEmp({ name: "", address: "", phone: "", hours: "" });
    setShowAddEmployee(false);
  }

  async function handleShowAllEmpPins() {
    setShowAllEmpPins(true);
    const geocoded = await Promise.all(
      employees.map(async (emp) => {
        const postal = extractPostalCode(emp.address);
        if (!postal || !isValidCanadianPostalCode(postal)) return null;
        try {
          const geo = await geocodeAddress(postal);
          return { ...emp, lat: geo.lat, lng: geo.lng };
        } catch {
          return null;
        }
      })
    );
    setEmpPins(geocoded.filter(Boolean));
  }

  function handleHideAllEmpPins() {
    setShowAllEmpPins(false);
    setEmpPins([]);
    setActiveEmpPin(null);
  }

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
          return { ...p, address: details.address, desc: details.desc, color: details.color };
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
    setEmpPins([]);
    setShowAllEmpPins(false);
    setClosestEmpPins([]);
  }

  async function onFocusEmployee(index) {
    const emp = employees[index];
    if (!emp) return;
    let lat = null, lng = null;
    try {
      const geo = await geocodeAddress(emp.address);
      lat = geo.lat; lng = geo.lng;
    } catch {
      const postal = extractPostalCode(emp.address);
      if (postal && isValidCanadianPostalCode(postal)) {
        try {
          const geo = await geocodeAddress(postal);
          lat = geo.lat; lng = geo.lng;
        } catch {}
      }
    }
    if (lat && lng) {
      centerMap(lat, lng, 15);
      setEmpPins([{ ...emp, lat, lng }]);  // ONE guard pin only
      setShowAllEmpPins(true);
      setActiveEmpPin(index);
    } else {
      setEmpPins([]);
      setActiveEmpPin(null);
    }
    setActivePin(null);
  }

  // Sidebar resizing
  const MIN_VW = 15;
  const MAX_VW = 60;
  function onResizeStart() {
    if (collapsed) return;
    setIsResizing(true);
    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none";
  }
  const onResize = React.useCallback(
    (e) => {
      if (!isResizing || collapsed) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const vw = Math.max(MIN_VW, Math.min(MAX_VW, (clientX / window.innerWidth) * 100));
      setSidebarWidth(`${vw}vw`);
    },
    [isResizing, collapsed]
  );
  const onResizeEnd = React.useCallback(() => {
    if (!isResizing) return;
    setIsResizing(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    if (!collapsed) localStorage.setItem("sidebarWidth", sidebarWidth);
  }, [isResizing, collapsed, sidebarWidth]);
  useEffect(() => {
    if (!isResizing) return;
    const move = (e) => onResize(e);
    const up = () => onResizeEnd();
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", up);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
    };
  }, [isResizing, collapsed, sidebarWidth, onResize, onResizeEnd]);
  function handleToggleCollapse() {
    setCollapsed((c) => {
      if (c) setSidebarWidth((w) => w || "15vw");
      return !c;
    });
  }

  if (loadError) {
    return <div style={{ color: "red", padding: 40 }}>Failed to load Google Maps API</div>;
  }
  if (!isLoaded) {
    return <div style={{ color: "#1976d2", padding: 40 }}>Loading map...</div>;
  }

  // Marker size helpers for highlighting
  function makePinSvg(color, isActive) {
    const w = isActive ? 48 : 32;
    const h = isActive ? 72 : 48;
    return (
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg width='${w}' height='${h}' viewBox='0 0 32 48' xmlns='http://www.w3.org/2000/svg'>
        <ellipse cx='16' cy='16' rx='14' ry='14' fill='${color || "#1976d2"}'/>
        <path d='M16 48C16 48 28 28 16 28C4 28 16 48 16 48Z' fill='${color || "#1976d2"}'/>
        <circle cx='16' cy='16' r='6' fill='white'/>
      </svg>`
      )
    );
  }
  function pinIconFor(p, isActive) {
    const w = isActive ? 48 : 32;
    const h = isActive ? 72 : 48;
    return {
      url: makePinSvg(p.color, isActive),
      scaledSize: { width: w, height: h },
      anchor: { x: Math.round(w / 2), y: h },
    };
  }
  function empIconFor(isActive) {
    const w = isActive ? 56 : 38;
    const h = isActive ? 56 : 38;
    return {
      url: securityAgentIcon,
      scaledSize: { width: w, height: h },
      anchor: { x: Math.round(w / 2), y: h },
    };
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
      />

      <div
        style={{ flex: 1, position: "relative" }}
        onMouseMove={isResizing ? onResize : undefined}
        onTouchMove={isResizing ? onResize : undefined}
        onMouseUp={isResizing ? onResizeEnd : undefined}
        onTouchEnd={isResizing ? onResizeEnd : undefined}
      >
        <AddAddressBubble onAdd={handleAddPin} sidebarWidth={sidebarWidth} collapsed={collapsed} />

        {/* Add Employee Bubble */}
        {showAddEmployee ? (
          <DraggableEmployeeForm
            newEmp={newEmp}
            setNewEmp={setNewEmp}
            onClose={() => setShowAddEmployee(false)}
            onSubmit={handleAddEmployee}
            addEmpError={addEmpError}
          />
        ) : (
          <button
              background: "#181818",
              border: "none",
              borderRadius: "50%",
              width: 54,
              height: 54,
              fontSize: 26,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(20,33,61,0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
            }}
            title="Add Employee"
          >
            <svg width="32" height="32" viewBox="0 0 32 32">
              <circle cx="16" cy="11" r="7" fill="#388e3c" />
              <ellipse cx="16" cy="25" rx="11" ry="7" fill="#388e3c" />
              <circle cx="16" cy="11" r="5" fill="#fff" />
              <g>
                <rect x="23" y="19" width="2" height="8" rx="1" fill="#fff" />
                <rect x="20" y="22" width="8" height="2" rx="1" fill="#fff" />
              </g>
            </svg>
          </button>
        )}

        {/* Show/Hide All Employee Pins */}
        {showAllEmpPins ? (
          <button
            onClick={handleHideAllEmpPins}
            style={{
              position: "fixed",
              right: 32,
              top: 150,
              zIndex: 2000,
              background: "#181818",
              border: "none",
              borderRadius: "50%",
              width: 54,
              height: 54,
              fontSize: 26,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(20,33,61,0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
            }}
            title="Hide Employee Pins"
          >
            <svg width="32" height="32" viewBox="0 0 32 32">
              <ellipse cx="16" cy="16" rx="13" ry="9" fill="#d32f2f" />
              <ellipse cx="16" cy="16" rx="7" ry="5" fill="#fff" />
              <ellipse cx="16" cy="16" rx="3" ry="3" fill="#d32f2f" />
              <line x1="7" y1="25" x2="25" y2="7" stroke="#fff" strokeWidth="3" />
            </svg>
          </button>
        ) : (
          <button
            onClick={handleShowAllEmpPins}
            style={{
              position: "fixed",
              right: 32,
              top: 150,
              zIndex: 2000,
              background: "#181818",
              border: "none",
              borderRadius: "50%",
              width: 54,
              height: 54,
              fontSize: 26,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(20,33,61,0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
            }}
            title="Show All Employee Pins"
          >
            <svg width="32" height="32" viewBox="0 0 32 32">
              <ellipse cx="16" cy="16" rx="13" ry="9" fill="#1976d2" />
              <ellipse cx="16" cy="16" rx="7" ry="5" fill="#fff" />
              <ellipse cx="16" cy="16" rx="3" ry="3" fill="#1976d2" />
            </svg>
          </button>
        )}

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
            .filter((p) => typeof p.lat === "number" && typeof p.lng === "number")
            .map((p, i) => {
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
            })}

          {hoveredPin !== null &&
            pins[hoveredPin] &&
            typeof pins[hoveredPin].lat === "number" && (
              <InfoWindow
                position={{ lat: pins[hoveredPin].lat, lng: pins[hoveredPin].lng }}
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
                position={{ lat: pins[activePin].lat, lng: pins[activePin].lng }}
                onCloseClick={() => setActivePin(null)}
              >
                {editPinIdx === activePin ? (
                  <div style={{ minWidth: 180 }}>
                    <input
                      value={editPinData.name}
                      onChange={(e) => setEditPinData((d) => ({ ...d, name: e.target.value }))}
                      placeholder="Name"
                      style={{ width: "100%", marginBottom: 4 }}
                    />
                    <input
                      value={editPinData.address}
                      onChange={(e) => setEditPinData((d) => ({ ...d, address: e.target.value }))}
                      placeholder="Address"
                      style={{ width: "100%", marginBottom: 4 }}
                    />
                    <textarea
                      value={editPinData.desc}
                      onChange={(e) => setEditPinData((d) => ({ ...d, desc: e.target.value }))}
                      placeholder="Description"
                      style={{ width: "100%", marginBottom: 4 }}
                    />
                    <button
                      onClick={() => {
                        setPins((prev) =>
                          prev.map((p, idx) => (idx === activePin ? { ...p, ...editPinData } : p))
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
                          setPins((prev) => prev.filter((_, idx) => idx !== activePin));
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

          {activeEmpPin !== null && empPins[0] && (
            <InfoWindow
              position={{ lat: empPins[0].lat, lng: empPins[0].lng }}
              onCloseClick={() => setActiveEmpPin(null)}
            >
              <div style={{ minWidth: 160 }}>
                <b>{empPins[0].name}</b>
                <div style={{ fontSize: 13, marginTop: 6 }}>{empPins[0].address}</div>
                <div style={{ fontSize: 13 }}>{empPins[0].phone}</div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </div>
    </div>
  );
}
