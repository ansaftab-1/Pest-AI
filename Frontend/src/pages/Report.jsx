import { useState, useMemo, useEffect, useCallback } from "react";
import {
    Search, FileText, List, ShieldCheck,
    TrendingUp, Calendar, ChevronDown, Sparkles, Filter,
    ArrowUpDown, Download, Share2, Trash2, ChevronLeft, ChevronRight,
    X, Check, ArrowUp, ArrowDown, RefreshCw, FileSpreadsheet, Loader2,
    Lock, AlertTriangle, CheckCircle, AlertCircle
} from "lucide-react";
import Sidebar from "../components/Sidebar.jsx";
import Navbar from "../components/Navbar.jsx";
import { reportApi } from "../services/apiService";
import { hasAccess } from "../utils/rbac";
import { useAuth } from "../context/AuthContext";

// ─── Mock Data ───────────────────────────────────────────────────────────────
const templates = [
    {
        id: 'weekly-summary',
        title: 'Weekly Summary',
        description: '7-day trap count trends, weather impact, and recommended interventions.',
        icon: List,
    },
    {
        id: 'compliance-audit',
        title: 'Compliance Audit',
        description: 'GlobalGAP compliant documentation of pest thresholds and spray records.',
        icon: ShieldCheck,
    },
    {
        id: 'seasonal-trend',
        title: 'Seasonal Trend',
        description: 'Year-over-year comparison of pest pressure and biocontrol effectiveness.',
        icon: TrendingUp,
    },
];

const initialReportsArchive = [
    { id: 'RPT-4429', name: 'Weekly_Summary_North_W42', type: 'Weekly Summary', generatedAt: '2024-10-24T14:20:00', status: 'completed' },
    { id: 'RPT-4428', name: 'Compliance_Audit_East_Q3', type: 'Compliance Audit', generatedAt: '2024-10-23T09:15:00', status: 'requires_review' },
    { id: 'RPT-4427', name: 'Seasonal_Trend_Full_Orchard_2024', type: 'Seasonal Trend', generatedAt: '2024-10-21T11:05:00', status: 'completed' },
    { id: 'RPT-4426', name: 'Pest_Outbreak_Alert_BlockB', type: 'Weekly Summary', generatedAt: '2024-10-19T16:45:00', status: 'requires_review' },
    { id: 'RPT-4425', name: 'GlobalGAP_Compliance_Q3_Final', type: 'Compliance Audit', generatedAt: '2024-10-18T08:30:00', status: 'completed' },
    { id: 'RPT-4424', name: 'Biocontrol_Efficiency_Oct', type: 'Seasonal Trend', generatedAt: '2024-10-15T13:10:00', status: 'completed' },
    { id: 'RPT-4423', name: 'Weekly_Summary_West_W41', type: 'Weekly Summary', generatedAt: '2024-10-14T10:00:00', status: 'completed' },
    { id: 'RPT-4422', name: 'Chemical_Application_Audit_South', type: 'Compliance Audit', generatedAt: '2024-10-10T17:25:00', status: 'requires_review' },
    { id: 'RPT-4421', name: 'Yearly_Pest_Pressure_Comparison', type: 'Seasonal Trend', generatedAt: '2024-10-05T12:00:00', status: 'completed' },
    { id: 'RPT-4420', name: 'Weekly_Summary_South_W40', type: 'Weekly Summary', generatedAt: '2024-10-01T09:40:00', status: 'completed' },
];

