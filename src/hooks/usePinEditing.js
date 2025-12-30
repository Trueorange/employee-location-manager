import { useState } from "react";

/**
 * Custom hook for managing pin editing state and modal interactions
 */
export function usePinEditing() {
  const [editPinIdx, setEditPinIdx] = useState(null);
  const [editPinData, setEditPinData] = useState({
    name: "",
    address: "",
    desc: "",
  });

  const startEditing = (pinIndex, pin) => {
    setEditPinIdx(pinIndex);
    setEditPinData({
      name: pin.name || "",
      address: pin.address || "",
      desc: pin.desc || "",
    });
  };

  const stopEditing = () => {
    setEditPinIdx(null);
    setEditPinData({ name: "", address: "", desc: "" });
  };

  const updateEditData = (field, value) => {
    setEditPinData((prev) => ({ ...prev, [field]: value }));
  };

  return {
    editPinIdx,
    editPinData,
    setEditPinData,
    startEditing,
    stopEditing,
    updateEditData,
  };
}
