import React, { useEffect, useRef, useState } from "react";

// Draggable, scrollable menu listing closest employees
// - Items are NOT clickable (per requirement)
// - Each item has an '×' button to remove it from the list
export function DraggableClosestEmployeesMenu({
  isOpen,
  employees,
  onClose,
  onRemoveEmployee,
}) {
  // Leave a safe margin on the right so we don't overlap map buttons
  const SAFE_RIGHT_MARGIN = 120;

  const [pos, setPos] = useState({ x: 20, y: 20 });
  const [dragging, setDragging] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  // Default a bit less wide
  const [size, setSize] = useState({ width: 300, height: 360 });
  const [resizing, setResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({
    x: 0,
    y: 0,
    width: 300,
    height: 360,
  });
  // Local strike-through state keyed by employee id/idx
  const [struck, setStruck] = useState(() => new Set());
  const ref = useRef(null);

  // Initially place near top-right, shifted further left to avoid overlap
  useEffect(() => {
    if (!isOpen) return;
    const ww = window.innerWidth;
    setPos({ x: Math.max(0, ww - size.width - SAFE_RIGHT_MARGIN), y: 20 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const onDragStart = (e) => {
    if (e.target.closest(".menu-body")) return; // don't drag from body
    setDragging(true);
    const rect = ref.current.getBoundingClientRect();
    setOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  useEffect(() => {
    if (!dragging) return;
    const move = (e) => {
      const nx = e.clientX - offset.x;
      const ny = e.clientY - offset.y;
      const w = size.width;
      const h = size.height;
      const maxX = window.innerWidth - w - SAFE_RIGHT_MARGIN;
      const maxY = window.innerHeight - h;
      setPos({
        x: Math.max(0, Math.min(nx, maxX)),
        y: Math.max(0, Math.min(ny, maxY)),
      });
    };
    const up = () => setDragging(false);
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
    document.body.style.userSelect = "none";
    document.body.style.cursor = "grabbing";
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, [dragging, offset, size.width, size.height]);

  // Resize handlers
  const onResizeStart = (e) => {
    e.stopPropagation();
    setResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: size.width,
      height: size.height,
    });
  };
  useEffect(() => {
    if (!resizing) return;
    const move = (e) => {
      const dx = e.clientX - resizeStart.x;
      const dy = e.clientY - resizeStart.y;
      const minW = 280;
      const minH = 220;
      const maxW = Math.min(600, window.innerWidth - pos.x - SAFE_RIGHT_MARGIN);
      const maxH = Math.min(
        Math.floor(window.innerHeight * 0.9),
        window.innerHeight - pos.y - 10
      );
      const newW = Math.max(minW, Math.min(resizeStart.width + dx, maxW));
      const newH = Math.max(minH, Math.min(resizeStart.height + dy, maxH));
      setSize({ width: newW, height: newH });
    };
    const up = () => setResizing(false);
    document.addEventListener("mousemove", move);
    document.addEventListener("mouseup", up);
    document.body.style.userSelect = "none";
    document.body.style.cursor = "nwse-resize";
    return () => {
      document.removeEventListener("mousemove", move);
      document.removeEventListener("mouseup", up);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, [resizing, resizeStart, pos.x, pos.y]);

  if (!isOpen) return null;

  return (
    <div
      ref={ref}
      style={{
        position: "fixed",
        left: pos.x,
        top: pos.y,
        zIndex: 5000,
        background: "linear-gradient(145deg, #1e2a3a 0%, #2c3e50 100%)",
        color: "#fff",
        borderRadius: 12,
        boxShadow: "0 8px 32px rgba(0,0,0,0.3), 0 2px 16px rgba(0,0,0,0.15)",
        border: "1px solid rgba(255,255,255,0.1)",
        width: size.width,
        height: size.height,
        overflow: "hidden",
        cursor: dragging ? "grabbing" : "default",
      }}
    >
      <div
        onMouseDown={onDragStart}
        style={{
          padding: "12px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(255,255,255,0.05)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "grab",
        }}
      >
        <div style={{ fontWeight: 600, fontSize: 16 }}>Closest Employees</div>
        <button
          onClick={onClose}
          title="Close"
          style={{
            background: "transparent",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          ×
        </button>
      </div>

      <div
        className="menu-body"
        style={{
          padding: "8px 0",
          maxHeight: Math.max(100, size.height - 56),
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        {!employees || employees.length === 0 ? (
          <div style={{ color: "#9CA3AF", padding: "10px 12px" }}>
            No employees found.
          </div>
        ) : (
          employees.map((emp, i) => (
            <div
              key={`${emp.id || emp.idx || i}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 12px",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 9999,
                  background: "#3b82f6",
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    textDecoration: struck.has(emp.id ?? emp.idx ?? i)
                      ? "line-through"
                      : "none",
                    opacity: struck.has(emp.id ?? emp.idx ?? i) ? 0.65 : 1,
                  }}
                >
                  {emp.name || "Employee"}
                </div>
                {emp.dist != null && (
                  <div
                    style={{
                      fontSize: 12,
                      color: "#9CA3AF",
                      textDecoration: struck.has(emp.id ?? emp.idx ?? i)
                        ? "line-through"
                        : "none",
                    }}
                  >
                    {emp.dist.toFixed(2)} km
                  </div>
                )}
                {emp.phone && (
                  <div
                    style={{
                      fontSize: 12,
                      color: "#A7F3D0",
                      textDecoration: struck.has(emp.id ?? emp.idx ?? i)
                        ? "line-through"
                        : "none",
                    }}
                  >
                    {emp.phone}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  type="checkbox"
                  title="Strike this entry"
                  checked={struck.has(emp.id ?? emp.idx ?? i)}
                  onChange={() => {
                    const key = emp.id ?? emp.idx ?? i;
                    setStruck((prev) => {
                      const next = new Set(prev);
                      if (next.has(key)) next.delete(key);
                      else next.add(key);
                      return next;
                    });
                  }}
                />
                <button
                  onClick={() => onRemoveEmployee && onRemoveEmployee(emp.idx)}
                  title="Remove from list"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#9CA3AF",
                    cursor: "pointer",
                    fontWeight: 700,
                    padding: "2px 6px",
                  }}
                >
                  ×
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Resize handle */}
      <div
        onMouseDown={onResizeStart}
        title="Resize"
        style={{
          position: "absolute",
          right: 2,
          bottom: 2,
          width: 16,
          height: 16,
          cursor: "nwse-resize",
          background:
            "linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.25) 50%)",
          borderBottomRightRadius: 12,
        }}
      />
    </div>
  );
}
