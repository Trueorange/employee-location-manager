import { useState, useEffect, useCallback } from "react";

/**
 * Custom hook for managing sidebar state and resizing behavior
 */
export function useSidebarState() {
  const [sidebarWidth, setSidebarWidth] = useState(
    () => localStorage.getItem("sidebarWidth") || "350px"
  );
  const [collapsed, setCollapsed] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [activeTab, setActiveTab] = useState("pins");

  // Sidebar resizing constants
  const MIN_WIDTH = 200;
  const MAX_WIDTH = 600;

  const handleToggleCollapse = () => {
    setCollapsed((c) => {
      if (c) setSidebarWidth((w) => w || "350px");
      return !c;
    });
  };

  const onResizeStart = () => {
    if (collapsed) return;
    setIsResizing(true);
    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none";
  };

  const onResize = useCallback(
    (e) => {
      if (!isResizing || collapsed) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const newWidth = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, clientX));
      setSidebarWidth(`${newWidth}px`);
    },
    [isResizing, collapsed, MIN_WIDTH, MAX_WIDTH]
  );

  const onResizeEnd = useCallback(() => {
    if (!isResizing) return;
    setIsResizing(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
    if (!collapsed) localStorage.setItem("sidebarWidth", sidebarWidth);
  }, [isResizing, collapsed, sidebarWidth]);

  // Setup resize event listeners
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
  }, [isResizing, onResize, onResizeEnd]);

  return {
    sidebarWidth,
    collapsed,
    isResizing,
    activeTab,
    setActiveTab,
    handleToggleCollapse,
    onResizeStart,
    onResize,
    onResizeEnd,
  };
}
