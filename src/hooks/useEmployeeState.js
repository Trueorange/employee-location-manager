import { useState } from "react";
import { geocodeAddress } from "../utils/geocoding";

/**
 * Custom hook for managing employee state and operations
 */
export function useEmployeeState(initialEmployees) {
  const [employees, setEmployees] = useState(initialEmployees);
  const [activeEmpPin, setActiveEmpPin] = useState(null);
  const [showAllEmpPins, setShowAllEmpPins] = useState(false);
  const [empPins, setEmpPins] = useState([]);

  // Employee form state
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmp, setNewEmp] = useState({
    name: "",
    address: "",
    phone: "",
    hours: "",
  });
  const [addEmpError, setAddEmpError] = useState("");

  // Postal code validation helpers
  const isValidCanadianPostalCode = (code) => {
    return /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i.test(
      code.trim()
    );
  };

  const extractPostalCode = (address) => {
    const match = address.match(
      /[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d/i
    );
    return match ? match[0].replace(/ /g, "").toUpperCase() : null;
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setAddEmpError("");
    if (!newEmp.name || !newEmp.address) {
      setAddEmpError("Name and postal code required");
      return;
    }
    const postal = extractPostalCode(newEmp.address);
    if (!postal || !isValidCanadianPostalCode(postal)) {
      setAddEmpError(
        "A valid Canadian postal code is required (e.g., H4W 2S8)"
      );
      return;
    }
    try {
      await geocodeAddress(postal);
    } catch {
      setAddEmpError(
        "Postal code could not be geocoded. Please check and try again."
      );
      return;
    }
    setEmployees((prev) => [...prev, { ...newEmp, address: postal }]);
    setNewEmp({ name: "", address: "", phone: "", hours: "" });
    setShowAddEmployee(false);
  };

  const handleShowAllEmpPins = async () => {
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
  };

  const handleHideAllEmpPins = () => {
    setShowAllEmpPins(false);
    setEmpPins([]);
    setActiveEmpPin(null);
  };

  const focusEmployee = async (index, centerMap) => {
    const emp = employees[index];
    if (!emp) return;
    let lat = null,
      lng = null;
    try {
      const geo = await geocodeAddress(emp.address);
      lat = geo.lat;
      lng = geo.lng;
    } catch {
      const postal = extractPostalCode(emp.address);
      if (postal && isValidCanadianPostalCode(postal)) {
        try {
          const geo = await geocodeAddress(postal);
          lat = geo.lat;
          lng = geo.lng;
        } catch {
          // Ignore geocoding errors for employees without valid addresses
        }
      }
    }
    if (lat && lng) {
      centerMap(lat, lng, 15);
      setEmpPins([{ ...emp, lat, lng }]); // ONE guard pin only
      setShowAllEmpPins(true);
      setActiveEmpPin(index);
    } else {
      setEmpPins([]);
      setActiveEmpPin(null);
    }
  };

  return {
    employees,
    setEmployees,
    activeEmpPin,
    setActiveEmpPin,
    showAllEmpPins,
    empPins,
    showAddEmployee,
    setShowAddEmployee,
    newEmp,
    setNewEmp,
    addEmpError,
    isValidCanadianPostalCode,
    extractPostalCode,
    handleAddEmployee,
    handleShowAllEmpPins,
    handleHideAllEmpPins,
    focusEmployee,
  };
}
