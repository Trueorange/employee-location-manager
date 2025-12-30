import React, { useState } from "react";
import { geocodeAddress } from "../utils/geocoding";
import { PIN_COLORS } from "../data/initialData";
import { sidebarStyles } from "../styles/components";
import { DraggableClosestEmployeesMenu } from "./DraggableClosestEmployeesMenu";

const COLOR_NAMES = {
  "#1976d2": "Blue",
  "#d32f2f": "Red",
  "#388e3c": "Green",
  "#fbc02d": "Yellow",
  "#7b1fa2": "Purple",
};

function filterEmployees(employees, filterValues) {
  const { minHours, maxHours, minNextWeekHours, maxNextWeekHours, statuses, week40plus, weekUnder40, nextWeek40plus, nextWeekUnder40 } = filterValues;
  return employees.filter(emp => {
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
    if (statuses.length > 0) pass = pass && statuses.includes(emp.status || "Active");
    return pass;
  });
}

export function Sidebar(props) {
  const { pins, width, onResizeStart, collapsed, onToggleCollapse, onRemovePin, onRenamePin, employees, activeTab, setActiveTab, activePin, activeEmpPin, onFocusPin, onFocusEmployee, setEmployees, closestMenu, findClosestEmployees, hideClosestEmployees, removeClosestEmployee, filterValues, setFilterValues, onRefreshLocations, onRefreshEmployees, onTogglePinVisibility } = props;

  const [showLocationSearch, setShowLocationSearch] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");
  const [showEmployeeSearch, setShowEmployeeSearch] = useState(false);
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [editError, setEditError] = useState("");
  const [selectedLocationColors, setSelectedLocationColors] = useState([]);
  const [hiddenPins, setHiddenPins] = useState(new Set());

  function startEdit(key, value) { setEditing(key); setEditValue(value); }

  async function finishEdit(key) {
    setEditError("");
    if (key.startsWith("pin-name-")) {
      const idx = parseInt(key.replace("pin-name-", ""));
      onRenamePin(idx, editValue);
      setEditing(null); setEditValue("");
    } else if (key.startsWith("pin-details-")) {
      const idx = parseInt(key.replace("pin-details-", ""));
      try {
        const result = await geocodeAddress(editValue.address);
        onRenamePin(idx, undefined, { ...editValue, address: result.display_name });
        setEditing(null); setEditValue("");
      } catch { setEditError("Address not found."); }
    } else if (key.startsWith("emp-")) {
      const idx = parseInt(key.replace("emp-", ""));
      const updated = employees.map((e,j)=> j===idx ? { ...e, ...editValue } : e);
      setEmployees(updated); setEditing(null); setEditValue("");
    }
  }

  const handleClearFilters = () => {
    setFilterValues({ minHours: 0, maxHours: 100, minNextWeekHours: 0, maxNextWeekHours: 100, statuses: [] });
  };

  const filteredForClosest = filterEmployees(employees, filterValues);

  return (
    <div style={{ ...sidebarStyles.container(collapsed, width), position: "relative" }}>
      {!collapsed && (
        <button onClick={onToggleCollapse} title="Collapse sidebar" aria-label="Collapse sidebar" style={sidebarStyles.collapseButton}>
          <svg width="22" height="22" viewBox="0 0 38 38"><polyline points="26,8 12,19 26,30" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      )}
      <div style={sidebarStyles.content(collapsed)} className="sidebar-scroll-hide">
        <div style={sidebarStyles.tabContainer}>
          <button onClick={() => setActiveTab("pins")} style={sidebarStyles.tab(activeTab === "pins")}>Locations</button>
            <button onClick={() => setActiveTab("employees")} style={sidebarStyles.tab(activeTab === "employees")}>Employees</button>
        </div>

        {/* Locations Section */}
        {!collapsed && activeTab === "pins" && (
          <>
            {showLocationSearch && (
              <input autoFocus type="text" value={locationSearch} onChange={e=>setLocationSearch(e.target.value)} placeholder="Search by name or address..." style={{ width:180, margin:"0 0 8px 0", padding:"6px 10px", borderRadius:4, border:"1px solid #444", background:"#222", color:"#fff", fontSize:14 }} />
            )}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <h2 style={{ ...sidebarStyles.sectionTitle, cursor:"pointer", userSelect:"none", marginBottom:0 }} onClick={()=>setExpanded(expanded === "location-filters" ? null : "location-filters")}>Locations <span style={{ fontSize:16, marginLeft:8 }}>{expanded === "location-filters" ? "▲" : "▼"}</span></h2>
              <div style={{ display:"flex", gap:4, alignItems:"center" }}>
                <button onClick={()=>setShowLocationSearch(v=>!v)} style={sidebarStyles.refreshButton} title="Search locations">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2"/><line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                </button>
                <button onClick={onRefreshLocations} style={sidebarStyles.refreshButton} title="Refresh locations from external source">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              </div>
            </div>
            {expanded === "location-filters" && (
              <div style={{ background:"#2a2a2a", border:"1px solid #444", borderRadius:8, padding:16, marginBottom:12 }}>
                <h4 style={{ margin:"0 0 12px 0", color:"#fff" }}>Filter by Color</h4>
                <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:12 }}>
                  {PIN_COLORS.map(c=>{ const sel = selectedLocationColors.includes(c); return (
                    <div key={c} onClick={()=>setSelectedLocationColors(prev=> sel? prev.filter(x=>x!==c) : [...prev,c])} style={{ display:"flex", alignItems:"center", gap:4, padding:"4px 8px", borderRadius:4, cursor:"pointer", background: sel? c+"33":"transparent", border:`1px solid ${sel?c:"#666"}` }}>
                      <div style={{ width:12, height:12, borderRadius:"50%", background:c, border:"1px solid #fff" }} />
                      <span style={{ fontSize:12, color:"#fff" }}>{COLOR_NAMES[c]}</span>
                    </div> );})}
                </div>
                <button onClick={()=>setSelectedLocationColors([])} style={{ background:"transparent", color:"#1976d2", border:"1px solid #1976d2", borderRadius:4, padding:"4px 8px", fontSize:12, cursor:"pointer" }}>Clear Color Filter</button>
              </div>
            )}
            <ol style={sidebarStyles.listContainer}>
              {pins.filter(pin=>{
                const matchSearch = locationSearch.trim()==="" || (pin.name && pin.name.toLowerCase().includes(locationSearch.toLowerCase())) || (typeof pin.address === "string" && pin.address.toLowerCase().includes(locationSearch.toLowerCase())) || (typeof pin.address === "object" && pin.address?.formatted_address && pin.address.formatted_address.toLowerCase().includes(locationSearch.toLowerCase()));
                const matchColor = selectedLocationColors.length===0 || selectedLocationColors.includes(pin.color||"#1976d2");
                return matchSearch && matchColor;
              }).map((pin,i)=>{ const isExpanded = expanded===`pin-${i}`; const isEditingName = editing===`pin-name-${i}`; const isEditingDetails = editing===`pin-details-${i}`; const invalid = !!(pin.address && !pin.lat); return (
                <li key={i} style={sidebarStyles.listItem(isExpanded, invalid, activePin===i)} onClick={()=>{ setExpanded(isExpanded?null:`pin-${i}`); onFocusPin(i); }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8 }}>
                    <span style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span style={{ width:16, height:16, borderRadius:"50%", background: pin.color||"#1976d2", border:"2px solid #fff" }} />
                      <span style={{ fontWeight:600, fontSize:15, cursor:"pointer" }} title="Edit location name" onClick={e=>{ e.stopPropagation(); setEditing(`pin-name-${i}`); setEditValue(pin.name||""); }}>
                        {isEditingName ? <input value={editValue} autoFocus onChange={e=>setEditValue(e.target.value)} onClick={e=>e.stopPropagation()} onBlur={()=>finishEdit(`pin-name-${i}`)} onKeyDown={e=>{ if(e.key==='Enter') finishEdit(`pin-name-${i}`); if(e.key==='Escape') setEditing(null);} } style={{ width:`${Math.max(2, editValue.length)+1}ch`, minWidth:24, maxWidth:180, borderRadius:4, border:"1px solid #444", padding:4, background:"#222", color:"#fff", fontWeight:600, fontSize:15 }} /> : (pin.name || `Location #${i+1}`)}
                      </span>
                    </span>
                    <span style={{ display:"flex", gap:6 }}>
                      <span title="Show closest employees to this location" style={{ cursor:"pointer" }} onClick={async e=>{ e.stopPropagation(); const count = Number(prompt("How many closest employees do you want to see?","3")); if(!count||isNaN(count)||count<1) return; await findClosestEmployees(pin, filteredForClosest, count, i); }}>
                        <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><rect x="4" y="10" width="12" height="6" rx="2" stroke="#fff" strokeWidth="1.5" /><rect x="6" y="4" width="8" height="4" rx="1" stroke="#fff" strokeWidth="1.5" /><rect x="8" y="14" width="4" height="2" rx="1" fill="#fff" /></svg>
                      </span>
                      <button title={hiddenPins.has(i)?"Show on map":"Hide from map"} style={{ background:"transparent", border:"none", cursor:"pointer", padding:2, display:"flex", alignItems:"center", justifyContent:"center" }} onClick={e=>{ e.stopPropagation(); const newHidden = new Set(hiddenPins); if(!hiddenPins.has(i)) newHidden.add(i); else newHidden.delete(i); setHiddenPins(newHidden); if(onTogglePinVisibility) onTogglePinVisibility(i, newHidden.has(i)); }}>
                        {hiddenPins.has(i) ? (
                          <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><ellipse cx="10" cy="10" rx="7" ry="4" stroke="#999" strokeWidth="1.5" /><circle cx="10" cy="10" r="2" fill="#999" /><line x1="3" y1="17" x2="17" y2="3" stroke="#999" strokeWidth="2" strokeLinecap="round" /></svg>
                        ) : (
                          <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><ellipse cx="10" cy="10" rx="7" ry="4" stroke="#fff" strokeWidth="1.5" /><circle cx="10" cy="10" r="2" fill="#fff" /></svg>
                        )}
                      </button>
                    </span>
                  </div>
                  {isExpanded && (isEditingDetails ? (
                    <form onSubmit={async e=>{ e.preventDefault(); await finishEdit(`pin-details-${i}`); }} style={{ display:"flex", flexDirection:"column", gap:8, position:"relative" }} onClick={e=>e.stopPropagation()}>
                      <div style={{ paddingTop:8 }}><b>Address:</b><input value={editValue.address} onChange={e=>setEditValue(v=>({...v,address:e.target.value}))} style={{ width:"100%", borderRadius:4, border:"1px solid #444", padding:4, background:"#222", color:"#fff", marginTop:2 }} /></div>
                      <div><b>Description:</b><textarea value={editValue.desc} onChange={e=>setEditValue(v=>({...v,desc:e.target.value}))} rows={3} style={{ width:"100%", minHeight:48, borderRadius:4, border:"1px solid #444", padding:6, background:"#222", color:"#fff", marginTop:2, resize:"vertical", fontSize:14 }} /></div>
                      <div><b>Color:</b><div style={{ display:"flex", gap:8, marginTop:2, justifyContent:"center" }}>{PIN_COLORS.map(c=> <button key={c} type="button" onClick={()=>setEditValue(v=>({...v,color:c}))} style={{ width:32, height:32, borderRadius:8, border: editValue.color===c?"2px solid #fff":"1px solid #444", background:c, cursor:"pointer" }} aria-label={`Choose color ${COLOR_NAMES[c]}`}/> )}</div></div>
                      <div style={{ display:"flex", gap:8, marginTop:8 }}>
                        <button type="submit" style={{ background:"#1976d2", color:"#fff", border:"none", borderRadius:4, padding:"4px 10px", fontWeight:600, cursor:"pointer" }}>Save</button>
                        <button type="button" onClick={()=>{ setEditing(null); setEditError(""); }} style={{ background:"#444", color:"#fff", border:"none", borderRadius:4, padding:"4px 8px", fontWeight:600, cursor:"pointer" }}>Cancel</button>
                      </div>
                      {editError && <div style={{ color:"#ff5252", fontWeight:600, marginTop:2 }}>{editError}</div>}
                    </form>
                  ) : (
                    <div style={{ marginTop:8, fontSize:14 }}>
                      <div><b>Address:</b> {typeof pin.address === "string" ? pin.address : pin.address?.formatted_address || ""}</div>
                      <div style={{ wordBreak:"break-word", whiteSpace:"pre-wrap" }}><b>Description:</b> {pin.desc}</div>
                      <div><b>Color:</b> <span style={{ color:pin.color, fontWeight:600 }}>{COLOR_NAMES[pin.color] || pin.color}</span></div>
                      <div style={{ marginTop:8, display:"flex", gap:8, justifyContent:"flex-end" }}>
                        <span title="Edit" style={{ cursor:"pointer" }} onClick={e=>{ e.stopPropagation(); setEditing(`pin-details-${i}`); setEditValue({ address: typeof pin.address === "string" ? pin.address : pin.address?.formatted_address || "", desc: pin.desc || "", color: pin.color || "#1976d2" }); }}>
                          <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M3 17l2-2h2l8-8-2-2-8 8v2z" stroke="#fff" strokeWidth="1.5" /><path d="M14 6l2-2a1.414 1.414 0 0 1 2 2l-2 2" stroke="#fff" strokeWidth="1.5" /></svg>
                        </span>
                        <span title="Delete" style={{ cursor:"pointer" }} onClick={e=>{ e.stopPropagation(); onRemovePin(i); }}>
                          <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><line x1="5" y1="5" x2="15" y2="15" stroke="#ff5252" strokeWidth="2" strokeLinecap="round" /><line x1="15" y1="5" x2="5" y2="15" stroke="#ff5252" strokeWidth="2" strokeLinecap="round" /></svg>
                        </span>
                      </div>
                    </div>
                  ))}
                </li>
              );})}
            </ol>
          </>
        )}

        {/* Employees Section */}
        {!collapsed && activeTab === "employees" && (
          <>
            {showEmployeeSearch && (
              <input autoFocus type="text" value={employeeSearch} onChange={e=>setEmployeeSearch(e.target.value)} placeholder="Search by employee name..." style={{ width:180, margin:"0 0 8px 0", padding:"6px 10px", borderRadius:4, border:"1px solid #444", background:"#222", color:"#fff", fontSize:14 }} />
            )}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
              <h2 style={{ ...sidebarStyles.sectionTitle, cursor:"pointer", userSelect:"none", marginBottom:0 }} onClick={()=>setExpanded(expanded === "emp-filters" ? null : "emp-filters")}>Employees <span style={{ fontSize:16, marginLeft:8 }}>{expanded === "emp-filters" ? "▲" : "▼"}</span></h2>
              <div style={{ display:"flex", gap:4, alignItems:"center" }}>
                <button onClick={()=>setShowEmployeeSearch(v=>!v)} style={sidebarStyles.refreshButton} title="Search employees">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" /><line x1="16.5" y1="16.5" x2="21" y2="21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                </button>
                <button onClick={onRefreshEmployees} style={sidebarStyles.refreshButton} title="Refresh employees from external source">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </div>
            </div>
            {expanded === "emp-filters" && (
              <div style={{ background:"#232a45", border:"1px solid #2b355a", borderRadius:8, padding:16, marginBottom:12 }} onClick={e=>e.stopPropagation()}>
                <div style={{ marginBottom:12 }}>
                  <label style={{ fontWeight:500, display:"block", marginBottom:4 }}>Hours scheduled this week:</label>
                  <span style={{ display:"flex", gap:8, alignItems:"center" }}>
                    <input type="number" min="0" max="168" placeholder="Min" style={{ width:60 }} value={filterValues.minHours} onChange={e=>setFilterValues(f=>({ ...f, minHours: e.target.value }))} />
                    <span>-</span>
                    <input type="number" min="0" max="168" placeholder="Max" style={{ width:60 }} value={filterValues.maxHours} onChange={e=>setFilterValues(f=>({ ...f, maxHours: e.target.value }))} />
                    <label style={{ marginLeft:10, fontSize:13 }}><input type="checkbox" checked={filterValues.week40plus} onChange={e=>setFilterValues(f=>({ ...f, week40plus:e.target.checked, weekUnder40:false }))} /> 40+</label>
                    <label style={{ marginLeft:4, fontSize:13 }}><input type="checkbox" checked={filterValues.weekUnder40} onChange={e=>setFilterValues(f=>({ ...f, weekUnder40:e.target.checked, week40plus:false }))} /> &lt;40</label>
                  </span>
                </div>
                <div style={{ marginBottom:12 }}>
                  <label style={{ fontWeight:500, display:"block", marginBottom:4 }}>Hours scheduled next week:</label>
                  <span style={{ display:"flex", gap:8, alignItems:"center" }}>
                    <input type="number" min="0" max="168" placeholder="Min" style={{ width:60 }} value={filterValues.minNextWeekHours} onChange={e=>setFilterValues(f=>({ ...f, minNextWeekHours: e.target.value }))} />
                    <span>-</span>
                    <input type="number" min="0" max="168" placeholder="Max" style={{ width:60 }} value={filterValues.maxNextWeekHours} onChange={e=>setFilterValues(f=>({ ...f, maxNextWeekHours: e.target.value }))} />
                    <label style={{ marginLeft:10, fontSize:13 }}><input type="checkbox" checked={filterValues.nextWeek40plus} onChange={e=>setFilterValues(f=>({ ...f, nextWeek40plus:e.target.checked, nextWeekUnder40:false }))} /> 40+</label>
                    <label style={{ marginLeft:4, fontSize:13 }}><input type="checkbox" checked={filterValues.nextWeekUnder40} onChange={e=>setFilterValues(f=>({ ...f, nextWeekUnder40:e.target.checked, nextWeek40plus:false }))} /> &lt;40</label>
                  </span>
                </div>
                <div style={{ marginBottom:12 }}>
                  <label style={{ fontWeight:500, display:"block", marginBottom:4 }}>Status:</label>
                  <span style={{ display:"flex", gap:12 }}>
                    {["Active","Expired CNESST / Doorman","Terminated"].map(status=> (
                      <label key={status} style={{ display:"flex", alignItems:"center", gap:4 }}>
                        <input type="checkbox" checked={filterValues.statuses.includes(status)} onChange={e=>{ setFilterValues(f=>{ let statuses=[...f.statuses]; if(e.target.checked) statuses.push(status); else statuses = statuses.filter(s=>s!==status); return { ...f, statuses }; }); }} /> {status}
                      </label>
                    ))}
                  </span>
                </div>
                <button onClick={handleClearFilters} style={{ background:"#444", color:"#fff", border:"none", borderRadius:4, padding:"4px 10px", fontWeight:600, cursor:"pointer", width:"100%" }}>Clear Filters</button>
              </div>
            )}
            <ol style={sidebarStyles.listContainer}>
              {employees.filter(emp=> filterEmployees([emp], filterValues).length===1)
                .filter(emp=> employeeSearch.trim()==="" || (emp.name && emp.name.toLowerCase().includes(employeeSearch.toLowerCase())))
                .map((emp,i)=>{ const isExpanded = expanded===`emp-${i}`; const invalid = !!(emp.address && (!emp.address.match(/\d/) || emp.address.includes("redacted"))); return (
                  <li key={i} style={sidebarStyles.listItem(isExpanded, invalid, activeEmpPin===i)} onClick={()=>{ setExpanded(isExpanded?null:`emp-${i}`); onFocusEmployee(i); }}>
                    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8 }}>
                      <span style={{ fontWeight:600, fontSize:15 }}>{emp.name}</span>
                      <span title="Edit employee info" style={{ cursor:"pointer" }} onClick={e=>{ e.stopPropagation(); startEdit(`emp-${i}`, { ...emp }); }}>
                        <svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M3 17l2-2h2l8-8-2-2-8 8v2z" stroke="#fff" strokeWidth="1.5" /><path d="M14 6l2-2a1.414 1.414 0 0 1 2 2l-2 2" stroke="#fff" strokeWidth="1.5" /></svg>
                      </span>
                    </div>
                    {isExpanded && <div style={{ marginTop:10, fontSize:14, color:"#e0e6f7" }}><div><b>Address:</b> {emp.address}</div><div><b>Phone:</b> {emp.phone}</div><div><b>Hours Scheduled (this week):</b> {emp.hours ?? ""}</div><div><b>Hours Scheduled (next week):</b> {emp.nextWeekHours ?? ""}</div><div><b>Status:</b> {emp.status || "Active"}</div></div>}
                    {editing===`emp-${i}` && (
                      <div style={{ border:"1px solid #444", padding:4, background:"#222", color:"#fff", marginTop:8 }}>
                        <input value={editValue.phone} placeholder="Phone" onChange={e=>setEditValue({ ...editValue, phone:e.target.value })} style={{ width:"100%", marginBottom:6, borderRadius:4, border:"1px solid #444", padding:4, background:"#222", color:"#fff" }} />
                        <input value={editValue.hours ?? ""} placeholder="Hours scheduled this week" type="number" onChange={e=>setEditValue({ ...editValue, hours:e.target.value })} style={{ width:"100%", marginBottom:6, borderRadius:4, border:"1px solid #444", padding:4, background:"#222", color:"#fff" }} />
                        <select value={editValue.status || "Active"} onChange={e=>setEditValue({ ...editValue, status:e.target.value })} style={{ width:"100%", marginBottom:10, borderRadius:4, border:"1px solid #444", padding:6, background:"#222", color:"#fff" }}>
                          <option value="Active">Active</option>
                          <option value="Expired CNESST / Doorman">Expired CNESST / Doorman</option>
                          <option value="Terminated">Terminated</option>
                        </select>
                        <button onClick={()=>{ const updated = employees.map((e,j)=> j===i? { ...e, ...editValue }: e); setEmployees(updated); setEditing(null); }} style={{ background:"#1976d2", color:"#fff", border:"none", borderRadius:4, padding:"4px 10px", fontWeight:600, cursor:"pointer" }}>Save</button>
                        <button onClick={()=> setEditing(null)} style={{ marginLeft:8, background:"#444", color:"#fff", border:"none", borderRadius:4, padding:"4px 10px", fontWeight:600, cursor:"pointer" }}>Cancel</button>
                      </div>
                    )}
                  </li>
                );})}
            </ol>
          </>
        )}
      </div>

      {!collapsed && (
        <div onMouseDown={onResizeStart} onTouchStart={onResizeStart} style={sidebarStyles.resizeHandle} onMouseEnter={e=>{ e.target.style.borderRight="2px solid rgba(25,118,210,0.6)"; }} onMouseLeave={e=>{ e.target.style.borderRight="2px solid rgba(25,118,210,0.3)"; }} title="Drag to resize sidebar" />
      )}

      <DraggableClosestEmployeesMenu isOpen={closestMenu.open} employees={closestMenu.employees} onClose={hideClosestEmployees} onRemoveEmployee={removeClosestEmployee} />
    </div>
  );
}