const ITEMS_PER_PAGE = 5;

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ReportsPage() {
    const { role } = useAuth();
    const adminAccess = hasAccess('admin', role);

    const [reports, setReports] = useState(initialReportsArchive);
    const [selectedTemplate, setSelectedTemplate] = useState('weekly-summary');
    const [currentPage, setCurrentPage] = useState(1);
    const [previewLoading, setPreviewLoading] = useState(false);
    const [previewReady, setPreviewReady] = useState(false);
    const [exportingCsv, setExportingCsv] = useState(false);
    const [exportingPdf, setExportingPdf] = useState(false);

    // Floating notifications / toasts
    const [toasts, setToasts] = useState([]);
    const addToast = useCallback((message, type = "info") => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    }, []);

    // ── Filter & Sort State ──
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [sortOrder, setSortOrder] = useState('newest');
    
    // ── UI Dropdown Toggles ──
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isSortOpen, setIsSortOpen] = useState(false);

    // Fetch reports from backend API on mount
    const fetchLiveReports = useCallback(async () => {
        try {
            const res = await reportApi.list();
            if (res.success && res.data?.length > 0) {
                const mapped = res.data.map(r => ({
                    id: r.id || 'RPT-' + Math.floor(Math.random()*9000+1000),
                    name: r.title || 'IPM_Report',
                    type: r.type || 'Weekly Summary',
                    generatedAt: r.generatedAt || new Date().toISOString(),
                    status: r.status === 'ready' ? 'completed' : (r.status || 'completed'),
                }));
                setReports(mapped);
            }
        } catch (err) {
            console.warn('Live reports fetch warning:', err);
        }
    }, []);

    useEffect(() => {
        fetchLiveReports();
    }, [fetchLiveReports]);

    // Handle CSV Export
    const handleExportCsv = async () => {
        if (!adminAccess) {
            addToast("Export restricted to Admin users.", "warning");
            return;
        }
        setExportingCsv(true);
        try {
            await reportApi.exportCsv();
            addToast("Telemetry CSV downloaded successfully.", "success");
        } catch (err) {
            addToast(err.message || "CSV export failed.", "error");
        } finally {
            setExportingCsv(false);
        }
    };

    // Handle PDF Export
    const handleExportPdf = async () => {
        if (!adminAccess) {
            addToast("Export restricted to Admin users.", "warning");
            return;
        }
        setExportingPdf(true);
        try {
            await reportApi.exportPdf();
            addToast("IPM Report HTML/PDF downloaded successfully.", "success");
        } catch (err) {
            addToast(err.message || "PDF export failed.", "error");
        } finally {
            setExportingPdf(false);
        }
    };

    const handleGenerate = async () => {
        setPreviewLoading(true);
        setPreviewReady(false);

        if (adminAccess) {
            try {
                const tmpl = templates.find(t => t.id === selectedTemplate);
                await reportApi.generate({
                    title: tmpl ? tmpl.title + ' Report' : 'IPM Report',
                    type: tmpl ? tmpl.title : 'Weekly Summary',
                    zone: 'All Zones',
                    dateRange: 'Last 30 days',
                });
                await fetchLiveReports();
            } catch (err) {
                console.warn('Generate report backend warning:', err);
            }
        }

        setTimeout(() => { 
            setPreviewLoading(false); 
            setPreviewReady(true); 
        }, 1200);
    };

    // ── Delete Handler ──
    const handleDeleteReport = (id) => {
        setReports(prev => prev.filter(r => r.id !== id));
    };

    // ── Reset Filters ──
    const resetFilters = () => {
        setStatusFilter('all');
        setTypeFilter('all');
        setSearchQuery('');
        setCurrentPage(1);
    };

    const hasActiveFilters = statusFilter !== 'all' || typeFilter !== 'all' || searchQuery.trim() !== '';

    // ── Filter & Sort Logic ──
    const filteredAndSortedReports = useMemo(() => {
        return reports
            .filter(report => {
                const query = searchQuery.toLowerCase().trim();
                const matchesSearch = query === '' ||
                    report.name.toLowerCase().includes(query) ||
                    report.id.toLowerCase().includes(query) ||
                    report.type.toLowerCase().includes(query);

                const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
                const matchesType = typeFilter === 'all' || report.type === typeFilter;

                return matchesSearch && matchesStatus && matchesType;
            })
            .sort((a, b) => {
                const dateA = new Date(a.generatedAt).getTime();
                const dateB = new Date(b.generatedAt).getTime();
                if (sortOrder === 'newest') return dateB - dateA;
                if (sortOrder === 'oldest') return dateA - dateB;
                if (sortOrder === 'name-asc') return a.name.localeCompare(b.name);
                if (sortOrder === 'name-desc') return b.name.localeCompare(a.name);
                return 0;
            });
    }, [reports, searchQuery, statusFilter, typeFilter, sortOrder]);

    // ── Pagination Calculation ──
    const totalReportsCount = filteredAndSortedReports.length;
    const totalPagesCount = Math.max(1, Math.ceil(totalReportsCount / ITEMS_PER_PAGE));
    const safeCurrentPage = Math.min(currentPage, totalPagesCount);
    
    const paginatedReports = useMemo(() => {
        const start = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
        return filteredAndSortedReports.slice(start, start + ITEMS_PER_PAGE);
    }, [filteredAndSortedReports, safeCurrentPage]);

    const sortLabels = {
        'newest': 'Date: Newest First',
        'oldest': 'Date: Oldest First',
        'name-asc': 'Name: A to Z',
        'name-desc': 'Name: Z to A',
    };

    return (
        <div className="h-screen w-full bg-[#0B0914] text-white flex font-sans overflow-hidden">

            {/* ── SIDEBAR ──────────────────────────────────────────────── */}
            <Sidebar />

            {/* ── MAIN ─────────────────────────────────────────────────── */}
            <div className="flex flex-1 flex-col overflow-hidden">

                {/* Shared Navbar — connected to AuthContext via UserBadge */}
                <Navbar />

                {/* Scrollable Content */}
                <main className="flex-1 bg-[#0D0B18] px-8 py-6 overflow-y-auto">

                    {/* ── GENERATE SECTION ────────────────────────────── */}
                    <div className="flex items-center justify-between mb-5">
                        <h2 className="text-[18px] font-bold text-white">Generate IPM Report</h2>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={handleExportCsv}
                                disabled={exportingCsv}
                                title={adminAccess ? "Export telemetry data to CSV" : "Export restricted to Admin users."}
                                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                                    adminAccess
                                        ? 'bg-[#1C1731] hover:bg-[#2A2346] border border-[#8B5CF6]/40 text-[#A78BFA] cursor-pointer'
                                        : 'bg-[#171131]/60 border border-[#2B214C] text-[#6b6880] hover:border-amber-500/40 cursor-not-allowed'
                                }`}
                            >
                                {exportingCsv ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : adminAccess ? <FileSpreadsheet className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                                Export CSV
                            </button>
                            <button
                                onClick={handleExportPdf}
                                disabled={exportingPdf}
                                title={adminAccess ? "Export IPM summary report (HTML/PDF)" : "Export restricted to Admin users."}
                                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                                    adminAccess
                                        ? 'bg-[#8B5CF6] hover:bg-[#7C3AED] text-white cursor-pointer'
                                        : 'bg-[#171131]/60 border border-[#2B214C] text-[#6b6880] hover:border-amber-500/40 cursor-not-allowed'
                                }`}
                            >
                                {exportingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : adminAccess ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                                Export Report (HTML/PDF)
                            </button>
                            <span className="text-[11px] font-semibold text-[#8b5cf6] bg-[#1C1731] border border-[#2c2745] px-3 py-1 rounded-full tracking-wide">
                                Step 1: Choose Template
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-12 gap-5 mb-8">

                        {/* Left: Templates + Config */}
                        <div className="col-span-8 flex flex-col gap-4">

                            {/* Template Cards */}
                            <div className="grid grid-cols-3 gap-4">
                                {templates.map(t => (
                                    <TemplateCard
                                        key={t.id}
                                        template={t}
                                        selected={selectedTemplate === t.id}
                                        onClick={() => setSelectedTemplate(t.id)}
                                    />
                                ))}
                            </div>

                            {/* Configuration Panel */}
                            <div className="bg-[#120F20] border border-[#1E1B32] rounded-2xl p-5">
                                <p className="text-[10px] font-bold text-[#6b6880] font-mono tracking-widest uppercase mb-4">Configuration</p>
                                <div className="grid grid-cols-2 gap-4 mb-5">
                                    {/* Date Range */}
                                    <div>
                                        <label className="block text-[11px] text-[#6b6880] mb-1.5 font-medium uppercase tracking-wider">Date Range</label>
                                        <div className="flex items-center gap-2 bg-[#0D0B18] border border-[#1E1B32] rounded-xl px-3 py-2.5 focus-within:border-[#8B5CF6] transition">
                                            <Calendar className="w-4 h-4 text-[#8b5cf6] shrink-0" />
                                            <input
                                                type="text"
                                                defaultValue="Oct 01, 2024 - Oct 07, 2024"
                                                className="flex-1 bg-transparent text-[13px] text-white placeholder-[#6b6880] focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    {/* Target Block */}
                                    <div>
                                        <label className="block text-[11px] text-[#6b6880] mb-1.5 font-medium uppercase tracking-wider">Target Block</label>
                                        <div className="flex items-center gap-2 bg-[#0D0B18] border border-[#1E1B32] rounded-xl px-3 py-2.5 cursor-pointer hover:border-[#8B5CF6] transition">
                                            <span className="flex-1 text-[13px] text-white">North Orchard (Blocks A1-A4)</span>
                                            <ChevronDown className="w-4 h-4 text-[#6b6880] shrink-0" />
                                        </div>
                                    </div>
                                </div>

                                {/* Generate Button */}
                                <button
                                    onClick={handleGenerate}
                                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#7C3AED] to-[#8B5CF6] hover:from-[#6D28D9] hover:to-[#7C3AED] text-white py-3 rounded-xl text-[13px] font-bold transition shadow-lg shadow-[#8b5cf6]/20"
                                >
                                    <Sparkles className="w-4 h-4" /> Generate Report Preview
                                </button>
                            </div>
                        </div>

                        {/* Right: Preview Panel */}
                        <div className="col-span-4">
                            <ReportPreviewPanel loading={previewLoading} ready={previewReady} />
                        </div>
                    </div>

                    {/* ── ARCHIVE SECTION HEADER ─────────────────────────────── */}
                    <div className="flex items-center justify-between mb-4 relative z-20">
                        <div className="flex items-center gap-3">
                            <h2 className="text-[17px] font-bold text-[#E2DCFA]">Generated Reports Archive</h2>
                            <span className="text-[11px] font-semibold text-[#A498D6] bg-[#221A42] border border-[#34275E] px-3 py-1 rounded-lg">
                                {totalReportsCount} Total
                            </span>
                            {hasActiveFilters && (
                                <button 
                                    onClick={resetFilters}
                                    className="flex items-center gap-1 text-[11px] font-medium text-[#F97316] hover:text-white bg-[#2A1618] border border-[#522320] px-2.5 py-0.5 rounded-lg transition"
                                >
                                    <X className="w-3 h-3" /> Reset Filters
                                </button>
                            )}
                        </div>

                        {/* Controls: Search, Filter & Sort */}
                        <div className="flex items-center gap-2.5 relative">

                            {/* Report Search */}
                            <div className="relative">
                                <Search className="w-[13px] h-[13px] absolute left-3 top-1/2 -translate-y-1/2 text-[#6b6880]" />
                                <input
                                    id="report-search-input"
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                    placeholder="Search reports..."
                                    className="w-[200px] bg-[#14112A] border border-[#1E1B32] rounded-xl pl-8 pr-7 py-1.5 text-[12px] text-white placeholder-[#6b6880] focus:outline-none focus:border-[#8B5CF6] transition"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b6880] hover:text-white transition"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>

                            {/* Filter Button */}
                            <div className="relative">
                                <button 
                                    onClick={() => {
                                        setIsFilterOpen(prev => !prev);
                                        setIsSortOpen(false);
                                    }}
                                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-[12px] font-medium transition shadow-sm border ${
                                        isFilterOpen || hasActiveFilters
                                            ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white shadow-[#8b5cf6]/30'
                                            : 'bg-[#171131] border-[#2B214C] hover:border-[#8B5CF6] text-[#B2A7DB] hover:text-white'
                                    }`}
                                >
                                    <Filter className="w-3.5 h-3.5" /> 
                                    <span>Filter</span>
                                    {hasActiveFilters && (
                                        <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                    )}
                                </button>

                                {/* Filter Dropdown Panel */}
                                {isFilterOpen && (
                                    <div className="absolute right-0 top-10 w-[300px] bg-[#171131] border border-[#34275E] rounded-2xl p-4 shadow-2xl z-50">
                                        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#261D45]">
                                            <span className="text-[12px] font-bold text-white flex items-center gap-2">
                                                <Filter className="w-3.5 h-3.5 text-[#8B5CF6]" /> Filter Reports
                                            </span>
                                            {hasActiveFilters && (
                                                <button 
                                                    onClick={resetFilters} 
                                                    className="text-[10px] text-[#A78BFA] hover:underline"
                                                >
                                                    Clear All
                                                </button>
                                            )}
                                        </div>

                                        {/* Filter Option 1: Status */}
                                        <div className="mb-4">
                                            <label className="block text-[10px] font-mono uppercase tracking-wider text-[#7D749F] mb-2">Status</label>
                                            <div className="grid grid-cols-3 gap-1.5">
                                                {[
                                                    { id: 'all', label: 'All' },
                                                    { id: 'completed', label: 'Completed' },
                                                    { id: 'requires_review', label: 'Review' }
                                                ].map(item => (
                                                    <button
                                                        key={item.id}
                                                        onClick={() => {
                                                            setStatusFilter(item.id);
                                                            setCurrentPage(1);
                                                        }}
                                                        className={`py-1.5 px-2 rounded-lg text-[11px] font-medium transition ${
                                                            statusFilter === item.id
                                                                ? 'bg-[#8B5CF6] text-white font-bold'
                                                                : 'bg-[#0E0B1F] text-[#A99FC9] hover:bg-[#221A42] hover:text-white'
                                                        }`}
                                                    >
                                                        {item.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Filter Option 2: Report Type */}
                                        <div>
                                            <label className="block text-[10px] font-mono uppercase tracking-wider text-[#7D749F] mb-2">Report Type</label>
                                            <div className="space-y-1">
                                                {[
                                                    'all',
                                                    'Weekly Summary',
                                                    'Compliance Audit',
                                                    'Seasonal Trend'
                                                ].map(typeVal => (
                                                    <button
                                                        key={typeVal}
                                                        onClick={() => {
                                                            setTypeFilter(typeVal);
                                                            setCurrentPage(1);
                                                        }}
                                                        className={`w-full text-left px-3 py-1.5 rounded-lg text-[11px] flex items-center justify-between transition ${
                                                            typeFilter === typeVal
                                                                ? 'bg-[#261B4A] text-[#8B5CF6] font-bold border border-[#8B5CF6]/40'
                                                                : 'bg-[#0E0B1F] text-[#A99FC9] hover:bg-[#1E1738] hover:text-white'
                                                        }`}
                                                    >
                                                        <span>{typeVal === 'all' ? 'All Report Types' : typeVal}</span>
                                                        {typeFilter === typeVal && <Check className="w-3.5 h-3.5 text-[#8B5CF6]" />}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Sort Button */}
                            <div className="relative">
                                <button 
                                    onClick={() => {
                                        setIsSortOpen(prev => !prev);
                                        setIsFilterOpen(false);
                                    }}
                                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-[12px] font-medium transition shadow-sm border ${
                                        isSortOpen
                                            ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white'
                                            : 'bg-[#171131] border-[#2B214C] hover:border-[#8B5CF6] text-[#B2A7DB] hover:text-white'
                                    }`}
                                >
                                    <ArrowUpDown className="w-3.5 h-3.5 text-[#8B5CF6]" />
                                    <span>{sortLabels[sortOrder]}</span>
                                    <ChevronDown className="w-3 h-3 text-[#7D749F]" />
                                </button>

                                {/* Sort Dropdown Panel */}
                                {isSortOpen && (
                                    <div className="absolute right-0 top-10 w-[210px] bg-[#171131] border border-[#34275E] rounded-2xl p-2 shadow-2xl z-50">
                                        <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-[#7D749F] border-b border-[#261D45] mb-1">
                                            Sort By
                                        </div>
                                        {[
                                            { id: 'newest', label: 'Date: Newest First', icon: ArrowDown },
                                            { id: 'oldest', label: 'Date: Oldest First', icon: ArrowUp },
                                            { id: 'name-asc', label: 'Name: A to Z', icon: Check },
                                            { id: 'name-desc', label: 'Name: Z to A', icon: Check },
                                        ].map(item => (
                                            <button
                                                key={item.id}
                                                onClick={() => {
                                                    setSortOrder(item.id);
                                                    setIsSortOpen(false);
                                                }}
                                                className={`w-full text-left px-3 py-2 rounded-xl text-[11px] flex items-center justify-between transition ${
                                                    sortOrder === item.id
                                                        ? 'bg-[#8B5CF6] text-white font-bold'
                                                        : 'text-[#A99FC9] hover:bg-[#221A42] hover:text-white'
                                                }`}
                                            >
                                                <span>{item.label}</span>
                                                {sortOrder === item.id && <Check className="w-3.5 h-3.5" />}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                        </div>
                    </div>

                    {/* Main Archive Card Container */}
                    <div className="bg-[#150F2C] border border-[#2A2149] rounded-2xl p-6 shadow-xl mb-6 min-h-[360px] flex flex-col justify-between">
                        <div>
                            {/* Table Header */}
                            <div className="grid grid-cols-12 gap-4 pb-3 mb-2 border-b border-[#231A40] text-[11px] font-medium text-[#7D749F]">
                                <span className="col-span-4 pl-1">Report Name</span>
                                <span className="col-span-2">Type</span>
                                <span className="col-span-3">
                                    Generated<br />Date
                                </span>
                                <span className="col-span-2">Status</span>
                                <span className="col-span-1 text-right pr-1">Actions</span>
                            </div>

                            {/* Table Rows */}
                            {paginatedReports.length > 0 ? (
                                <div className="divide-y divide-[#231A40]">
                                    {paginatedReports.map((report) => (
                                        <ReportRow 
                                            key={report.id} 
                                            report={report} 
                                            onDelete={() => handleDeleteReport(report.id)} 
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="py-12 text-center flex flex-col items-center justify-center">
                                    <div className="w-12 h-12 rounded-2xl bg-[#221A42] flex items-center justify-center text-[#8B5CF6] mb-3">
                                        <Filter className="w-6 h-6" />
                                    </div>
                                    <h4 className="text-[14px] font-bold text-white mb-1">No matching reports found</h4>
                                    <p className="text-[12px] text-[#7D749F] max-w-[280px] mb-4">
                                        Try adjusting your filters or search terms to find what you are looking for.
                                    </p>
                                    <button 
                                        onClick={resetFilters}
                                        className="flex items-center gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-[12px] font-bold px-4 py-2 rounded-xl transition shadow-lg shadow-[#8b5cf6]/20"
                                    >
                                        <RefreshCw className="w-3.5 h-3.5" /> Clear All Filters
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Pagination (Inside Card Container) */}
                        {totalReportsCount > 0 && (
                            <div className="flex items-center justify-between pt-6 mt-4 border-t border-[#231A40]">
                                <span className="text-[12px] text-[#7D749F] font-medium">
                                    Showing {Math.min((safeCurrentPage - 1) * ITEMS_PER_PAGE + 1, totalReportsCount)} to {Math.min(safeCurrentPage * ITEMS_PER_PAGE, totalReportsCount)} of {totalReportsCount} reports
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <PagBtn 
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
                                        disabled={safeCurrentPage === 1}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </PagBtn>
                                    {Array.from({ length: totalPagesCount }, (_, i) => i + 1).map(p => (
                                        <PagBtn 
                                            key={p} 
                                            active={safeCurrentPage === p} 
                                            onClick={() => setCurrentPage(p)}
                                        >
                                            {p}
                                        </PagBtn>
                                    ))}
                                    <PagBtn 
                                        onClick={() => setCurrentPage(p => Math.min(totalPagesCount, p + 1))} 
                                        disabled={safeCurrentPage === totalPagesCount}
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </PagBtn>
                                </div>
                            </div>
                        )}
                    </div>

                </main>

                {/* Bottom Status Bar */}
                <footer className="h-9 bg-[#0B0914] border-t border-[#1E1B32] flex items-center justify-between px-6 text-[10px] text-[#6b6880] shrink-0 font-mono">
                    <span>PestAI Precision Agriculture © 2024</span>
                    <div className="flex items-center gap-5">
                        <div className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
                            <span className="text-white">System: Online</span>
                        </div>
                        <span>Last sync: 2 mins ago</span>
                    </div>
                </footer>
            </div>

            {/* FLOATING CORNER TOAST NOTIFICATIONS */}
            <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
                {toasts.map((toast) => (
                    <div key={toast.id} className="flex items-center gap-3 bg-[#171230] border border-[#232045] shadow-2xl rounded-xl p-3.5 text-xs text-white pointer-events-auto transition-all"
                        style={{
                            borderLeftWidth: 4,
                            borderLeftColor: toast.type === 'success' ? '#10B981' : (toast.type === 'warning' ? '#F59E0B' : '#EF4444')
                        }}>
                        {toast.type === 'success' && <CheckCircle size={16} className="text-emerald-400 shrink-0" />}
                        {toast.type === 'warning' && <AlertTriangle size={16} className="text-amber-400 shrink-0" />}
                        {toast.type === 'error' && <AlertCircle size={16} className="text-rose-400 shrink-0" />}
                        {toast.type === 'info' && <CheckCircle size={16} className="text-[#7B6CF6] shrink-0" />}
                        <div className="flex-1">
                            <p className="font-medium">{toast.message}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function TemplateCard({ template, selected, onClick }) {
    const Icon = template.icon;
    return (
        <button
            onClick={onClick}
            className={`text-left p-4 rounded-2xl border transition-all duration-200 ${selected
                    ? 'bg-[#1C1731] border-[#8B5CF6] shadow-[0_0_16px_rgba(139,92,246,0.15)]'
                    : 'bg-[#120F20] border-[#1E1B32] hover:border-[#3D3560] hover:bg-[#16132A]'
                }`}
        >
            <div className="w-10 h-10 rounded-xl bg-[#8B5CF6] flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-[13px] font-bold text-white mb-1.5">{template.title}</h3>
            <p className="text-[11px] text-[#6b6880] leading-relaxed">{template.description}</p>
        </button>
    );
}

function ReportPreviewPanel({ loading, ready }) {
    return (
        <div className="h-full bg-[#120F20] border border-[#1E1B32] rounded-2xl p-5 flex flex-col">
            <h3 className="text-[13px] font-bold text-white mb-4">Report Preview</h3>
            <div className="flex-1 flex flex-col gap-3">
                {loading ? (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                            <div className="w-8 h-8 border-2 border-[#8b5cf6] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-[11px] text-[#6b6880]">Generating preview…</p>
                        </div>
                    </div>
                ) : ready ? (
                    <>
                        <div className="h-3 bg-[#2c2745] rounded-full w-3/4" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-full" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-5/6" />
                        <div className="h-16 bg-[#8B5CF6]/20 border border-[#8B5CF6]/30 rounded-xl mt-1" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-full" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-4/5" />
                        <div className="h-12 bg-[#F59E0B]/10 border border-[#F59E0B]/20 rounded-xl mt-1" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-full" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-3/4" />
                    </>
                ) : (
                    <>
                        <div className="h-3 bg-[#1E1B32] rounded-full w-3/4 animate-pulse" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-full animate-pulse" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-5/6 animate-pulse" />
                        <div className="h-16 bg-[#1E1B32] rounded-xl mt-1 animate-pulse" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-full animate-pulse" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-4/5 animate-pulse" />
                        <div className="h-12 bg-[#2c2745] rounded-xl mt-1 animate-pulse" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-full animate-pulse" />
                        <div className="h-2 bg-[#1E1B32] rounded-full w-3/4 animate-pulse" />
                    </>
                )}
            </div>
            <p className="text-[10px] text-[#6b6880] mt-4 font-mono">
                Last generated: <span className="text-[#8b87a3]">2 mins ago</span>
            </p>
        </div>
    );
}

function ReportRow({ report, onDelete }) {
    const isReview = report.status === 'requires_review';

    const dateObj = new Date(report.generatedAt);
    const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

    const typeWords = report.type.split(' ');

    return (
        <div className={`relative grid grid-cols-12 gap-4 py-4 px-1 items-center text-[13px] transition ${
            isReview ? 'bg-[#1D142B]/50' : 'hover:bg-[#1A1333]/40'
        }`}>
            {/* Left Orange Accent Bar for Requires Review row */}
            {isReview && (
                <div className="absolute -left-6 top-3 bottom-3 w-[4px] bg-[#F97316] rounded-r-md shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
            )}

            {/* Report Name */}
            <div className="col-span-4 flex items-center gap-3">
                <div className={`w-8 h-9 rounded-lg flex flex-col items-center justify-center shrink-0 border relative ${
                    isReview 
                        ? 'bg-[#29171C] border-[#5E2B25] text-[#F97316]' 
                        : 'bg-[#20183F] border-[#34275E] text-[#A78BFA]'
                }`}>
                    <FileText className="w-4 h-4" />
                    <span className="text-[6.5px] font-black tracking-tight leading-none uppercase mt-0.5">PDF</span>
                </div>
                <div>
                    <div className="text-[13px] font-medium text-[#E2DCFA] truncate max-w-[210px]">
                        {report.name}
                    </div>
                    <div className="text-[11px] text-[#6E668C] font-mono mt-0.5">
                        ID: {report.id}
                    </div>
                </div>
            </div>

            {/* Type */}
            <div className="col-span-2 text-[12px] text-[#A99FC9] leading-snug">
                {typeWords.length > 1 ? (
                    <>
                        <div>{typeWords[0]}</div>
                        <div>{typeWords.slice(1).join(' ')}</div>
                    </>
                ) : (
                    report.type
                )}
            </div>

            {/* Generated Date */}
            <div className="col-span-3 text-[12px] text-[#A99FC9] font-mono leading-snug">
                <div>{dateStr} •</div>
                <div>{timeStr}</div>
            </div>

            {/* Status */}
            <div className="col-span-2">
                {isReview ? (
                    <div className="flex items-center gap-2 text-[12px] text-[#E2DCFA] font-medium">
                        <span className="w-2 h-2 rounded-full bg-[#F97316] shadow-[0_0_8px_rgba(249,115,22,0.8)] shrink-0" />
                        <span>Requires Review</span>
                    </div>
                ) : (
                    <div className="flex items-center gap-2 text-[12px] text-[#E2DCFA] font-medium">
                        <span className="w-2 h-2 rounded-full bg-[#B784FF] shadow-[0_0_8px_rgba(183,132,255,0.8)] shrink-0" />
                        <span>Completed</span>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="col-span-1 flex items-center justify-end gap-3 text-[#7D749F] pr-1">
                <button className="hover:text-white transition" title="Download">
                    <Download className="w-4 h-4" />
                </button>
                <button className="hover:text-white transition" title="Share">
                    <Share2 className="w-4 h-4" />
                </button>
                <button onClick={onDelete} className="hover:text-rose-400 transition" title="Delete">
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}

function PagBtn({ children, active, disabled, onClick }) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`w-7 h-7 flex items-center justify-center rounded-md text-[12px] font-semibold transition ${
                active
                    ? 'bg-[#C4B5FD] text-[#1A1137] shadow-md shadow-[#C4B5FD]/20 font-bold'
                    : disabled
                        ? 'text-[#4D456E] cursor-not-allowed'
                        : 'text-[#A99FC9] hover:bg-[#221A42] hover:text-white'
            }`}
        >
            {children}
        </button>
    );
}
