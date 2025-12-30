import React from "react";

// Sample employee data (add more as needed)
const employees = [
  {
    name: "Devonte Mills-Smith",
    address: "5616 Av. Emerald, Côte-Saint-Luc, H4W 2S8",
    phone: "514-349-3005",
    hours: "--",
  },
  {
    name: "Micheal Motafferrie",
    address: "204 av.Seigniory,Pointe-Claire,QC H9R 1K2",
    phone: "514-817-7381",
    hours: "--",
  },
  {
    name: "Manuele Trinchini",
    address: "24 Catherine st. Dollars-Des-Ormeaux, H9G 1J5",
    phone: "514-475-4556",
    hours: "--",
  },
  {
    name: "Raphael Kazhdan",
    address: "8355 rue Labarre,montreal,QC H4P2S5",
    phone: "514-652-5619",
    hours: "--",
  },
  // ...add more employees as needed
];

const Employees = () => (
  <div style={{ padding: 20 }}>
    <h2>Employees</h2>
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr>
          <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
            Name
          </th>
          <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
            Address
          </th>
          <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
            Phone
          </th>
          <th style={{ borderBottom: "1px solid #ccc", textAlign: "left" }}>
            Hours Scheduled
          </th>
        </tr>
      </thead>
      <tbody>
        {employees.map((emp, idx) => (
          <tr key={idx}>
            <td>{emp.name}</td>
            <td>{emp.address}</td>
            <td>{emp.phone}</td>
            <td>{emp.hours}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default Employees;
