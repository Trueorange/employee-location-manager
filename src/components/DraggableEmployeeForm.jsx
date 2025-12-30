import React, { useState, useRef, useEffect } from "react";
import { formStyles } from "../styles/components";

export function DraggableEmployeeForm({
  newEmp,
  setNewEmp,
  onClose,
  onSubmit,
  addEmpError,
}) {
  const [pos, setPos] = useState({ x: window.innerWidth - 380, y: 180 });
  const [dragging, setDragging] = useState(false);
  const offset = useRef({ x: 0, y: 0 });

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
  }, [dragging]);

  return (
    <form
      onSubmit={onSubmit}
      style={{
        ...formStyles.container(dragging, pos),
        zIndex: 2100,
        padding: "16px 18px 14px 18px",
        gap: 10,
        minWidth: 260,
        maxWidth: 320,
        fontSize: 15,
      }}
    >
      <div
        style={{
          ...formStyles.header,
          padding: "10px 0",
          fontSize: 18,
        }}
        onMouseDown={onDragStart}
        onTouchStart={onDragStart}
      >
        Add Employee
        <button
          type="button"
          onClick={onClose}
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
        placeholder="Name"
        value={newEmp.name}
        onChange={(e) => setNewEmp((emp) => ({ ...emp, name: e.target.value }))}
        required
        style={{
          ...formStyles.input,
          padding: 7,
          fontSize: 15,
        }}
      />
      <input
        type="text"
        placeholder="Address"
        value={newEmp.address}
        onChange={(e) =>
          setNewEmp((emp) => ({ ...emp, address: e.target.value }))
        }
        required
        style={{
          ...formStyles.input,
          padding: 7,
          fontSize: 15,
        }}
      />
      <input
        type="text"
        placeholder="Phone"
        value={newEmp.phone}
        onChange={(e) =>
          setNewEmp((emp) => ({ ...emp, phone: e.target.value }))
        }
        style={{
          ...formStyles.input,
          padding: 7,
          fontSize: 15,
        }}
      />
      <input
        type="text"
        placeholder="Hours Scheduled"
        value={newEmp.hours}
        onChange={(e) =>
          setNewEmp((emp) => ({ ...emp, hours: e.target.value }))
        }
        style={{
          ...formStyles.input,
          padding: 7,
          fontSize: 15,
        }}
      />
      <button
        type="submit"
        style={{
          ...formStyles.button,
          padding: "9px 0",
          fontSize: 15,
        }}
      >
        Add Employee
      </button>
      {addEmpError && (
        <span style={{ color: "#ff5252", fontSize: 14 }}>{addEmpError}</span>
      )}
    </form>
  );
}
