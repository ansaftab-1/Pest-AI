import { useState, useRef, useEffect, useCallback } from "react";
import {
    Search, Wrench, Battery,
    Wifi, WifiOff, CheckCircle, ShieldAlert, Calendar, Sliders, Image,
    AlertTriangle, ChevronDown, Check, X, Trash2, Loader2
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import Sidebar from "../components/Sidebar.jsx";
import Navbar from "../components/Navbar.jsx";
import { useLiveTraps } from "../hooks/useLiveTraps";
import { trapApi } from "../services/apiService";
import { hasAccess } from "../utils/rbac";
import { useAuth } from "../context/AuthContext";

// Available Zones definition
const ZONES = [
    { id: 'ALL', name: 'All Zones', sectorCode: 'ALL', trapCount: 320 },
    { id: 'ZONE_A', name: 'Zone Alpha', sectorCode: 'Sector A', trapCount: 84 },
    { id: 'ZONE_B', name: 'Zone Beta', sectorCode: 'Sector B', trapCount: 78 },
    { id: 'ZONE_C', name: 'Zone Gamma', sectorCode: 'Sector C', trapCount: 92 },
    { id: 'ZONE_D', name: 'Zone Delta', sectorCode: 'Sector D', trapCount: 66 },
];

// Zone specific stats mapping
const zoneStatsMap = {
    ALL: { online: 312, offline: 5, maintenance: 3, lowPower: 12 },
    ZONE_A: { online: 81, offline: 1, maintenance: 1, lowPower: 3 },
    ZONE_B: { online: 76, offline: 1, maintenance: 0, lowPower: 4 },
    ZONE_C: { online: 90, offline: 1, maintenance: 1, lowPower: 2 },
    ZONE_D: { online: 65, offline: 2, maintenance: 1, lowPower: 3 },
};

// Zone specific chart data
const zoneChartMap = {
    ALL: {
        peak: '14:30', avgRate: 18.4, total24h: 442,
        data: [
            { time: '00:00', count: 120 },
            { time: '06:00', count: 180 },
            { time: '12:00', count: 310 },
            { time: '18:00', count: 380 },
            { time: '23:59', count: 190 },
        ]
    },
    ZONE_A: {
        peak: '12:00', avgRate: 5.2, total24h: 125,
        data: [
            { time: '00:00', count: 30 },
            { time: '06:00', count: 50 },
            { time: '12:00', count: 95 },
            { time: '18:00', count: 110 },
            { time: '23:59', count: 45 },
        ]
    },
    ZONE_B: {
        peak: '18:00', avgRate: 4.8, total24h: 115,
        data: [
            { time: '00:00', count: 25 },
            { time: '06:00', count: 40 },
            { time: '12:00', count: 70 },
            { time: '18:00', count: 105 },
            { time: '23:59', count: 50 },
        ]
    },
    ZONE_C: {
        peak: '14:00', avgRate: 5.6, total24h: 134,
        data: [
            { time: '00:00', count: 40 },
            { time: '06:00', count: 55 },
            { time: '12:00', count: 85 },
            { time: '18:00', count: 120 },
            { time: '23:59', count: 60 },
        ]
    },
    ZONE_D: {
        peak: '16:30', avgRate: 2.8, total24h: 68,
        data: [
            { time: '00:00', count: 25 },
            { time: '06:00', count: 35 },
            { time: '12:00', count: 60 },
            { time: '18:00', count: 45 },
            { time: '23:59', count: 35 },
        ]
    },
};

// allPriorityTraps is now sourced from Firestore via useLiveTraps hook (see component)

const initialEvents = [
    { id: 1, time: '14:42', trap: 'TR-8024', zoneId: 'ZONE_A', message: 'detected 3x Codling Moth', type: 'detection' },
    { id: 2, time: '14:38', trap: 'TR-8092', zoneId: 'ZONE_C', message: 'detected 1x Apple Maggot', type: 'detection' },
    { id: 3, time: '14:31', trap: 'TR-8024', zoneId: 'ZONE_A', message: 'detected 1x Leafroller', type: 'detection' },
    { id: 4, time: '14:15', trap: 'TR-7911', zoneId: 'ZONE_D', message: 'Signal Lost - Check Unit', type: 'alert' },
    { id: 5, time: '13:58', trap: 'TR-8041', zoneId: 'ZONE_B', message: 'detected 2x Codling Moth', type: 'detection' },
    { id: 6, time: '13:20', trap: 'TR-8105', zoneId: 'ZONE_A', message: 'Critical Battery Warning', type: 'alert' },
];

export default function TrapAnalytics() {
    const { role } = useAuth();
    const adminAccess = hasAccess('admin', role);

    const [selectedZone, setSelectedZone] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [events, setEvents] = useState(initialEvents);
    const [deletingId, setDeletingId] = useState(null);

    // ── Live Firestore data ──────────────────────────────────
    const zoneFilter = selectedZone === 'ALL' ? '' : ZONES.find(z => z.id === selectedZone)?.name || '';
    const { traps: liveTraps, metrics: liveMetrics, loading: trapsLoading } = useLiveTraps({ zone: zoneFilter });

    // Map live Firestore traps to the shape the existing UI expects
    const allPriorityTraps = liveTraps.map(t => ({
        id:     t.trapId || t.id,
        zoneId: ZONES.find(z => z.name === t.zone)?.id || 'ZONE_A',
        sector: t.zone || 'Unknown',
        status: t.status || 'offline',
        battery: t.batteryLevel ?? 0,
        signal:  Math.round((t.signalStrength ?? 0) / 25), // 0-100 → 0-4 bars
        species: t.species,
        catchCount: t.catchCount,
        _firestoreId: t.id,
    }));

    const dropdownRef = useRef(null);

    // Close dropdown on click outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Admin: delete trap via API
    const handleDeleteTrap = useCallback(async (trap) => {
        if (!window.confirm('Delete trap ' + trap.id + '? This cannot be undone.')) return;
        setDeletingId(trap.id);
        try {
            await trapApi.delete(trap._firestoreId);
        } catch (err) {
            alert('Delete failed: ' + err.message);
        } finally {
            setDeletingId(null);
        }
    }, []);

    // Filter traps based on Zone & Search Query
    const filteredTraps = allPriorityTraps.filter(trap => {
        const matchesZone = selectedZone === 'ALL' || trap.zoneId === selectedZone;
        const matchesSearch = searchQuery === '' || 
            trap.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
            trap.sector.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesZone && matchesSearch;
    });

    // Filter events based on Zone & Search Query
    const filteredEvents = events.filter(event => {
        const matchesZone = selectedZone === 'ALL' || event.zoneId === selectedZone;
        const matchesSearch = searchQuery === '' || 
            event.trap.toLowerCase().includes(searchQuery.toLowerCase()) ||
            event.message.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesZone && matchesSearch;
    });

    // Use live metrics when available, fallback to static map
    const activeStats = {
        online:      liveMetrics.online      ?? zoneStatsMap[selectedZone]?.online      ?? 0,
        offline:     liveMetrics.offline     ?? zoneStatsMap[selectedZone]?.offline     ?? 0,
        maintenance: liveMetrics.maintenance ?? zoneStatsMap[selectedZone]?.maintenance ?? 0,
        lowPower:    liveMetrics.lowPower    ?? zoneStatsMap[selectedZone]?.lowPower    ?? 0,
    };
    const activeChart = zoneChartMap[selectedZone] || zoneChartMap.ALL;
    const activeZoneObj = ZONES.find(z => z.id === selectedZone);

    const loadMoreEvents = () => {
        const more = [
            { id: 7, time: '13:10', trap: 'TR-8024', zoneId: 'ZONE_A', message: 'detected 1x Leafroller', type: 'detection' },
            { id: 8, time: '12:45', trap: 'TR-7911', zoneId: 'ZONE_D', message: 'Maintenance Mode Enabled', type: 'maintenance' },
            { id: 9, time: '11:10', trap: 'TR-8092', zoneId: 'ZONE_C', message: 'detected 2x Codling Moth', type: 'detection' },
        ];
        setEvents(prev => [...prev, ...more]);
    };

    return (
        <div className="h-screen w-full bg-[#0B0914] text-white flex font-sans overflow-hidden">

            {/* LEFT SIDEBAR */}
            <Sidebar />

            {/* MAIN CONTENT AREA */}
            <div className="flex flex-1 flex-col overflow-hidden relative">

                {/* Shared Navbar — connected to AuthContext via UserBadge */}
                <Navbar />

                {/* SCROLLABLE VIEWPORT — responsive padding */}
                <main className="flex-1 bg-[#0F0E1E] p-4 sm:p-6 lg:p-8 overflow-y-auto custom-scrollbar">

                    {/* PAGE HEADER, SEARCH & ZONE FILTER — responsive flex direction & full-width mobile inputs */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 sm:mb-8">
                        <div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Trap Performance Monitor</h1>
                                {selectedZone !== 'ALL' && (
                                    <span className="bg-[#8b5cf6]/20 border border-[#8b5cf6]/40 text-[#a78bfa] px-3 py-0.5 rounded-full text-xs font-semibold">
                                        Filtered: {activeZoneObj?.name}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs sm:text-sm text-[#8b87a3] mt-1">Real-time status and detection metrics for orchard sensor units.</p>
                        </div>

                        {/* Search + Zone Filter cluster — full width on mobile */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">

                            {/* Inline Search — flexible width */}
                            <div className="relative w-full sm:w-auto">
                                <Search className="w-[15px] h-[15px] absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a8a3bd]" />
                                <input
                                    id="trap-search-input"
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search traps or sectors..."
                                    className="w-full sm:w-[260px] bg-[#1A1828] border border-[#2A273A] rounded-full pl-9 pr-9 py-2 text-xs text-white placeholder-[#a8a3bd] focus:outline-none focus:border-[#8B5CF6] transition"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>

                            {/* Zone Dropdown */}
                            <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                className={`w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2 px-4 py-2 rounded-xl text-xs font-semibold tracking-wide border transition shadow-lg ${
                                    selectedZone !== 'ALL'
                                        ? 'bg-[#8b5cf6] text-white border-[#8b5cf6] hover:bg-[#7c3aed]'
                                        : 'bg-[#1A1828] hover:bg-[#25223A] border-[#2c2745] text-[#E4D4FF]'
                                }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Sliders className={`w-4 h-4 ${selectedZone !== 'ALL' ? 'text-white' : 'text-[#8b5cf6]'}`} />
                                    <span>{selectedZone === 'ALL' ? 'Filter by Zone' : activeZoneObj?.name}</span>
                                </div>
                                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {/* DROPDOWN MENU */}
                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-64 bg-[#1A1828] border border-[#2c2745] rounded-2xl shadow-2xl z-30 py-2 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150">
                                    <div className="px-4 py-2 border-b border-[#2c2745] flex items-center justify-between">
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8b87a3]">Select Zone</span>
                                        {selectedZone !== 'ALL' && (
                                            <button
                                                onClick={() => { setSelectedZone('ALL'); setIsDropdownOpen(false); }}
                                                className="text-[11px] text-[#8b5cf6] hover:text-[#a78bfa] font-medium"
                                            >
                                                Reset Filter
                                            </button>
                                        )}
                                    </div>
                                    <div className="py-1">
                                        {ZONES.map((zone) => {
                                            const isSelected = selectedZone === zone.id;
                                            return (
                                                <button
                                                    key={zone.id}
                                                    onClick={() => {
                                                        setSelectedZone(zone.id);
                                                        setIsDropdownOpen(false);
                                                    }}
                                                    className={`w-full px-4 py-2.5 flex items-center justify-between text-xs font-medium transition ${
                                                        isSelected
                                                            ? 'bg-[#8b5cf6]/20 text-white font-semibold'
                                                            : 'text-[#8b87a3] hover:bg-white/5 hover:text-white'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-[#8b5cf6]' : 'bg-gray-600'}`} />
                                                        <span>{zone.name}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] font-mono bg-white/5 px-2 py-0.5 rounded text-gray-400">
                                                            {zone.trapCount} traps
                                                        </span>
                                                        {isSelected && <Check className="w-4 h-4 text-[#8b5cf6]" />}
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                            </div>
                        </div>
                    </div>

                    {/* STAT CARDS — 1 col mobile, 2 col tablet, 4 col desktop */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
                        <StatCard icon={Wifi} label="ONLINE" count={activeStats.online} iconBg="bg-[#1C173B]" iconColor="text-[#A78BFA]" valueColor="text-white" />
                        <StatCard icon={WifiOff} label="OFFLINE" count={activeStats.offline} iconBg="bg-[#3D1A26]" iconColor="text-[#F87171]" valueColor="text-[#F87171]" />
                        <StatCard icon={Wrench} label="MAINTENANCE" count={activeStats.maintenance} iconBg="bg-[#3D2910]" iconColor="text-[#F59E0B]" valueColor="text-[#F59E0B]" borderClass="border-[#f59e0b]/40 shadow-[0_0_12px_rgba(245,158,11,0.05)]" />
                        <StatCard icon={Battery} label="LOW POWER" count={activeStats.lowPower} iconBg="bg-[#1B223C]" iconColor="text-[#60A5FA]" valueColor="text-white" />
                    </div>

                    {/* MID ROW PANELS — stacked on mobile/tablet, 7:5 side-by-side on desktop */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 mb-6 sm:mb-8">

                        {/* High-Priority Trap Health */}
                        <div className="lg:col-span-7 bg-[#1C1A30] border border-[#2c2745] rounded-2xl p-4 sm:p-6 flex flex-col justify-between">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-base font-bold text-white">High-Priority Trap Health</h3>
                                    <p className="text-xs text-[#8b87a3] mt-0.5">Showing {filteredTraps.length} units {selectedZone !== 'ALL' ? `in ${activeZoneObj?.name}` : ''}</p>
                                </div>
                                <button className="text-xs font-semibold text-[#8b5cf6] hover:text-[#a78bfa] transition">View All Units</button>
                            </div>

                            <div className="space-y-4">
                                {filteredTraps.length > 0 ? (
                                    filteredTraps.map((trap, idx) => (
                                        <TrapHealthRow
                                            key={trap.id || idx}
                                            trap={trap}
                                            adminAccess={adminAccess}
                                            onDelete={handleDeleteTrap}
                                            deletingId={deletingId}
                                        />
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-[#8b87a3] text-sm">
                                        No high-priority alerts for this zone/search criteria.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Pest Detection Chart */}
                        <div className="lg:col-span-5 bg-[#1C1A30] border border-[#2c2745] rounded-2xl p-6 flex flex-col">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-base font-bold text-white">Pest Detection Volume (24h)</h3>
                                    <p className="text-xs text-[#8b87a3] mt-0.5">{activeZoneObj?.name}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-[#8b5cf6]"></span>
                                    <span className="text-xs text-[#8b87a3] font-medium">Active Counts</span>
                                </div>
                            </div>

                            {/* Recharts Area Chart */}
                            <div className="flex-1 min-h-[160px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={activeChart.data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <XAxis dataKey="time" stroke="#686380" fontSize={10} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#686380" fontSize={10} tickLine={false} axisLine={false} />
                                        <Tooltip contentStyle={{ backgroundColor: '#1C1A30', borderColor: '#2c2745', borderRadius: '12px', fontSize: '12px' }} />
                                        <Area type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCount)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Chart Stats Footer */}
                            <div className="grid grid-cols-3 gap-2 mt-6 pt-4 border-t border-[#2c2745] text-center">
                                <div>
                                    <div className="text-[10px] text-[#8b87a3] font-mono tracking-wider">PEAK DETECTION</div>
                                    <div className="text-sm font-bold text-white mt-1">{activeChart.peak}</div>
                                </div>
                                <div>
                                    <div className="text-[10px] text-[#8b87a3] font-mono tracking-wider">AVG RATE/HR</div>
                                    <div className="text-sm font-bold text-white mt-1">{activeChart.avgRate}</div>
                                </div>
                                <div>
                                    <div className="text-[10px] text-[#8b87a3] font-mono tracking-wider">TOTAL 24H</div>
                                    <div className="text-sm font-bold text-white mt-1">{activeChart.total24h}</div>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* RECENT DETECTION EVENTS — responsive padding & text truncation */}
                    <div className="bg-[#1C1A30] border border-[#2c2745] rounded-2xl p-4 sm:p-6">
                        <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
                            <div>
                                <h3 className="text-base font-bold text-white">Recent Detection Events</h3>
                                <p className="text-xs text-[#8b87a3] mt-0.5">Real-time log for {activeZoneObj?.name}</p>
                            </div>
                            <span className="text-[10px] sm:text-xs text-[#8b87a3] font-mono tracking-wider">REAL-TIME ACTIVITY LOG</span>
                        </div>

                        <div className="space-y-3.5 mb-6">
                            {filteredEvents.length > 0 ? (
                                filteredEvents.map((event) => (
                                    <DetectionEventRow key={event.id} event={event} />
                                ))
                            ) : (
                                <div className="text-center py-6 text-[#8b87a3] text-sm">
                                    No detection events match the selected zone/filter.
                                </div>
                            )}
                        </div>

                        <button
                            onClick={loadMoreEvents}
                            className="w-full bg-[#1A1828] hover:bg-[#25223A] border border-[#2c2745] py-3.5 rounded-xl text-xs font-semibold text-[#E4D4FF] transition"
                        >
                            Load Older History
                        </button>
                    </div>

                </main>

                {/* BOTTOM STATUS BAR — responsive flex layout */}
                <footer className="h-auto sm:h-10 bg-[#0B0914] border-t border-[#1E1B32] flex flex-col sm:flex-row items-center justify-between px-4 sm:px-8 py-2 sm:py-0 text-[11px] text-[#a8a3bd] shrink-0 font-mono gap-2 z-20 relative">
                    <div>PestAI Precision Agriculture © 2024</div>
                    <div className="flex items-center gap-4 sm:gap-6">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                            <span className="text-white">System: Online</span>
                        </div>
                        <span>Last sync: 1 min ago</span>
                    </div>
                </footer>

            </div>
        </div>
    );
}

// Subcomponents

function StatCard({ icon: Icon, label, count, iconBg, iconColor, valueColor, borderClass }) {
    const formattedCount = count < 10 && count >= 0 ? `0${count}` : count;
    const labelLines = label.split(" ");

    return (
        <div className={`bg-[#120F20] border ${borderClass || 'border-[#1E1B32]'} rounded-xl p-5 flex items-center gap-4 transition-all duration-300 hover:bg-[#151225]`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <div className="flex flex-col justify-center">
                <span className="text-[10px] font-bold text-[#8b87a3] tracking-widest leading-tight uppercase">
                    {labelLines.map((line, i) => (
                        <span key={i} className="block">{line}</span>
                    ))}
                </span>
                <div className={`text-3xl font-semibold font-serif mt-1 ${valueColor}`}>
                    {formattedCount}
                </div>
            </div>
        </div>
    );
}

function TrapHealthRow({ trap, adminAccess, onDelete, deletingId }) {
    const isOnline = trap.status === 'online';

    // Battery bar color mapping
    const getBatteryColor = (level) => {
        if (level <= 15) return 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.3)]';
        if (level <= 45) return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.3)]';
        return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]';
    };

    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 rounded-xl bg-[#141225] border border-white/5 gap-3 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-4">
                <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 ${trap.status === 'offline'
                        ? 'bg-rose-500/10 text-rose-400'
                        : trap.battery <= 15
                            ? 'bg-amber-500/10 text-amber-400'
                            : 'bg-violet-500/10 text-violet-400'
                    }`}>
                    {trap.status === 'offline' ? (
                        <ShieldAlert className="w-4 h-4" />
                    ) : trap.battery <= 15 ? (
                        <AlertTriangle className="w-4 h-4" />
                    ) : (
                        <CheckCircle className="w-4 h-4" />
                    )}
                </div>
                <div>
                    <div className="text-xs sm:text-sm font-bold text-white font-mono flex items-center gap-2 flex-wrap">
                        <span>{trap.id}</span>
                        {trap.species && (
                            <span className="text-[10px] bg-[#8b5cf6]/10 text-[#a78bfa] border border-[#8b5cf6]/30 px-2 py-0.5 rounded-full font-sans">
                                {trap.species}
                            </span>
                        )}
                    </div>
                    <div className="text-[11px] sm:text-xs text-[#8b87a3] mt-0.5">{trap.sector}</div>
                </div>
            </div>

            <div className="flex items-center gap-4 sm:gap-8 flex-1 max-w-full sm:max-w-xs md:max-w-none justify-between sm:justify-end border-t sm:border-t-0 border-white/5 pt-2 sm:pt-0">
                {/* Battery level */}
                <div className="flex-1 max-w-[100px] sm:max-w-[120px]">
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#8b87a3] mb-1.5 uppercase">
                        <span>BATTERY</span>
                        <span>{trap.battery}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#1F1D36] rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all duration-500 ${getBatteryColor(trap.battery)}`}
                            style={{ width: `${trap.battery}%` }}
                        ></div>
                    </div>
                </div>

                {/* Signal Strength bars */}
                <div>
                    <div className="text-[10px] font-mono text-[#8b87a3] mb-1.5 uppercase">SIGNAL</div>
                    <div className="flex items-end gap-0.5 h-3">
                        {[1, 2, 3, 4].map((bar) => (
                            <span
                                key={bar}
                                className={`w-1 rounded-sm ${bar <= trap.signal
                                        ? trap.status === 'offline' ? 'bg-rose-500' : 'bg-[#8b5cf6]'
                                        : 'bg-[#1F1D36]'
                                    }`}
                                style={{ height: `${bar * 25}%` }}
                            />
                        ))}
                    </div>
                </div>

                {/* Status Badge */}
                <div className={`px-2.5 py-1 rounded-md text-[10px] font-bold font-mono tracking-wider uppercase shrink-0 border ${isOnline
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                    {trap.status}
                </div>

                {/* Admin Delete Action */}
                {adminAccess && (
                    <button
                        onClick={() => onDelete(trap)}
                        disabled={deletingId === trap.id}
                        title="Delete Trap (Admin Only)"
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 transition disabled:opacity-50 shrink-0"
                    >
                        {deletingId === trap.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Trash2 className="w-4 h-4" />
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}

function DetectionEventRow({ event }) {
    const isAlert = event.type === 'alert';

    return (
        <div className={`relative flex items-center justify-between p-3.5 pl-5 rounded-xl border border-white/5 overflow-hidden transition gap-2 ${isAlert ? 'bg-rose-950/20 border-rose-500/20' : 'bg-[#141225]'
            }`}>
            {/* Left Accent Bar */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${isAlert ? 'bg-rose-500' : 'bg-[#8b5cf6]'
                }`} />

            <div className="flex items-center gap-2 sm:gap-4 flex-wrap sm:flex-nowrap min-w-0">
                <span className="text-xs font-mono text-[#8b87a3] shrink-0">{event.time}</span>
                <span className="text-xs sm:text-sm font-bold text-white font-mono shrink-0">{event.trap}</span>
                <span className={`text-xs sm:text-sm truncate ${isAlert ? 'text-rose-300 font-semibold' : 'text-[#8b87a3]'}`}>
                    {event.message}
                </span>
            </div>

            <div className="shrink-0">
                {isAlert ? (
                    <AlertTriangle className="w-[18px] h-[18px] text-rose-400" />
                ) : (
                    <Image className="w-[18px] h-[18px] text-white/40 hover:text-white transition cursor-pointer" />
                )}
            </div>
        </div>
    );
}
