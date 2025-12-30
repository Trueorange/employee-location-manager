import { useState } from "react";
import { geocodeAddress } from "../utils/geocoding";
import {
  isValidCanadianPostalCode,
  extractPostalCode,
} from "../utils/postalCode";

/**
 * Custom hook for managing employee-related map functionality
 * @param {Array} employees - The employees array
 * @param {Function} setEmployees - Function to update employees
 * @param {Function} centerMap - Function to center the map
 * @param {Function} setActivePin - Function to set active pin
 * @param {Function} setActiveEmpPin - Function to set active employee pin
 * @returns {Object} Employee-related state and handlers
 */
export function useEmployeeMap(
  employees,
  setEmployees,
  centerMap,
  setActivePin,
  setActiveEmpPin
) {
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmp, setNewEmp] = useState({
    name: "",
    address: "",
    phone: "",
    hours: "",
  });
  const [addEmpError, setAddEmpError] = useState("");
  const [showAllEmpPins, setShowAllEmpPins] = useState(false);
  const [empPins, setEmpPins] = useState([]);

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setAddEmpError("");

    if (!newEmp.name.trim() || !newEmp.address.trim()) {
      setAddEmpError("Name and address are required.");
      return;
    }

    const postal = extractPostalCode(newEmp.address);
    if (!postal || !isValidCanadianPostalCode(postal)) {
      setAddEmpError("Invalid or missing Canadian postal code.");
      return;
    }

    try {
      const geo = await geocodeAddress(postal);
      const empWithGeo = { ...newEmp, lat: geo.lat, lng: geo.lng };
      setEmployees((prev) => [...prev, empWithGeo]);
      setNewEmp({ name: "", address: "", phone: "", hours: "" });
      setShowAddEmployee(false);
      centerMap(geo.lat, geo.lng, 15);
    } catch {
      setAddEmpError(
        "Could not geocode the postal code. Please check the address."
      );
    }
  };

  const handleShowAllEmpPins = async (employeesToShow = employees) => {
    setShowAllEmpPins(true);
    const geocoded = await Promise.all(
      employeesToShow.map(async (emp) => {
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

  const onFocusEmployee = async (index) => {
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
      setEmpPins([{ ...emp, lat, lng }]);
      setShowAllEmpPins(true);
      setActiveEmpPin(index);
    } else {
      setEmpPins([]);
      setActiveEmpPin(null);
    }
    setActivePin(null);
  };

  return {
    showAddEmployee,
    setShowAddEmployee,
    newEmp,
    setNewEmp,
    addEmpError,
    showAllEmpPins,
    empPins,
    handleAddEmployee,
    handleShowAllEmpPins,
    handleHideAllEmpPins,
    onFocusEmployee,
  };
}
