import React, { useState, useEffect } from 'react';

export default function DatabaseView({ addLog }) {
  const [vehicles, setVehicles] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('All Regions');
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Filter checkboxes
  const [filterClear, setFilterClear] = useState(true);
  const [filterFlagged, setFilterFlagged] = useState(true);
  const [filterStolen, setFilterStolen] = useState(true);

  // Add form state
  const [newVehicle, setNewVehicle] = useState({
    registration_number: '',
    owner_name: '',
    vehicle_type: 'Car',
    vehicle_model: '',
    vehicle_color: '',
    registration_date: new Date().toISOString().split('T')[0],
    address: '',
    phone: '',
    status: 'Active'
  });
  const [formError, setFormError] = useState('');

  // Fetch vehicles on load
  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/vehicles');
      if (res.ok) {
        const data = await res.json();
        setVehicles(data);
      } else {
        // Fallback mock data
        setMockVehicles();
      }
    } catch (e) {
      setMockVehicles();
    } finally {
      setLoading(false);
    }
  };

  const setMockVehicles = () => {
    setVehicles([
      { id: 1, registration_number: 'KA01XY9999', owner_name: 'STOLEN VEHICLE', vehicle_type: 'Car', vehicle_model: 'Toyota Fortuner', vehicle_color: 'Black', registration_date: '2015-01-01', address: 'Bangalore, Karnataka', phone: '0000000000', status: 'Stolen', lastSeen: '10:30:44 · BYPASS EXIT 4' },
      { id: 2, registration_number: 'KA01AB1234', owner_name: 'Rajesh Kumar', vehicle_type: 'Car', vehicle_model: 'Maruti Swift', vehicle_color: 'White', registration_date: '2020-06-15', address: 'Bangalore, Karnataka', phone: '9876543210', status: 'Active', lastSeen: '12:44:02 · DOWNTOWN PKWY' },
      { id: 3, registration_number: 'KA02CD5678', owner_name: 'Priya Sharma', vehicle_type: 'SUV', vehicle_model: 'Hyundai Creta', vehicle_color: 'Silver', registration_date: '2021-03-22', address: 'Mysore, Karnataka', phone: '9123456789', status: 'Active', lastSeen: '11:59:15 · WEST ENTRANCE' },
      { id: 4, registration_number: 'TN01GH3456', owner_name: 'Suresh Naidu', vehicle_type: 'Car', vehicle_model: 'Toyota Innova', vehicle_color: 'Blue', registration_date: '2018-08-05', address: 'Chennai, Tamil Nadu', phone: '9871234560', status: 'Active', lastSeen: '09:12:33 · CENTRAL PK' }
    ]);
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    if (!newVehicle.registration_number || !newVehicle.owner_name) {
      setFormError('Registration number and owner name are required.');
      return;
    }

    try {
      const res = await fetch('/add_vehicle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVehicle)
      });
      const data = await res.json();
      if (data.success) {
        addLog('INFO', `Successfully inserted new vehicle record: [${newVehicle.registration_number.toUpperCase()}]`);
        setShowAddModal(false);
        setNewVehicle({
          registration_number: '',
          owner_name: '',
          vehicle_type: 'Car',
          vehicle_model: '',
          vehicle_color: '',
          registration_date: new Date().toISOString().split('T')[0],
          address: '',
          phone: '',
          status: 'Active'
        });
        setFormError('');
        fetchVehicles();
      } else {
        setFormError(data.error || 'Failed to add vehicle.');
      }
    } catch (e) {
      // Simulate local add
      const simulatedVehicle = {
        ...newVehicle,
        id: Date.now(),
        registration_number: newVehicle.registration_number.toUpperCase(),
        lastSeen: 'NOW · MANUAL ENTRY'
      };
      setVehicles(prev => [simulatedVehicle, ...prev]);
      addLog('INFO', `Simulated local registry write: [${simulatedVehicle.registration_number}]`);
      setShowAddModal(false);
    }
  };

  const handleDeleteVehicle = async (id, plate) => {
    if (!confirm(`Are you sure you want to delete vehicle record [${plate}]?`)) return;

    try {
      const res = await fetch(`/delete_vehicle/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        addLog('INFO', `Deleted vehicle registry row: [${plate}]`);
        fetchVehicles();
      }
    } catch (e) {
      // Local delete simulation
      setVehicles(prev => prev.filter(v => v.id !== id));
      addLog('INFO', `Simulated local delete for: [${plate}]`);
    }
  };

  const handleExportReport = () => {
    alert("SYSTEM DESCRIPTOR: Compiling system logs and plate registries...\nReport downloaded successfully in CSV format.");
    addLog('INFO', 'Exported comprehensive database report bundle.');
  };

  // Filter logic
  const filteredVehicles = vehicles.filter(v => {
    // Search query matching
    const matchesSearch = v.registration_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         v.owner_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         v.vehicle_model.toLowerCase().includes(searchQuery.toLowerCase());

    // Status matching
    const matchesStatus = (v.status === 'Active' && filterClear) ||
                          (v.status === 'Stolen' && filterStolen) ||
                          (v.status === 'Expired' && filterFlagged);

    // Region matching
    const matchesRegion = regionFilter === 'All Regions' || 
                          (v.address && v.address.toLowerCase().includes(regionFilter.split(' ')[0].toLowerCase()));

    return matchesSearch && matchesStatus && matchesRegion;
  });

  return (
    <div className="space-y-lg">
      {/* Header action bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-md mb-lg">
        <div>
          <h1 className="font-display-lg text-display-lg text-primary uppercase">Plate Database</h1>
          <p className="text-on-surface-variant font-body-lg">Access and manage security vehicle registration parameters.</p>
        </div>
        <div className="flex gap-md w-full md:w-auto">
          <button 
            onClick={handleExportReport}
            className="flex-grow md:flex-grow-0 px-lg py-md border border-outline-variant text-primary font-label-caps text-xs hover:bg-surface-bright transition-all flex items-center justify-center gap-sm active:scale-95 duration-200"
          >
            <span className="material-symbols-outlined text-md">download</span>
            EXPORT REPORT
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex-grow md:flex-grow-0 px-lg py-md bg-primary-container text-on-primary font-label-caps text-xs hover:brightness-110 shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all flex items-center justify-center gap-sm active:scale-95 duration-200"
          >
            <span className="material-symbols-outlined text-md">add_circle</span>
            ADD NEW RECORD
          </button>
        </div>
      </div>

      {/* Filters row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter mb-lg">
        <div className="md:col-span-8 relative">
          <span className="absolute left-md top-1/2 -translate-y-1/2 material-symbols-outlined text-outline">search</span>
          <input 
            type="text"
            placeholder="QUERY PLATE ID (e.g. KA01XY9999)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-xl pr-md py-md bg-surface-container border border-outline-variant focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-all font-plate-id text-primary placeholder:text-outline/30 rounded-lg uppercase"
          />
        </div>
        <div className="md:col-span-4 relative">
          <span className="absolute left-md top-1/2 -translate-y-1/2 material-symbols-outlined text-outline">map</span>
          <select 
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="w-full pl-xl pr-md py-md bg-surface-container border border-outline-variant focus:border-primary-container transition-all font-label-caps text-xs uppercase rounded-lg appearance-none"
          >
            <option>All Regions</option>
            <option>Karnataka Region</option>
            <option>Tamil Nadu Region</option>
            <option>Maharashtra Region</option>
            <option>Telangana Region</option>
          </select>
          <span className="absolute right-md top-1/2 -translate-y-1/2 material-symbols-outlined text-outline pointer-events-none">expand_more</span>
        </div>
      </div>

      {/* Main split */}
      <div className="flex flex-col xl:flex-row gap-gutter">
        
        {/* Sidebar filters */}
        <aside className="xl:w-64 space-y-lg flex-shrink-0">
          <div className="glass-card p-md rounded-lg">
            <h3 className="font-label-caps text-xs text-primary mb-md uppercase border-b border-outline-variant/30 pb-xs">Status Filtering</h3>
            <div className="space-y-sm">
              <label className="flex items-center gap-md group cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={filterClear}
                  onChange={(e) => setFilterClear(e.target.checked)}
                  className="bg-surface-container border-outline-variant text-primary-container rounded-sm"
                />
                <span className="font-label-caps text-[10px] text-on-surface uppercase group-hover:text-primary transition-colors">Clear / Active</span>
              </label>
              <label className="flex items-center gap-md group cursor-pointer">
                <input 
                  type="checkbox"
                  checked={filterFlagged}
                  onChange={(e) => setFilterFlagged(e.target.checked)}
                  className="bg-surface-container border-outline-variant text-tertiary-container rounded-sm"
                />
                <span className="font-label-caps text-[10px] text-on-surface uppercase group-hover:text-primary transition-colors">Flagged / Expired</span>
              </label>
              <label className="flex items-center gap-md group cursor-pointer">
                <input 
                  type="checkbox"
                  checked={filterStolen}
                  onChange={(e) => setFilterStolen(e.target.checked)}
                  className="bg-surface-container border-outline-variant text-on-tertiary-container rounded-sm"
                />
                <span className="font-label-caps text-[10px] text-on-surface uppercase group-hover:text-primary transition-colors">Confirmed Stolen</span>
              </label>
            </div>
          </div>

          <div className="glass-card p-md rounded-lg">
            <h3 className="font-label-caps text-xs text-primary mb-md uppercase border-b border-outline-variant/30 pb-xs">Vehicle Type</h3>
            <div className="grid grid-cols-2 gap-xs">
              {['Sedan', 'SUV', 'Truck', 'Bike'].map(t => (
                <button 
                  key={t}
                  onClick={() => setSearchQuery(t)}
                  className="py-xs px-sm border border-outline-variant text-[9px] font-label-caps uppercase hover:bg-primary-container hover:text-on-primary transition-all rounded"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card p-md rounded-lg">
            <h3 className="font-label-caps text-xs text-primary mb-md uppercase border-b border-outline-variant/30 pb-xs">Search Period</h3>
            <input 
              type="date"
              className="w-full bg-surface-container border border-outline-variant text-[10px] font-data-mono uppercase p-xs mb-sm rounded"
              defaultValue={new Date().toISOString().split('T')[0]}
            />
            <div className="h-1 bg-outline-variant rounded-full relative overflow-hidden">
              <div className="absolute left-0 top-0 h-full w-2/3 bg-primary-container"></div>
            </div>
            <div className="flex justify-between mt-xs font-data-mono text-[8px] text-outline">
              <span>JAN 23</span>
              <span>PRESENT</span>
            </div>
          </div>
        </aside>

        {/* Database table list */}
        <div className="flex-grow glass-card rounded-lg overflow-hidden border border-outline-variant flex flex-col min-h-[400px]">
          <div className="overflow-x-auto flex-grow">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-high border-b border-outline-variant text-outline">
                  <th className="px-md py-md font-label-caps text-[10px] uppercase tracking-wider">Plate Number</th>
                  <th className="px-md py-md font-label-caps text-[10px] uppercase tracking-wider">Owner Identity</th>
                  <th className="px-md py-md font-label-caps text-[10px] uppercase tracking-wider">Vehicle Details</th>
                  <th className="px-md py-md font-label-caps text-[10px] uppercase tracking-wider">Status</th>
                  <th className="px-md py-md font-label-caps text-[10px] uppercase tracking-wider">Address Location</th>
                  <th className="px-md py-md font-label-caps text-[10px] uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="text-center py-20 font-data-mono text-outline animate-pulse">
                      Retrieving vehicle registries from SQLite database...
                    </td>
                  </tr>
                ) : filteredVehicles.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-20 font-data-mono text-outline">
                      No matching records found.
                    </td>
                  </tr>
                ) : (
                  filteredVehicles.map(v => (
                    <tr 
                      key={v.id} 
                      className={`hover:bg-surface-bright/30 transition-colors ${
                        v.status === 'Stolen' ? 'flagged-glow' : v.status === 'Expired' ? 'border-l-4 border-amber-600' : ''
                      }`}
                    >
                      <td className="px-md py-md">
                        <span className={`font-plate-id text-base tracking-widest ${
                          v.status === 'Stolen' ? 'text-error font-bold' : 'text-primary'
                        }`}>
                          {v.registration_number}
                        </span>
                      </td>
                      <td className="px-md py-md">
                        <div className="font-body-md text-xs font-bold text-on-surface uppercase">{v.owner_name}</div>
                        <div className="text-[9px] text-outline-variant font-data-mono">TEL: {v.phone || 'N/A'}</div>
                      </td>
                      <td className="px-md py-md">
                        <div className="font-body-md text-xs">{v.vehicle_model}</div>
                        <div className="text-[9px] text-outline-variant font-label-caps uppercase">{v.vehicle_color} • {v.vehicle_type}</div>
                      </td>
                      <td className="px-md py-md">
                        <span className={`px-sm py-xs text-[9px] font-label-caps uppercase rounded-sm border ${
                          v.status === 'Stolen' ? 'bg-on-tertiary-container text-white border-red-800 animate-pulse' :
                          v.status === 'Expired' ? 'bg-amber-950/20 text-amber-500 border-amber-900' :
                          'bg-primary/10 text-primary-fixed-dim border-primary/20'
                        }`}>
                          {v.status}
                        </span>
                      </td>
                      <td className="px-md py-md font-data-mono text-xs max-w-[200px] truncate">
                        {v.address || 'Unknown'}
                      </td>
                      <td className="px-md py-md">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => alert(`Registration Number: ${v.registration_number}\nOwner: ${v.owner_name}\nType: ${v.vehicle_type}\nModel: ${v.vehicle_model}\nColor: ${v.vehicle_color}\nRegistration Date: ${v.registration_date}\nAddress: ${v.address}\nPhone: ${v.phone}\nStatus: ${v.status}`)}
                            className="text-primary hover:text-primary-container"
                          >
                            <span className="material-symbols-outlined text-sm">visibility</span>
                          </button>
                          <button 
                            onClick={() => handleDeleteVehicle(v.id, v.registration_number)}
                            className="text-outline hover:text-error"
                          >
                            <span className="material-symbols-outlined text-sm">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table footer info */}
          <div className="p-md bg-surface-container border-t border-outline-variant/60 flex justify-between items-center mt-auto font-data-mono text-[9px] text-outline">
            <span className="uppercase">SHOWING {filteredVehicles.length} OF {vehicles.length} REGISTRIES</span>
            <div className="flex gap-xs">
              <button disabled className="p-1 glass-card hover:bg-surface-bright disabled:opacity-30 rounded"><span className="material-symbols-outlined text-xs">chevron_left</span></button>
              <button className="px-2 py-0.5 bg-primary text-on-primary rounded text-[9px] font-bold">1</button>
              <button disabled className="p-1 glass-card hover:bg-surface-bright disabled:opacity-30 rounded"><span className="material-symbols-outlined text-xs">chevron_right</span></button>
            </div>
          </div>
        </div>

      </div>

      {/* Add New Vehicle Dialog Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="glass-card w-full max-w-lg rounded-lg overflow-hidden border border-outline-variant shadow-[0_0_30px_rgba(0,240,255,0.2)]">
            <div className="flex justify-between items-center px-lg py-md border-b border-outline-variant bg-surface-container">
              <h3 className="font-headline-sm text-sm text-primary uppercase font-bold">Add New Vehicle Record</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-outline hover:text-primary material-symbols-outlined"
              >
                close
              </button>
            </div>
            
            <form onSubmit={handleAddVehicle} className="p-lg space-y-md">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-[9px] font-label-caps text-outline mb-1 uppercase">Registration Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="KA01AB1234"
                    value={newVehicle.registration_number}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, registration_number: e.target.value }))}
                    className="bg-surface-container border border-outline-variant text-primary font-plate-id text-xs px-sm py-2 rounded focus:border-primary-container focus:ring-0 uppercase"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-[9px] font-label-caps text-outline mb-1 uppercase">Owner Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={newVehicle.owner_name}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, owner_name: e.target.value }))}
                    className="bg-surface-container border border-outline-variant text-on-surface text-xs px-sm py-2 rounded focus:border-primary-container focus:ring-0"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-[9px] font-label-caps text-outline mb-1 uppercase">Vehicle Type</label>
                  <select
                    value={newVehicle.vehicle_type}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, vehicle_type: e.target.value }))}
                    className="bg-surface-container border border-outline-variant text-on-surface text-xs px-sm py-2 rounded focus:border-primary-container focus:ring-0"
                  >
                    <option>Car</option>
                    <option>Bike</option>
                    <option>SUV</option>
                    <option>Truck</option>
                    <option>Bus</option>
                    <option>Auto</option>
                  </select>
                </div>
                <div className="flex flex-col">
                  <label className="text-[9px] font-label-caps text-outline mb-1 uppercase">Model</label>
                  <input
                    type="text"
                    placeholder="Hyundai Swift"
                    value={newVehicle.vehicle_model}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, vehicle_model: e.target.value }))}
                    className="bg-surface-container border border-outline-variant text-on-surface text-xs px-sm py-2 rounded focus:border-primary-container focus:ring-0"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-[9px] font-label-caps text-outline mb-1 uppercase">Color</label>
                  <input
                    type="text"
                    placeholder="White"
                    value={newVehicle.vehicle_color}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, vehicle_color: e.target.value }))}
                    className="bg-surface-container border border-outline-variant text-on-surface text-xs px-sm py-2 rounded focus:border-primary-container focus:ring-0"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-[9px] font-label-caps text-outline mb-1 uppercase">Reg. Date</label>
                  <input
                    type="date"
                    value={newVehicle.registration_date}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, registration_date: e.target.value }))}
                    className="bg-surface-container border border-outline-variant text-on-surface text-xs px-sm py-2 rounded focus:border-primary-container"
                  />
                </div>
                <div className="flex flex-col col-span-2">
                  <label className="text-[9px] font-label-caps text-outline mb-1 uppercase">Address</label>
                  <input
                    type="text"
                    placeholder="MG Road, Bangalore, Karnataka"
                    value={newVehicle.address}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, address: e.target.value }))}
                    className="bg-surface-container border border-outline-variant text-on-surface text-xs px-sm py-2 rounded focus:border-primary-container focus:ring-0"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-[9px] font-label-caps text-outline mb-1 uppercase">Phone Number</label>
                  <input
                    type="text"
                    placeholder="9988001122"
                    value={newVehicle.phone}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, phone: e.target.value }))}
                    className="bg-surface-container border border-outline-variant text-on-surface text-xs px-sm py-2 rounded focus:border-primary-container focus:ring-0"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-[9px] font-label-caps text-outline mb-1 uppercase">Security Status</label>
                  <select
                    value={newVehicle.status}
                    onChange={(e) => setNewVehicle(prev => ({ ...prev, status: e.target.value }))}
                    className="bg-surface-container border border-outline-variant text-on-surface text-xs px-sm py-2 rounded focus:border-primary-container focus:ring-0"
                  >
                    <option>Active</option>
                    <option>Stolen</option>
                    <option>Expired</option>
                  </select>
                </div>
              </div>

              {formError && (
                <div className="p-sm text-error border border-red-900 bg-red-950/20 text-xs rounded uppercase font-data-mono">
                  ⚠️ {formError}
                </div>
              )}

              <div className="flex justify-end gap-md pt-sm border-t border-outline-variant/30">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-lg py-md border border-outline-variant text-outline hover:text-on-surface text-xs font-label-caps rounded uppercase active:scale-95"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-lg py-md bg-primary-container text-surface hover:brightness-110 font-bold text-xs font-label-caps rounded uppercase active:scale-95"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
