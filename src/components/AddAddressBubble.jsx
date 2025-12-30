import React, { useState, useRef, useEffect } from "react";
import { geocodeAddress } from "../utils/geocoding";
import { PIN_COLORS } from "../data/initialData";
import { formStyles, floatingButtonStyles } from "../styles/components";

export function AddAddressBubble({ onAdd, sidebarWidth, collapsed }) {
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
  }, [dragging, clampPosition]);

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
          style={formStyles.container(dragging, pos)}
        >
          <div
            style={formStyles.header}
            onMouseDown={onDragStart}
            onTouchStart={onDragStart}
          >
            Add Location
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={formStyles.closeButton}
              title="Close"
            >
              <svg width="16" height="16" viewBox="0 0 18 18">
                <line
                  x1="5"
                  y1="5"
                  x2="13"
                  y2="13"
                  stroke="#bfc8e6"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <line
                  x1="13"
                  y1="5"
                  x2="5"
                  y2="13"
                  stroke="#bfc8e6"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
          <input
            type="text"
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
            style={formStyles.input}
          />
          <input
            type="text"
            placeholder="Name (optional)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={formStyles.input}
          />
          <textarea
            placeholder="Description (optional)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={2}
            style={formStyles.textarea}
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
          <button type="submit" disabled={loading} style={formStyles.button}>
            {loading ? "Adding..." : "Add Pin"}
          </button>
          {error && (
            <span style={{ color: "#ff5252", fontSize: 13 }}>{error}</span>
          )}
        </form>
      ) : (
        <button
          onClick={() => setOpen(true)}
          style={floatingButtonStyles.base()}
          title="Add Location"
        >
          <svg width="24" height="24" viewBox="0 0 32 32">
            <g>
              <ellipse cx="16" cy="13" rx="10" ry="10" fill="#1976d2" />
              <path
                d="M16 32C16 32 26 20 16 20C6 20 16 32 16 32Z"
                fill="#1976d2"
              />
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
