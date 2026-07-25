import { useState } from "react";
import {
    Plus, Minus, Crosshair, Layers, Droplets, ShieldAlert,
    X, TrendingUp, AlertTriangle
} from "lucide-react";
import Sidebar from "../components/Sidebar.jsx";
import Navbar from "../components/Navbar.jsx";

export default function OrchardMap() {
    const [layers, setLayers] = useState({
        pestDensity: true,
        soilMoisture: false,
        trapHealth: false,
    });
    const [isDetailOpen, setIsDetailOpen] = useState(true);
    const [mapZoom, setMapZoom] = useState(1);

    const handleZoomIn = () => setMapZoom(z => Math.min(z + 0.5, 4));
    const handleZoomOut = () => setMapZoom(z => Math.max(z - 0.5, 1));
    const handleResetZoom = () => setMapZoom(1);

    return (
        <div className="h-screen w-full bg-[#151221] text-white flex flex-col font-sans overflow-hidden">

            {/* Shared Navbar — connected to AuthContext via UserBadge */}
            <Navbar />

            <div className="flex flex-1 overflow-hidden">
                {/* 4.2 LEFT SIDEBAR */}
                <Sidebar />

                {/* 4.3 MAP CANVAS */}
                <main className="flex-1 relative bg-[#110f1a] overflow-hidden">
                    {/* Demo Map Background */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <div
                            className="w-full h-full origin-center transition-transform duration-500 ease-out"
                            style={{ transform: `scale(${mapZoom})` }}
                        >
                            <iframe
                                width="100%" height="100%" frameBorder="0" scrolling="no" marginHeight="0" marginWidth="0"
                                src="https://www.openstreetmap.org/export/embed.html?bbox=-120.2%2C36.7%2C-119.8%2C36.9&amp;layer=mapnik"
                                className="w-full h-full object-cover"
                            ></iframe>
                        </div>
                    </div>

                    {/* Floating Map Layers */}
                    <div className="absolute top-6 left-6 w-[280px] bg-[#31344A]/95 backdrop-blur-2xl rounded-2xl border border-transparent shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden z-10 p-5 pb-6">
                        <h3 className="text-[15px] font-medium text-[#D4B3FF] tracking-wide mb-4">Map Layers</h3>
                        <div className="space-y-2.5">
                            <ToggleRow
                                icon={Layers} label="Pest Density"
                                active={layers.pestDensity}
                                onChange={() => setLayers(p => ({ ...p, pestDensity: !p.pestDensity }))}
                            />
                            <ToggleRow
                                icon={Droplets} label="Soil Moisture"
                                active={layers.soilMoisture}
                                onChange={() => setLayers(p => ({ ...p, soilMoisture: !p.soilMoisture }))}
                            />
                            <ToggleRow
                                icon={ShieldAlert} label="Trap Health"
                                active={layers.trapHealth}
                                onChange={() => setLayers(p => ({ ...p, trapHealth: !p.trapHealth }))}
                            />
                        </div>
                    </div>

                    {/* Active Alerts Panel */}
                    <div className="absolute top-[270px] left-6 w-[280px] bg-[#31344A]/95 backdrop-blur-2xl rounded-2xl border border-transparent shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden z-10 p-5">
                        <h4 className="text-[11px] font-mono font-medium text-white/50 tracking-[0.2em] mb-4 uppercase">Active Alerts</h4>
                        <div className="bg-[#5D3841] rounded-lg p-3.5 pl-4 flex gap-3 relative overflow-hidden">
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#F97066]"></div>
                            <div className="mt-0.5">
                                <AlertTriangle className="w-[18px] h-[18px] text-[#F97066]" />
                            </div>
                            <div>
                                <div className="text-[13px] font-bold text-[#F97066]">Codling Moth Spike</div>
                                <div className="text-[11px] text-[#F97066]/70 mt-0.5">Block B-14 • High Density</div>
                            </div>
                        </div>
                    </div>

                    {/* Map Controls */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-[#1f1b33] p-1.5 rounded-full border border-transparent shadow-lg shadow-black/50 z-10">
                        <ControlButton icon={Minus} onClick={handleZoomOut} disabled={mapZoom <= 1} />
                        <ControlButton icon={Plus} onClick={handleZoomIn} disabled={mapZoom >= 4} />
                        <div className="w-px h-5 bg-[#2e2a45] mx-1"></div>
                        <ControlButton icon={Crosshair} onClick={handleResetZoom} />
                        <ControlButton icon={Layers} />
                    </div>
                </main>

                {/* 4.4 RIGHT DETAIL PANEL */}
                {isDetailOpen && (
                    <aside className="absolute top-4 right-4 bottom-4 w-[340px] bg-[#31344A]/90 backdrop-blur-2xl rounded-3xl border border-transparent shrink-0 flex flex-col z-20 shadow-[0_8px_32px_rgba(0,0,0,0.5)] overflow-hidden">
                        <div className="p-6 flex-1 overflow-y-auto custom-scrollbar no-scrollbar">
                            {/* Header row */}
                            <div className="flex items-center justify-between mb-4">
                                <div className="bg-[#5D4CD2]/80 px-3 py-1 rounded-md text-[13px] font-medium text-white/90">
                                    Block B-14
                                </div>
                                <button onClick={() => setIsDetailOpen(false)} className="text-white/60 hover:text-white transition">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Title area */}
                            <h2 className="text-[22px] font-bold text-white leading-tight mb-1">North Ridge Orchard</h2>
                            <div className="text-[13px] font-medium text-[#F97066] flex items-center gap-1.5 mb-6">
                                Status: Action Required
                            </div>

                            {/* Stat cards */}
                            <div className="grid grid-cols-2 gap-3 mb-6">
                                <div className="bg-[#1A1823] rounded-xl p-4">
                                    <div className="text-[10px] font-bold text-white/50 mb-1 uppercase tracking-wider">Total Traps</div>
                                    <div className="text-2xl font-bold text-white">42</div>
                                </div>
                                <div className="bg-[#1A1823] rounded-xl p-4">
                                    <div className="text-[10px] font-bold text-white/50 mb-1 uppercase tracking-wider">Active Alerts</div>
                                    <div className="text-2xl font-bold text-[#F97066]">08</div>
                                </div>
                            </div>

                            {/* Trap Status Breakdown */}
                            <div className="mb-6">
                                <h3 className="text-sm font-semibold text-white/80 mb-3 flex items-center gap-2 font-mono">
                                    <span className="w-4 h-4 border border-white/40 rounded-[3px] flex items-center justify-center">
                                        <span className="w-2 h-0.5 bg-white/40"></span>
                                    </span>
                                    Trap Status Breakdown
                                </h3>
                                <div className="space-y-2">
                                    <StatusRow icon={<div className="w-2.5 h-2.5 rounded-[3px] bg-[#F97066]"></div>} id="T-1402" label="Threshold Exceeded" value="94" color="text-[#F97066]" />
                                    <StatusRow icon={<div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[9px] border-[#D4B3FF]"></div>} id="T-1405" label="Rising Levels" value="52" color="text-[#D4B3FF]" />
                                    <StatusRow icon={<div className="w-2.5 h-2.5 rounded-full bg-[#B3C5FF]"></div>} id="T-1408" label="Within Range" value="08" color="text-[#B3C5FF]" />
                                </div>
                            </div>

                            {/* 7-Day Projection */}
                            <div className="mb-4 p-4 bg-[#1A1823] rounded-xl">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-xs font-semibold text-white/80">7-Day Projection</h3>
                                    <TrendingUp className="w-4 h-4 text-white/60" />
                                </div>

                                {/* Simple CSS Bar Chart */}
                                <div className="flex items-end justify-between h-20 gap-1.5 mb-3">
                                    {[25, 35, 30, 45, 60, 70, 60].map((height, i) => (
                                        <div key={i} className="w-full flex flex-col items-center group">
                                            <div
                                                className={`w-full rounded-sm transition-all ${i === 6 ? 'bg-[#E3A899]' : i === 5 ? 'bg-[#D4B3FF]' : 'bg-[#6B638A]'}`}
                                                style={{ height: `${height}%` }}
                                            ></div>
                                        </div>
                                    ))}
                                </div>
                                <div className="text-[10px] text-white/50 text-center">
                                    Estimated 15% increase in activity
                                </div>
                            </div>
                        </div>

                        {/* Bottom button */}
                        <div className="p-4 bg-[#232535]">
                            <button className="w-full bg-[#E4D4FF] hover:bg-white text-[#4A2D87] py-3 rounded-xl font-mono text-[13px] font-bold transition">
                                Generate Treatment Plan
                            </button>
                        </div>
                    </aside>
                )}
            </div>

            {/* 4.5 BOTTOM STATUS BAR */}
            <footer className="h-10 bg-[#151221] border-t border-[#2e2a45] flex items-center justify-between px-6 text-xs text-[#a8a3bd] shrink-0 font-mono">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                        <span className="text-white">System: Online</span>
                    </div>
                    <span>Last sync: 2 mins ago</span>
                </div>
                <div className="flex items-center gap-6">
                    <a href="#" className="hover:text-white transition">Privacy Policy</a>
                    <a href="#" className="hover:text-white transition">API Docs</a>
                    <span className="text-[#4c3a75]">PestAI Precision Agriculture © 2024</span>
                </div>
            </footer>
        </div>
    );
}

// Subcomponents for reusability
function ToggleRow({ icon: Icon, label, active, onChange }) {
    return (
        <div
            onClick={onChange}
            className={`flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition ${active ? 'bg-[#4C3A75]/50 border border-[#7C3AED]/30' : 'bg-[#1A1823] border border-transparent'
                }`}
        >
            <div className="flex items-center gap-3.5">
                <Icon className={`w-[18px] h-[18px] ${active ? 'text-[#D4B3FF]' : 'text-white/70'}`} />
                <span className={`text-[13px] font-mono ${active ? 'text-white' : 'text-white/70'}`}>{label}</span>
            </div>

            {/* Checkbox */}
            <div className={`w-4 h-4 rounded-[4px] flex items-center justify-center transition-colors ${active ? 'bg-[#D4B3FF]' : 'bg-white'
                }`}>
                {active && (
                    <svg className="w-3 h-3 text-[#4C3A75]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                )}
            </div>
        </div>
    );
}

function ControlButton({ icon: Icon, onClick, disabled }) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition ${disabled
                ? 'text-white/20 cursor-not-allowed'
                : 'text-[#a8a3bd] hover:text-white hover:bg-[#2e2a45]'
                }`}
        >
            <Icon className="w-5 h-5" />
        </button>
    );
}

function StatusRow({ icon, id, label, value, color }) {
    return (
        <div className="flex items-center justify-between p-3 rounded-xl bg-[#1A1823]">
            <div className="flex items-center gap-4">
                <span className="flex items-center justify-center w-4 h-4">{icon}</span>
                <div>
                    <div className="text-[13px] font-bold text-white font-mono">{id}</div>
                    <div className="text-[11px] text-white/50">{label}</div>
                </div>
            </div>
            <div className={`text-[15px] font-bold font-mono ${color}`}>{value}</div>
        </div>
    );
}
