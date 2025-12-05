import React, { useState, useEffect } from 'react';

type CalculatorTab = 'concrete' | 'bricks' | 'steel' | 'beams';

interface SteelRow {
  id: number;
  dia: number;
  len: number;
  count: number;
}

interface SteelPreset {
  id: string;
  name: string;
  rows: SteelRow[];
}

const InfoTooltip = ({ text }: { text: string }) => (
  <div className="group relative inline-block ml-2 cursor-help align-middle">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400 hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    <div className="opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 sm:w-64 bg-slate-800 text-white text-xs p-3 rounded-lg shadow-xl z-50 pointer-events-none leading-relaxed text-center font-normal">
      {text}
      <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
    </div>
  </div>
);

export const AdvancedEngineeringCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CalculatorTab>('bricks');

  // --- Concrete State ---
  const [concreteVol, setConcreteVol] = useState(10); // in cubic meters
  const [mixGrade, setMixGrade] = useState('M20'); // M10, M15, M20, M25

  // --- Brickwork State ---
  const [wallL, setWallL] = useState(10); // ft
  const [wallH, setWallH] = useState(10); // ft
  const [wallT, setWallT] = useState(9); // inches (4.5 or 9)
  const [mortarRatio, setMortarRatio] = useState('1:6');

  // --- Beam State ---
  const [beamSpan, setBeamSpan] = useState(12); // ft
  const [supportType, setSupportType] = useState('simply'); // 'simply' | 'cantilever'

  // --- Steel State ---
  const [steelRows, setSteelRows] = useState<SteelRow[]>([
    { id: 1, dia: 12, len: 12, count: 10 }
  ]);
  const [presets, setPresets] = useState<SteelPreset[]>([]);
  const [presetName, setPresetName] = useState('');

  // Load presets on mount
  useEffect(() => {
    const saved = localStorage.getItem('steel_presets');
    if (saved) {
      try {
        setPresets(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load presets", e);
      }
    }
  }, []);

  // Save presets when changed
  useEffect(() => {
    if (presets.length > 0) {
      localStorage.setItem('steel_presets', JSON.stringify(presets));
    }
  }, [presets]);

  // --- Concrete Logic ---
  const calculateConcrete = () => {
    // Dry Volume Coefficient = 1.54
    const dryVol = concreteVol * 1.54;
    
    let ratios = { c: 1, s: 1.5, a: 3 }; // Default M20
    if (mixGrade === 'M10') ratios = { c: 1, s: 3, a: 6 };
    if (mixGrade === 'M15') ratios = { c: 1, s: 2, a: 4 };
    if (mixGrade === 'M25') ratios = { c: 1, s: 1, a: 2 };

    const sumRatio = ratios.c + ratios.s + ratios.a;
    
    // Cement (Density ~1440 kg/m3)
    const cementVol = (ratios.c / sumRatio) * dryVol;
    const cementKg = cementVol * 1440;
    const cementBags = cementKg / 50;

    // Sand (Density ~1600 kg/m3 approx)
    const sandVol = (ratios.s / sumRatio) * dryVol;
    const sandKg = sandVol * 1600;
    const sandCft = sandVol * 35.3147; // Convert m3 to cft

    // Aggregate (Density ~1500 kg/m3 approx)
    const aggVol = (ratios.a / sumRatio) * dryVol;
    const aggKg = aggVol * 1500;
    const aggCft = aggVol * 35.3147;

    return { cementBags, sandCft, aggCft, cementKg, sandKg, aggKg };
  };

  // --- Brickwork Logic ---
  const calculateBrickwork = () => {
    const l_m = wallL * 0.3048; // ft to m
    const h_m = wallH * 0.3048; // ft to m
    const t_m = wallT * 0.0254; // inch to m
    
    const wallVolume = l_m * h_m * t_m;
    
    // Brick dimensions: With mortar 200x100x100, Without 190x90x90
    const volBrickWithMortar = 0.2 * 0.1 * 0.1; 
    const volBrickNoMortar = 0.19 * 0.09 * 0.09; 
    
    const totalBricks = wallVolume / volBrickWithMortar;
    
    const totalVolBricksOnly = totalBricks * volBrickNoMortar;
    const wetMortarVol = wallVolume - totalVolBricksOnly;
    
    // Dry Volume = Wet * 1.33
    const dryMortarVol = wetMortarVol * 1.33; 
    
    let mRatio = { c: 1, s: 6 };
    if (mortarRatio === '1:4') mRatio = { c: 1, s: 4 };
    
    const sumRatio = mRatio.c + mRatio.s;
    const cementVol = (mRatio.c / sumRatio) * dryMortarVol;
    const cementBags = (cementVol * 1440) / 50; 
    
    const sandVol = (mRatio.s / sumRatio) * dryMortarVol;
    const sandCft = sandVol * 35.3147; 

    return { totalBricks, cementBags, sandCft };
  };

  // --- Beam Logic ---
  const calculateBeamDesign = () => {
    // Rule of thumb:
    // Simply Supported Depth (in) ≈ Span (ft) [L/12]
    // Cantilever Depth (in) ≈ Span (ft) * 2.4 [L/5]
    
    let depthInches = 9;
    if (supportType === 'simply') {
        depthInches = Math.max(9, Math.ceil(beamSpan));
    } else {
        depthInches = Math.max(9, Math.ceil(beamSpan * 2.4));
    }

    // Snap to 3" increments (standard construction sizes)
    if (depthInches > 9) {
        depthInches = Math.ceil(depthInches / 3) * 3;
    }

    const widthInches = 9; // Fixed for residential usually

    // Material Estimation
    // Volume = L x W x D
    const volCft = beamSpan * (widthInches / 12) * (depthInches / 12);
    const volM3 = volCft / 35.3147;

    // Steel Estimate (approx 120 kg/m3 for beams)
    const steelKg = volM3 * 120;

    return { w: widthInches, d: depthInches, volCft, steelKg };
  };

  // --- Steel Logic ---
  const addSteelRow = () => {
    setSteelRows([...steelRows, { id: Date.now(), dia: 10, len: 12, count: 1 }]);
  };

  const updateSteelRow = (id: number, field: string, val: number) => {
    setSteelRows(prev => prev.map(row => row.id === id ? { ...row, [field]: val } : row));
  };

  const removeSteelRow = (id: number) => {
    setSteelRows(prev => prev.filter(row => row.id !== id));
  };

  const calculateSteelTotal = () => {
    let totalWt = 0;
    const details = steelRows.map(row => {
        const unitWt = (row.dia * row.dia) / 162; 
        const rowWt = unitWt * row.len * row.count;
        totalWt += rowWt;
        return { ...row, unitWt, rowWt };
    });
    return { details, totalWt };
  };

  // Preset Management
  const handleSavePreset = () => {
    if (!presetName.trim()) return;
    const newPreset: SteelPreset = {
      id: Date.now().toString(),
      name: presetName,
      rows: [...steelRows] // Clone
    };
    setPresets([...presets, newPreset]);
    setPresetName('');
  };

  const handleLoadPreset = (preset: SteelPreset) => {
    if (window.confirm(`Load "${preset.name}"? This will replace current rows.`)) {
      setSteelRows(preset.rows.map(r => ({...r, id: Math.random()}))); // New IDs to avoid conflict
    }
  };

  const handleDeletePreset = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Delete this saved configuration?')) {
      setPresets(presets.filter(p => p.id !== id));
    }
  };

  const concreteRes = calculateConcrete();
  const brickRes = calculateBrickwork();
  const beamRes = calculateBeamDesign();
  const steelRes = calculateSteelTotal();

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 mt-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b pb-4">
        <div>
           <h2 className="text-xl font-bold text-slate-800">Advanced Engineering Calculator</h2>
           <p className="text-xs text-slate-500">Site-ready calculations for mixes, walls, beams, and reinforcement</p>
        </div>
        
        {/* Tab Nav */}
        <div className="flex space-x-1 mt-4 sm:mt-0 bg-slate-100 p-1 rounded-lg overflow-x-auto max-w-full">
           {(['concrete', 'bricks', 'beams', 'steel'] as CalculatorTab[]).map(tab => (
             <button
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`px-3 py-2 text-sm font-semibold rounded-md transition-all whitespace-nowrap ${
                 activeTab === tab 
                 ? 'bg-white text-blue-600 shadow-sm' 
                 : 'text-slate-500 hover:text-slate-700'
               }`}
             >
               {tab.charAt(0).toUpperCase() + tab.slice(1)}
             </button>
           ))}
        </div>
      </div>

      {/* --- CONCRETE TAB --- */}
      {activeTab === 'concrete' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-700 uppercase flex items-center">
                Input Parameters
                <InfoTooltip text="Dry Volume Coefficient of 1.54 is applied to convert Wet Volume to Dry Volume (54% increase) to account for shrinkage and voids." />
              </h3>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Required Volume (Wet)</label>
                <div className="flex items-center">
                    <input 
                        type="number" 
                        value={concreteVol}
                        onChange={(e) => setConcreteVol(parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border rounded-l-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <span className="bg-slate-100 border border-l-0 px-3 py-2 rounded-r-lg text-slate-600 text-sm">m³</span>
                </div>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Concrete Grade</label>
                <select 
                    value={mixGrade} 
                    onChange={(e) => setMixGrade(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                    <option value="M10">M10 (1 : 3 : 6)</option>
                    <option value="M15">M15 (1 : 2 : 4)</option>
                    <option value="M20">M20 (1 : 1.5 : 3)</option>
                    <option value="M25">M25 (1 : 1 : 2)</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">Ratio (Cement : Sand : Aggregate)</p>
              </div>
           </div>

           <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
              <h3 className="text-sm font-bold text-slate-700 uppercase mb-4 flex items-center">
                Mix Design Quantities
                <InfoTooltip text="Based on Cement Density = 1440 kg/m³. 1 Bag = 50kg. Sand/Aggregate density approx 1600/1500 kg/m³." />
              </h3>
              <div className="space-y-3">
                 <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <span className="text-slate-600 font-medium">Cement</span>
                    <div className="text-right">
                        <div className="text-lg font-bold text-slate-800">{concreteRes.cementBags.toFixed(1)} Bags</div>
                        <div className="text-xs text-slate-400">{Math.round(concreteRes.cementKg)} kg</div>
                    </div>
                 </div>
                 <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <span className="text-slate-600 font-medium">Sand</span>
                    <div className="text-right">
                        <div className="text-lg font-bold text-slate-800">{concreteRes.sandCft.toFixed(1)} cft</div>
                        <div className="text-xs text-slate-400">{Math.round(concreteRes.sandKg)} kg</div>
                    </div>
                 </div>
                 <div className="flex justify-between items-center pb-2">
                    <span className="text-slate-600 font-medium">Aggregate</span>
                    <div className="text-right">
                        <div className="text-lg font-bold text-slate-800">{concreteRes.aggCft.toFixed(1)} cft</div>
                        <div className="text-xs text-slate-400">{Math.round(concreteRes.aggKg)} kg</div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* --- BRICKS TAB --- */}
      {activeTab === 'bricks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-700 uppercase flex items-center">
                    Wall Dimensions & Specs
                    <InfoTooltip text="Calculations subtract brick volume from total wall volume to find wet mortar volume. 33% extra added for frog filling and wastage (1.33 factor)." />
                </h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Length (ft)</label>
                        <input 
                            type="number" 
                            value={wallL} 
                            onChange={e => setWallL(parseFloat(e.target.value)||0)} 
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Height (ft)</label>
                        <input 
                            type="number" 
                            value={wallH} 
                            onChange={e => setWallH(parseFloat(e.target.value)||0)} 
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                        />
                    </div>
                </div>
                
                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-1">Wall Thickness</label>
                   <div className="flex space-x-4">
                      <label className={`flex items-center space-x-2 border p-3 rounded-lg flex-1 cursor-pointer transition-colors ${wallT === 4.5 ? 'bg-blue-50 border-blue-300 ring-1 ring-blue-300' : 'hover:bg-slate-50'}`}>
                          <input type="radio" checked={wallT === 4.5} onChange={() => setWallT(4.5)} name="wallT" className="text-blue-600" />
                          <span className="text-sm font-medium">4.5" (Partition)</span>
                      </label>
                      <label className={`flex items-center space-x-2 border p-3 rounded-lg flex-1 cursor-pointer transition-colors ${wallT === 9 ? 'bg-blue-50 border-blue-300 ring-1 ring-blue-300' : 'hover:bg-slate-50'}`}>
                          <input type="radio" checked={wallT === 9} onChange={() => setWallT(9)} name="wallT" className="text-blue-600" />
                          <span className="text-sm font-medium">9" (Main Wall)</span>
                      </label>
                   </div>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Mortar Ratio</label>
                    <select 
                        value={mortarRatio} 
                        onChange={e => setMortarRatio(e.target.value)} 
                        className="w-full px-3 py-2 border rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                        <option value="1:4">1:4 (Rich Mix - External/Bath)</option>
                        <option value="1:6">1:6 (Standard Mix - Internal)</option>
                    </select>
                </div>
             </div>

             <div className="bg-orange-50 p-5 rounded-xl border border-orange-200">
                <h3 className="text-sm font-bold text-orange-900 uppercase mb-4 flex items-center">
                    Material Estimate
                    <InfoTooltip text="Standard Modular Brick Size assumed: 190x90x90 mm. With mortar thickness: 200x100x100 mm." />
                </h3>
                <div className="flex flex-col items-center justify-center mb-6 py-4 bg-white/50 rounded-xl border border-orange-100">
                    <div className="text-4xl font-extrabold text-orange-600">{Math.ceil(brickRes.totalBricks).toLocaleString()}</div>
                    <div className="text-sm font-medium text-orange-800">Total Bricks Required</div>
                    <div className="text-[10px] text-orange-400 mt-1">Based on standard modular size</div>
                </div>
                
                <div className="bg-white p-4 rounded-lg border border-orange-100 shadow-sm">
                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-3 flex items-center">
                        <span className="w-2 h-2 bg-slate-400 rounded-full mr-2"></span>
                        Mortar Components (Dry Volume)
                    </h4>
                    <div className="flex justify-between mb-2 border-b border-dashed border-slate-100 pb-2">
                        <span className="text-sm text-slate-600 font-medium">Cement</span>
                        <span className="text-lg font-bold text-slate-800">{brickRes.cementBags.toFixed(1)} <span className="text-xs font-normal text-slate-500">Bags</span></span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-sm text-slate-600 font-medium">Sand</span>
                        <span className="text-lg font-bold text-slate-800">{brickRes.sandCft.toFixed(1)} <span className="text-xs font-normal text-slate-500">cft</span></span>
                    </div>
                </div>
             </div>
        </div>
      )}

      {/* --- BEAM SIZING TAB --- */}
      {activeTab === 'beams' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
                <h3 className="text-sm font-bold text-slate-700 uppercase flex items-center">
                    Beam Design Parameters
                    <InfoTooltip text="Calculates recommended depth based on span/deflection criteria (L/12 for Simply Supported, L/5 for Cantilever)." />
                </h3>
                
                <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Clear Span (Length in Feet)</label>
                    <input 
                        type="number" 
                        value={beamSpan} 
                        onChange={e => setBeamSpan(parseFloat(e.target.value)||0)} 
                        className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-lg font-bold text-slate-800" 
                    />
                </div>

                <div>
                   <label className="block text-xs font-medium text-slate-500 mb-2">Support Condition</label>
                   <div className="grid grid-cols-2 gap-4">
                      <label className={`border p-3 rounded-lg cursor-pointer transition-colors ${supportType === 'simply' ? 'bg-indigo-50 border-indigo-300 ring-1 ring-indigo-300' : 'hover:bg-slate-50'}`}>
                          <div className="flex items-center mb-2">
                             <input type="radio" checked={supportType === 'simply'} onChange={() => setSupportType('simply')} className="text-indigo-600" />
                             <span className="ml-2 text-sm font-bold text-slate-700">Simply Supported</span>
                          </div>
                          <div className="h-1 bg-slate-300 w-full relative mt-4">
                             <div className="absolute -top-1 left-0 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-slate-400"></div>
                             <div className="absolute -top-1 right-0 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[10px] border-b-slate-400"></div>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-2">Supported on both ends (Columns/Walls)</p>
                      </label>

                      <label className={`border p-3 rounded-lg cursor-pointer transition-colors ${supportType === 'cantilever' ? 'bg-indigo-50 border-indigo-300 ring-1 ring-indigo-300' : 'hover:bg-slate-50'}`}>
                          <div className="flex items-center mb-2">
                             <input type="radio" checked={supportType === 'cantilever'} onChange={() => setSupportType('cantilever')} className="text-indigo-600" />
                             <span className="ml-2 text-sm font-bold text-slate-700">Cantilever</span>
                          </div>
                          <div className="h-1 bg-slate-300 w-full relative mt-4">
                             <div className="absolute -top-4 left-0 w-2 h-8 bg-slate-400"></div>
                          </div>
                          <p className="text-[10px] text-slate-400 mt-2">Fixed at one end, free at other (Balcony)</p>
                      </label>
                   </div>
                </div>
            </div>

            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 flex flex-col justify-center">
                 <div className="text-center mb-6">
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Recommended Beam Size</div>
                    <div className="inline-block bg-white border-2 border-slate-800 px-6 py-4 rounded-lg shadow-[4px_4px_0px_0px_rgba(30,41,59,1)]">
                        <span className="text-3xl font-black text-slate-800">{beamRes.w}" x {beamRes.d}"</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Width x Depth</p>
                 </div>

                 <div className="bg-white rounded-lg p-4 border border-slate-200">
                    <h4 className="text-xs font-bold text-slate-400 uppercase mb-3">Estimated Materials (Per Beam)</h4>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-600">Concrete Volume</span>
                        <span className="font-bold text-slate-800">{beamRes.volCft.toFixed(2)} cft</span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-600">Steel Reinforcement</span>
                        <span className="font-bold text-slate-800">~{beamRes.steelKg.toFixed(1)} kg</span>
                    </div>
                 </div>
                 <p className="text-[10px] text-red-400 mt-4 italic text-center">* Disclaimer: Rule of thumb only. Final design requires structural engineer verification.</p>
            </div>
        </div>
      )}

      {/* --- STEEL TAB --- */}
      {activeTab === 'steel' && (
        <div>
            {/* Header Area */}
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-slate-700 uppercase flex items-center">
                    Bar Bending Schedule (BBS)
                    <InfoTooltip text="Standard Formula: Weight (kg/m) = D² / 162. where D is the diameter of the bar in millimeters." />
                </h3>
            </div>

            {/* Presets Manager */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mb-6 flex flex-wrap gap-3 items-center">
                <div className="text-xs font-bold text-slate-500 uppercase">Presets:</div>
                
                {presets.map(preset => (
                  <div key={preset.id} className="flex items-center bg-white border border-slate-300 rounded-md overflow-hidden shadow-sm">
                    <button 
                      onClick={() => handleLoadPreset(preset)}
                      className="px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                      title="Load this preset"
                    >
                      {preset.name}
                    </button>
                    <button 
                      onClick={(e) => handleDeletePreset(preset.id, e)}
                      className="px-2 py-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 border-l border-slate-200 transition-colors"
                      title="Delete preset"
                    >
                      ×
                    </button>
                  </div>
                ))}

                <div className="flex-grow"></div>
                
                <div className="flex items-center gap-2">
                   <input 
                      type="text" 
                      placeholder="Name config..." 
                      value={presetName}
                      onChange={(e) => setPresetName(e.target.value)}
                      className="text-sm border border-slate-300 rounded-md px-2 py-1.5 focus:ring-2 focus:ring-blue-500 outline-none w-32 md:w-48"
                   />
                   <button 
                      onClick={handleSavePreset}
                      disabled={!presetName.trim()}
                      className="text-xs bg-slate-700 text-white px-3 py-2 rounded-md hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                   >
                      Save Preset
                   </button>
                </div>
            </div>
            
            <div className="overflow-x-auto border rounded-lg mb-4 shadow-sm bg-white">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">Dia (mm)</th>
                            <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">Length (m)</th>
                            <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase">No. of Bars</th>
                            <th className="px-4 py-3 text-right text-xs font-bold text-slate-500 uppercase">Unit Wt (kg/m)</th>
                            <th className="px-4 py-3 text-right text-xs font-bold text-slate-500 uppercase">Total (kg)</th>
                            <th className="px-4 py-3 text-center text-xs font-bold text-slate-500 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {steelRes.details.map((row) => (
                            <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-4 py-2">
                                    <select 
                                        value={row.dia} 
                                        onChange={(e) => updateSteelRow(row.id, 'dia', Number(e.target.value))}
                                        className="w-full border-0 bg-transparent py-1.5 pl-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm font-medium"
                                    >
                                        <option value={8}>8mm</option>
                                        <option value={10}>10mm</option>
                                        <option value={12}>12mm</option>
                                        <option value={16}>16mm</option>
                                        <option value={20}>20mm</option>
                                        <option value={25}>25mm</option>
                                        <option value={32}>32mm</option>
                                    </select>
                                </td>
                                <td className="px-4 py-2">
                                    <input 
                                        type="number" 
                                        value={row.len} 
                                        onChange={(e) => updateSteelRow(row.id, 'len', parseFloat(e.target.value)||0)}
                                        className="w-full border-0 bg-transparent py-1.5 pl-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm"
                                        placeholder="0"
                                    />
                                </td>
                                <td className="px-4 py-2">
                                     <input 
                                        type="number" 
                                        value={row.count} 
                                        onChange={(e) => updateSteelRow(row.id, 'count', parseFloat(e.target.value)||0)}
                                        className="w-full border-0 bg-transparent py-1.5 pl-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm"
                                        placeholder="0"
                                    />
                                </td>
                                <td className="px-4 py-3 text-right text-sm text-slate-500 font-mono">
                                    {row.unitWt.toFixed(3)}
                                </td>
                                <td className="px-4 py-3 text-right text-sm font-bold text-slate-700 font-mono">
                                    {row.rowWt.toFixed(2)}
                                </td>
                                <td className="px-4 py-2 text-center">
                                    {steelRows.length > 0 && (
                                        <button 
                                            onClick={() => removeSteelRow(row.id)} 
                                            className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-50"
                                            title="Remove row"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-slate-200">
                        <tr>
                            <td colSpan={6} className="px-0 py-0">
                                <button 
                                    onClick={addSteelRow}
                                    className="w-full py-3 text-xs font-bold text-blue-600 hover:bg-blue-50 transition-colors flex items-center justify-center uppercase tracking-wide border-b border-slate-200"
                                >
                                    + Add New Row
                                </button>
                            </td>
                        </tr>
                        <tr>
                            <td colSpan={4} className="px-4 py-4 text-right text-sm font-bold text-slate-700 uppercase tracking-wide">
                                Total Steel Required:
                            </td>
                            <td className="px-4 py-4 text-right">
                                 <div className="text-xl font-black text-blue-700">{steelRes.totalWt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-sm font-medium text-slate-500">kg</span></div>
                                 {steelRes.totalWt > 1000 && (
                                     <div className="text-xs text-slate-500 font-medium">
                                        ≈ {(steelRes.totalWt / 1000).toFixed(3)} Metric Tons
                                     </div>
                                 )}
                            </td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>
            </div>
            <p className="text-xs text-slate-400 italic">* Formula: D² / 162 = kg/meter. Standard lengths are usually 12 meters per bar.</p>
        </div>
      )}
    </div>
  );
};