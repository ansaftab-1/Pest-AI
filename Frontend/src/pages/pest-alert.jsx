import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle, Info, ChevronRight, Search,
  Bell, Settings, Zap, Eye, Activity, Wifi, Plus, FlaskConical,
  ChevronDown, CheckCircle, AlertCircle, X, Check, Loader2
} from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { useLiveAlerts } from "../hooks/useLiveAlerts";
import { alertApi } from "../services/apiService";
import { hasAccess } from "../utils/rbac";
import { useAuth } from "../context/AuthContext";

// Design System Severity Token Registry
const SEVERITY_CONFIG = {
  CRITICAL: {
    label: "CRITICAL",
    bg: "#D9484F",
    color: "#FFFFFF",
    dot: "#D9484F",
    text: "#D9484F",
    badgeBg: "rgba(217,72,79,0.15)",
    badgeBorder: "rgba(217,72,79,0.3)",
  },
  WARNING: {
    label: "WARNING",
    bg: "#544BDA",
    color: "#FFFFFF",
    dot: "#544BDA",
    text: "#7B6CF6",
    badgeBg: "rgba(84,75,218,0.15)",
    badgeBorder: "rgba(84,75,218,0.3)",
  },
  INFO: {
    label: "INFO",
    bg: "#59536D",
    color: "#FFFFFF",
    dot: "#59536D",
    text: "#B5B0C9",
    badgeBg: "rgba(89,83,109,0.15)",
    badgeBorder: "rgba(89,83,109,0.3)",
  },
  RESOLVED: {
    label: "RESOLVED",
    bg: "#8B87A0",
    color: "#FFFFFF",
    dot: "#8B87A0",
    text: "#8B87A0",
    badgeBg: "rgba(139,135,160,0.15)",
    badgeBorder: "rgba(139,135,160,0.3)",
  },
};


const INITIAL_HISTORY = [
  {
    id: "hist-1",
    icon: AlertTriangle,
    severityKey: "WARNING",
    title: "Aphid Swarm Risk",
    block: "Block 4A (Galas)",
    trapId: "TRAP-B-02",
    time: "4 hours ago",
    action: "Deploy Bio-predator Drone",
    accent: false,
  },
  {
    id: "hist-2",
    icon: Info,
    severityKey: "INFO",
    title: "Maintenance Required",
    block: "Block 12C (Fuji)",
    trapId: "TRAP-GAMMA-11",
    time: "6 hours ago",
    action: "Replace Lure Packet",
    accent: false,
  },
  {
    id: "hist-3",
    icon: FlaskConical,
    severityKey: "WARNING",
    title: "Mildew Spore Detection",
    block: "Block 2B (Gala)",
    trapId: "HUMID-04",
    time: "Yesterday",
    action: "Trigger Irrigation Purge",
    accent: true,
  },
];

const TREND_BARS = [
  { h: 35, type: "primary" },
  { h: 52, type: "coral" },
  { h: 44, type: "primary" },
  { h: 68, type: "coral" },
  { h: 58, type: "primary" },
  { h: 80, type: "coral" },
  { h: 92, type: "coral" },
];

function NavItem({ label, icon: Icon, path }) {
  const location = useLocation();
  const active = location.pathname === path;
  return (
    <Link
      to={path}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all relative group"
      style={
        active
          ? {
            background: "rgba(123,108,246,0.85)",
            color: "#FFFFFF",
          }
          : { color: "#B5B0C9" }
      }
    >
      {!active && (
        <span
          className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ background: "rgba(255,255,255,0.05)" }}
        />
      )}
      <Icon
        size={18}
        strokeWidth={2}
        style={{ color: active ? "#FFFFFF" : "#726D8A" }}
      />
      <span>{label}</span>
    </Link>
  );
}

function ThermalMap({ activeState }) {
  const canvasRef = useRef(null);
  const angleRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height, cx = W / 2, cy = H / 2;
    let animId;

    function draw() {
      const isExecuting = activeState === "Executing";
      const isResolved = activeState === "Resolved";
      const step = isExecuting ? 4.5 : 1.2;
      angleRef.current = (angleRef.current + step) % 360;
      const angle = angleRef.current;

      ctx.clearRect(0, 0, W, H);

      // Radar Grid
      ctx.strokeStyle = "rgba(123,108,246,0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 20) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y <= H; y += 20) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Rotating Sweep Gradient
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((angle * Math.PI) / 180);
      const sweepGrad = ctx.createLinearGradient(0, 0, 80, 0);

      if (isResolved) {
        sweepGrad.addColorStop(0, "rgba(139,135,160,0.4)");
      } else if (isExecuting) {
        sweepGrad.addColorStop(0, "rgba(255,193,184,0.5)");
      } else {
        sweepGrad.addColorStop(0, "rgba(217,72,79,0.55)");
      }
      sweepGrad.addColorStop(1, "rgba(0,0,0,0)");

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 82, -0.35, 0.35);
      ctx.fillStyle = sweepGrad;
      ctx.fill();
      ctx.restore();

      // Concentric Radar Rings
      [20, 38, 56, 74].forEach((r, i) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);

        let colorRgb = "217,72,79";
        if (isResolved) colorRgb = "139,135,160";
        else if (isExecuting) colorRgb = "255,193,184";

        ctx.strokeStyle = `rgba(${colorRgb},` + (0.55 - i * 0.1) + ")";
        ctx.lineWidth = i === 0 ? 2.5 : 1.5;
        ctx.stroke();
      });

      // Axis lines
      ctx.strokeStyle = "rgba(217,72,79,0.18)";
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
      ctx.setLineDash([]);

      // Center blip
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = isResolved ? "#8B87A0" : (isExecuting ? "#FFC1B8" : "#D9484F");
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.strokeStyle = isResolved ? "rgba(139,135,160,0.5)" : "rgba(217,72,79,0.5)";
      ctx.lineWidth = 2;
      ctx.stroke();

      animId = requestAnimationFrame(draw);
    }
    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [activeState]);

  return <canvas ref={canvasRef} width={160} height={160} />;
}

export default function PestAlertsPage() {
  const { role } = useAuth();
  const adminAccess = hasAccess('admin', role);

  const [resolvingId, setResolvingId] = useState(null);
  const [activeSeverity, setActiveSeverity] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState("Last 24 Hours");
  const [dateRangeOpen, setDateRangeOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Live Firestore alerts
  const { alerts: liveAlerts, loading: alertsLoading } = useLiveAlerts();

  // Floating notifications/toasts
  const [toasts, setToasts] = useState([]);
  const addToast = (message, type = "info") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Admin action: Mark alert resolved via API
  const handleResolveAlert = async (alertId, e) => {
    e.stopPropagation();
    setResolvingId(alertId);
    try {
      await alertApi.resolve(alertId);
      addToast("Alert marked as resolved.", "success");
    } catch (err) {
      addToast("Failed to resolve alert: " + err.message, "error");
    } finally {
      setResolvingId(null);
    }
  };

  // Active Outbreak Card State
  const [activeAlert, setActiveAlert] = useState({
    id: "active-1",
    title: "Codling Moth Infestation",
    description: "Larval density has exceeded the 5% threshold in North Sector. Immediate localized treatment required to prevent fruit damage in Block 7B.",
    reportedAt: "Reported 14m ago",
    affectedBlock: "Block 7B",
    variety: "Honeycrisp Variety",
    triggerTrap: "ALPHA-09",
    triggerSource: "Pheromone Sensor",
    severity: "Critical",
    severityLevel: "Level 4/5",
    thermalIntensity: 78,
    status: "Active", // Active | Executing | Resolved
  });

  // Fleet Status Counters
  const [fleetStatus, setFleetStatus] = useState({
    critical: 2,
    warning: 5,
    resolved: 12,
  });

  // History list state
  const [historyList, setHistoryList] = useState(INITIAL_HISTORY);

  // New Deployment Modal state
  const [deployModalOpen, setDeployModalOpen] = useState(false);
  const [newBlock, setNewBlock] = useState("Block 5A");
  const [newVariety, setNewVariety] = useState("Honeycrisp");
  const [newPest, setNewPest] = useState("Spider Mite Outbreak");
  const [newSeverity, setNewSeverity] = useState("WARNING");
  const [newTrap, setNewTrap] = useState("TRAP-A-15");
  const [newAction, setNewAction] = useState("Release Phytoseiidae Mites");

  // Notifications Popover state
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, text: "CRITICAL: Codling Moth exceeds threshold in Block 7B", time: "14m ago", type: "CRITICAL", read: false },
    { id: 2, text: "WARNING: Mildew Spores detected in Block 2B", time: "Yesterday", type: "WARNING", read: false },
    { id: 3, text: "INFO: Battery low on TRAP-GAMMA-11", time: "6 hours ago", type: "INFO", read: false },
  ]);

  // Handle recommendation execution simulation
  const handleExecute = () => {
    if (activeAlert.status !== "Active") return;

    setActiveAlert((prev) => ({ ...prev, status: "Executing" }));
    addToast("⚡ Drone fleet dispatched to Block 7B. Treatment in progress.", "info");

    setTimeout(() => {
      setActiveAlert((prev) => ({
        ...prev,
        status: "Resolved",
        description: "Mitigation complete. Pheromone treatment applied. Larval density dropped back under 1.2% threshold.",
        thermalIntensity: 22,
      }));

      setFleetStatus((prev) => ({
        ...prev,
        critical: Math.max(prev.critical - 1, 0),
        resolved: prev.resolved + 1,
      }));

      addToast("✓ Outbreak in Block 7B contained and resolved.", "success");
    }, 2500);
  };

  // Handle new deployment submission
  const handleDeploySubmit = (e) => {
    e.preventDefault();

    const newItem = {
      id: `hist-${Date.now()}`,
      icon: newSeverity === "CRITICAL" ? AlertTriangle : (newSeverity === "WARNING" ? AlertTriangle : Info),
      severityKey: newSeverity,
      title: newPest,
      block: `${newBlock} (${newVariety})`,
      trapId: newTrap,
      time: "Just now",
      action: newAction,
      accent: newSeverity === "WARNING",
    };

    setHistoryList((prev) => [newItem, ...prev]);

    setFleetStatus((prev) => {
      if (newSeverity === "CRITICAL") return { ...prev, critical: prev.critical + 1 };
      if (newSeverity === "WARNING") return { ...prev, warning: prev.warning + 1 };
      return prev;
    });

    addToast(`🚀 New deployment initialized for ${newBlock}.`, "success");
    setDeployModalOpen(false);
  };

  // Toggle filtering logic for severity pills
  const toggleSeverityFilter = (severityKey) => {
    if (activeSeverity === severityKey) {
      setActiveSeverity(null);
      addToast("Severity filters cleared.", "info");
    } else {
      setActiveSeverity(severityKey);
      addToast(`Filtering alerts by ${severityKey}.`, "info");
    }
  };

  // Combined list filter
  const displayHistory = (liveAlerts && liveAlerts.length > 0)
    ? liveAlerts.map((a) => ({
      id: a.id,
      icon: a.severity === "CRITICAL" ? AlertTriangle : (a.severity === "WARNING" ? AlertTriangle : Info),
      severityKey: a.resolved ? "RESOLVED" : (a.severity || "INFO"),
      title: a.text || "Alert",
      block: a.zone || "General Zone",
      trapId: a.trapId || "N/A",
      time: a.timestamp ? new Date(a.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "recently",
      action: a.resolved ? "Resolved" : "Requires Review",
      accent: a.severity === "CRITICAL",
      resolved: !!a.resolved,
    }))
    : historyList;

  const filteredHistory = displayHistory.filter((item) => {
    if (activeSeverity && item.severityKey !== activeSeverity) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchBlock = item.block.toLowerCase().includes(q);
      const matchTrap = item.trapId.toLowerCase().includes(q);
      const matchAction = (item.action || "").toLowerCase().includes(q);
      return matchTitle || matchBlock || matchTrap || matchAction;
    }
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden font-sans select-none" style={{ backgroundColor: "#0E0A23", color: "#B5B0C9" }}>

      {/* Dynamic Keyframe Animations */}
      <style>{`
        @keyframes slideIn {
          from { transform: translateY(12px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes modalIn {
          from { transform: scale(0.96); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes toastIn {
          from { transform: translateY(20px) scale(0.9); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
        .animate-slide-in { animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-modal-in { animation: modalIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-toast-in { animation: toastIn 0.25s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
      `}</style>

      {/* Shared Navbar — connected to AuthContext via UserBadge */}
      <Navbar />

      {/* Body: Sidebar + Main */}
      <div className="flex flex-1 overflow-hidden">

        {/* Shared Sidebar */}
        <Sidebar />

        {/* RIGHT DISPLAY WORKSPACE */}
        <div className="flex flex-1 flex-col overflow-hidden" style={{ backgroundColor: "#150F2E" }}>

          {/* PAGE SUB-HEADER TOOLBAR */}
          <div className="flex items-center gap-4 shrink-0 px-6 py-3 border-b"
            style={{ backgroundColor: "#0E0A23", borderColor: "#232045" }}>

            {/* Search Bar */}
            <div className="relative flex-1 max-w-md">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "#726D8A" }} />
              <input type="text" id="pest-alert-search" placeholder="Search alerts or blocks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full pl-9 pr-8 py-2 text-xs focus:outline-none focus:border-[#7B6CF6]"
                style={{ backgroundColor: "#171230", border: "1px solid #232045", color: "#FFFFFF" }} />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#726D8A] hover:text-white">
                  <X size={12} />
                </button>
              )}
            </div>

            <div className="ml-auto flex items-center gap-3">
              {/* Notification Bell Dropdown */}
              <div className="relative">
                <button onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/5"
                  style={{ border: "1px solid #232045" }} aria-label="Notifications">
                  <Bell size={16} style={{ color: "#726D8A" }} />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full"
                      style={{ backgroundColor: "#D9484F", border: "2px solid #0E0A23" }} />
                  )}
                </button>

                {notificationsOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setNotificationsOpen(false)} />
                    <div className="absolute right-0 mt-2 w-72 rounded-xl border border-[#232045] bg-[#171230] p-3 shadow-2xl z-30 animate-modal-in text-xs">
                      <div className="flex items-center justify-between border-b border-[#232045] pb-2 mb-2">
                        <span className="font-bold text-white">Alert stream</span>
                        {unreadCount > 0 && (
                          <button onClick={() => {
                            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                            addToast("Notifications marked as read", "info");
                          }} className="text-[10px] text-[#7B6CF6] hover:text-[#8F82FF] font-semibold">
                            Mark all read
                          </button>
                        )}
                      </div>
                      {notifications.length === 0 ? (
                        <p className="text-[#726D8A] text-center py-4">No notifications</p>
                      ) : (
                        <div className="space-y-1.5 max-h-60 overflow-y-auto scrollbar-thin">
                          {notifications.map((n) => {
                            const cfg = SEVERITY_CONFIG[n.type] || SEVERITY_CONFIG.INFO;
                            return (
                              <div key={n.id} onClick={() => {
                                setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, read: true } : item));
                              }} className={`p-2 rounded-lg border border-transparent transition-colors cursor-pointer ${n.read ? 'hover:bg-white/5 opacity-60' : 'bg-[#150F2E] border-[#232045]'}`}>
                                <div className="flex items-start gap-2">
                                  <span className="h-1.5 w-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: cfg.dot }} />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-white text-[11px] leading-tight font-medium">{n.text}</p>
                                    <span className="text-[9px] text-[#726D8A] mt-1 block">{n.time}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* + New Deployment */}
              <button
                id="new-deployment-btn"
                onClick={() => setDeployModalOpen(true)}
                className="flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 shrink-0"
                style={{ background: "linear-gradient(135deg, #AA95FE, #6C63FF)" }}
              >
                <Plus size={14} strokeWidth={2.5} /> New Deployment
              </button>
            </div>{/* closes ml-auto */}
          </div>{/* closes sub-toolbar */}

          {/* MAIN VIEW SCROLL AREA */}
          <main className="flex-1 overflow-y-auto px-6 py-6 space-y-6 scrollbar-thin">

            {/* Page Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-white leading-tight">Pest Alerts Management</h1>
                <p className="mt-1 text-sm text-[#B5B0C9]">
                  Real-time surveillance and automated recommendation engine for orchard pest outbreaks.
                </p>
              </div>

              {/* Grouped Filter Cluster */}
              <div className="flex flex-wrap items-center gap-3 rounded-xl px-4 py-2 bg-[#171230] border border-[#232045]">
                <span className="text-[11px] font-semibold tracking-wider text-[#726D8A] uppercase">Severity</span>

                <div className="flex items-center gap-1.5">
                  {["CRITICAL", "WARNING", "INFO"].map((key) => {
                    const cfg = SEVERITY_CONFIG[key];
                    const isSelected = activeSeverity === key;
                    return (
                      <button key={key} id={"severity-" + key.toLowerCase() + "-btn"}
                        onClick={() => toggleSeverityFilter(key)}
                        className="rounded-full px-3 py-1 text-[11px] font-bold uppercase transition-all"
                        style={{
                          backgroundColor: isSelected ? cfg.bg : "transparent",
                          color: isSelected ? "#FFFFFF" : cfg.bg,
                          border: "1px solid " + (isSelected ? cfg.bg : cfg.bg + "55"),
                        }}>
                        {key}
                      </button>
                    );
                  })}
                </div>

                <div className="w-px h-4 bg-[#232045]" />

                <span className="text-[11px] font-semibold tracking-wider text-[#726D8A] uppercase">Date Range</span>

                {/* Date Dropdown */}
                <div className="relative">
                  <button id="date-range-btn" onClick={() => setDateRangeOpen(!dateRangeOpen)}
                    className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-colors hover:bg-white/5"
                    style={{ color: "#B5B0C9", border: "1px solid #232045" }}>
                    {dateRange} <ChevronDown size={11} className={`transition-transform duration-200 ${dateRangeOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {dateRangeOpen && (
                    <>
                      <div className="fixed inset-0 z-20" onClick={() => setDateRangeOpen(false)} />
                      <div className="absolute right-0 mt-1.5 w-36 rounded-xl border border-[#232045] bg-[#171230] p-1 shadow-2xl z-30 animate-modal-in text-xs">
                        {["Last 24 Hours", "Last 7 Days", "Last 30 Days"].map((option) => (
                          <button key={option}
                            onClick={() => {
                              setDateRange(option);
                              setDateRangeOpen(false);
                              addToast(`Date range set to ${option}.`, "info");
                            }}
                            className={`w-full text-left rounded-lg px-2.5 py-1.5 transition-colors ${dateRange === option ? 'bg-[#7B6CF6] text-white font-semibold' : 'text-[#B5B0C9] hover:bg-white/5'}`}>
                            {option}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Main Primary Row: 65% Card + 35% Fleet Status */}
            <div className="flex gap-5 flex-wrap lg:flex-nowrap">

              {/* Active Alert Card */}
              <div className="flex-1 min-w-0 rounded-2xl p-6 relative overflow-hidden transition-all duration-500"
                style={{
                  backgroundColor: "#171230",
                  border: activeAlert.status === "Resolved" ? "1px solid #8B87A0" : "2px solid #E14B4B",
                  boxShadow: activeAlert.status === "Resolved" ? "none" : "0 0 24px rgba(217,72,79,0.25)",
                }}>

                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Left Card Content */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: activeAlert.status === "Resolved" ? "rgba(139,135,160,0.2)" : "rgba(217,72,79,0.15)",
                            color: activeAlert.status === "Resolved" ? "#8B87A0" : "#D9484F",
                            border: "1px solid " + (activeAlert.status === "Resolved" ? "#8B87A0" : "#D9484F"),
                          }}>
                          <AlertTriangle size={12} />
                          {activeAlert.status === "Active" && "ACTIVE OUTBREAK DETECTED"}
                          {activeAlert.status === "Executing" && "DISPATCHING MITIGATION FLEET"}
                          {activeAlert.status === "Resolved" && "MITIGATION OPERATIONAL"}
                        </span>
                        <span className="text-[12px] text-[#726D8A]">{activeAlert.reportedAt}</span>
                      </div>

                      <h2 className="text-xl font-bold text-white mb-2">{activeAlert.title}</h2>

                      <p className="text-sm leading-relaxed mb-5 text-[#B5B0C9]">
                        Larval density has exceeded the{" "}
                        <span className="font-bold text-[#F0847E]">5% threshold</span>
                        {" "}in North Sector. Immediate localized treatment required to prevent fruit damage in{" "}
                        <span className="font-bold text-[#F0847E]">{activeAlert.affectedBlock}</span>.
                      </p>

                      {/* Metadata Grid */}
                      <div className="grid grid-cols-2 gap-3 rounded-xl p-4 mb-4 border border-[#232045]" style={{ backgroundColor: "#150F2E" }}>
                        {[{ label: "AFFECTED BLOCK", value: activeAlert.affectedBlock, sub: activeAlert.variety },
                        { label: "TRIGGER TRAP", value: activeAlert.triggerTrap, sub: activeAlert.triggerSource }].map(({ label, value, sub }) => (
                          <div key={label}>
                            <p className="text-[11px] font-semibold tracking-wider text-[#726D8A] uppercase mb-1">{label}</p>
                            <p className="text-sm font-bold text-white">{value}</p>
                            <p className="text-[12px] text-[#726D8A]">{sub}</p>
                          </div>
                        ))}
                      </div>

                      {/* Severity Progress */}
                      <div className="flex items-center gap-2 mb-5">
                        <span className="text-[11px] font-semibold tracking-wider text-[#726D8A] uppercase">SEVERITY</span>
                        <span className="text-sm font-bold text-[#D9484F]">
                          {activeAlert.status === "Resolved" ? "Mitigated" : activeAlert.severity}
                        </span>
                        <span className="text-xs text-[#726D8A]">{activeAlert.severityLevel}</span>
                        <div className="flex items-center gap-1 ml-2">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="h-1.5 w-5 rounded-full"
                              style={{ backgroundColor: i <= 4 ? (activeAlert.status === "Resolved" ? "#8B87A0" : "#D9484F") : "#232045" }} />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3 flex-wrap mt-2">
                      {activeAlert.status === "Executing" ? (
                        <button disabled className="rounded-lg px-5 py-2.5 text-sm font-bold text-[#2A1512] cursor-not-allowed opacity-80"
                          style={{ background: "linear-gradient(135deg, #FFC1B8, #DA8883)" }}>
                          Dispatching Fleet...
                        </button>
                      ) : activeAlert.status === "Resolved" ? (
                        <button disabled className="rounded-lg px-5 py-2.5 text-sm font-bold text-white cursor-not-allowed"
                          style={{ backgroundColor: "#59536D" }}>
                          Mitigation Completed
                        </button>
                      ) : (
                        <button id="execute-recommendation-btn" onClick={handleExecute}
                          className="rounded-lg px-5 py-2.5 text-sm font-bold text-[#2A1512] transition-opacity hover:opacity-90 active:scale-95 shadow-md flex items-center gap-2"
                          style={{ background: "linear-gradient(135deg, #FFC1B8, #DA8883)" }}>
                          <Zap size={16} />⚡ Execute Recommendation
                        </button>
                      )}

                      <button id="view-detail-btn" onClick={() => addToast(`Viewing telemetry detail for ${activeAlert.affectedBlock}.`, "info")}
                        className="rounded-lg px-5 py-2.5 text-sm font-semibold text-white border border-[#232045] bg-[#171230] hover:bg-white/5 transition-colors">
                        View Detail
                      </button>
                    </div>
                  </div>

                  {/* Right Side: Thermal Map Panel */}
                  <div className="flex flex-col items-center rounded-xl p-4 w-full lg:w-[200px] shrink-0 border border-[#232045]" style={{ backgroundColor: "#150F2E" }}>
                    <div className="flex w-full items-center justify-between mb-3">
                      <span className="flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-[#D9484F] bg-[rgba(217,72,79,0.15)] border border-[#D9484F]">
                        <span className="inline-block h-1.5 w-1.5 rounded-full animate-pulse bg-[#D9484F]" />● LIVE
                      </span>
                    </div>

                    <div className="rounded-lg overflow-hidden bg-[#0E0A23] border border-[#232045]">
                      <ThermalMap activeState={activeAlert.status} />
                    </div>

                    <div className="w-full mt-4">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-semibold tracking-wider text-[#726D8A] uppercase">THERMAL INTENSITY</span>
                        <span className="text-sm font-bold text-white">{activeAlert.thermalIntensity}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full overflow-hidden bg-[#232045]">
                        <div className="h-full rounded-full transition-all duration-1000"
                          style={{
                            width: `${activeAlert.thermalIntensity}%`,
                            background: "linear-gradient(90deg, #7B6CF6, #D9484F)",
                          }} />
                      </div>
                      <p className="text-[11px] mt-2 text-center text-[#726D8A]">GIS Layer: Thermal/Infrared</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Fleet Status Panel (~35% width) */}
              <div className="w-full lg:w-[260px] shrink-0 rounded-2xl p-5 flex flex-col justify-between border border-[#232045]" style={{ backgroundColor: "#171230" }}>
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-[#726D8A] uppercase mb-4">FLEET STATUS</p>

                  <div className="space-y-3">
                    {[
                      { label: "Critical Alerts", count: fleetStatus.critical.toString().padStart(2, "0"), cfg: SEVERITY_CONFIG.CRITICAL },
                      { label: "Warnings", count: fleetStatus.warning.toString().padStart(2, "0"), cfg: SEVERITY_CONFIG.WARNING },
                      { label: "Resolved (24h)", count: fleetStatus.resolved.toString().padStart(2, "0"), cfg: SEVERITY_CONFIG.RESOLVED },
                    ].map(({ label, count, cfg }) => (
                      <div key={label} className="flex items-center justify-between rounded-xl px-4 py-3 border"
                        style={{ backgroundColor: cfg.badgeBg, borderColor: cfg.badgeBorder }}>
                        <div className="flex items-center gap-2.5">
                          <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: cfg.dot }} />
                          <span className="text-sm text-[#B5B0C9] font-medium">{label}</span>
                        </div>
                        <span className="text-lg font-bold" style={{ color: cfg.text }}>{count}</span>
                      </div>
                    ))}
                  </div>

                  <div className="h-px w-full bg-[#232045] my-4" />

                  {/* Threat Trend Bar Chart */}
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-[#726D8A] uppercase mb-3">THREAT TREND (7d)</p>
                    <div className="flex items-end gap-1.5 h-16">
                      {TREND_BARS.map(({ h, type }, i) => (
                        <div key={i} className="flex-1 rounded-t-sm transition-opacity hover:opacity-100"
                          style={{
                            height: h + "%",
                            backgroundColor: type === "coral" ? "#DA8883" : "#7B6CF6",
                            opacity: 0.85,
                          }} />
                      ))}
                    </div>
                    <div className="flex justify-between mt-2">
                      {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                        <span key={i} className="flex-1 text-center text-[11px] text-[#726D8A]">{d}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-xl px-4 py-2.5 flex items-center gap-2 border border-[#232045]" style={{ backgroundColor: "#150F2E" }}>
                  <Wifi size={14} className="text-[#7B6CF6]" />
                  <span className="text-xs text-[#B5B0C9]">Fleet Bandwidth: 4.2 MB/s</span>
                </div>
              </div>
            </div>

            {/* Historical & Recent Activity List */}
            <section className="animate-slide-in">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] font-semibold tracking-wider text-[#726D8A] uppercase">
                  HISTORICAL &amp; RECENT ACTIVITY
                </p>
                {(activeSeverity || searchQuery) && (
                  <button onClick={() => { setActiveSeverity(null); setSearchQuery(""); }}
                    className="text-[11px] text-[#7B6CF6] hover:underline">
                    Clear Filters
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {filteredHistory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-8 rounded-2xl border border-[#232045]" style={{ backgroundColor: "#171230" }}>
                    <AlertCircle className="text-[#726D8A] mb-2" size={24} />
                    <p className="text-[#B5B0C9] text-sm">No activity records found</p>
                  </div>
                ) : (
                  filteredHistory.map((item) => {
                    const Icon = item.icon;
                    const cfg = SEVERITY_CONFIG[item.severityKey] || SEVERITY_CONFIG.INFO;
                    return (
                      <div key={item.id} id={"activity-" + item.id}
                        onClick={() => addToast(`Incident record: ${item.title}`, "info")}
                        className="flex items-center gap-4 rounded-2xl px-5 py-4 cursor-pointer group transition-all border hover:border-[#7B6CF6]/40"
                        style={{
                          backgroundColor: "#171230",
                          borderColor: item.accent ? "#7B6CF6" : "#232045",
                        }}>
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                          style={{ backgroundColor: cfg.badgeBg, border: "1px solid " + cfg.badgeBorder }}>
                          <Icon size={18} style={{ color: cfg.text }} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2.5 mb-1 flex-wrap">
                            <span className="text-sm font-bold text-white">{item.title}</span>
                            <span className="rounded-full px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                              style={{ backgroundColor: cfg.bg }}>
                              {cfg.label}
                            </span>
                          </div>
                          <p className="text-xs text-[#726D8A]">
                            {item.block} • Trap ID: {item.trapId} • {item.time}
                          </p>
                        </div>

                        <div className="hidden sm:flex items-center gap-3 shrink-0">
                          {adminAccess && !item.resolved && (
                            <button
                              onClick={(e) => handleResolveAlert(item.id, e)}
                              disabled={resolvingId === item.id}
                              className="rounded-lg px-3 py-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 transition flex items-center gap-1.5 disabled:opacity-50"
                            >
                              {resolvingId === item.id ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Check size={13} />
                              )}
                              Resolve
                            </button>
                          )}
                          <span className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#B5B0C9] border border-[#232045]"
                            style={{ backgroundColor: "#150F2E" }}>
                            {item.action || (item.resolved ? "Resolved" : "Active Monitor")}
                          </span>
                          <ChevronRight size={18} className="transition-transform group-hover:translate-x-0.5 text-[#726D8A]" />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </main>

          {/* FOOTER STATUS BAR */}
          {/* <footer className="flex items-center gap-6 px-6 shrink-0 overflow-x-auto"
          style={{ height: 36, backgroundColor: "#0E0A23", borderTop: "1px solid #232045" }}>
          {[
            { dot: "#7B6CF6", label: "System: Online" },
            { label: "Last Sync: " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
            { label: "Fleet Bandwidth: 4.2 MB/s" },
            { label: "Active Traps: 312 / 320" },
          ].map(({ dot, label }, i, arr) => (
            <div key={i} className="flex items-center gap-1.5 shrink-0">
              {dot && <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: dot }} />}
              <span className="text-[11px] whitespace-nowrap text-[#726D8A]">{label}</span>
              {i < arr.length - 1 && <span className="ml-6 h-3 w-px shrink-0 bg-[#232045]" />}
            </div>

            
          ))}
        </footer> */}
          <footer className="h-9 bg-[#0B0914] border-t border-[#1E1B32] flex items-center justify-between px-6 text-[10px] text-[#6b6880] shrink-0 font-mono">
            <span>PestAI Precision Agriculture © 2024</span>
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-1.5"></div>
            </div>
          </footer>
        </div>
      </div>

      {/* NEW DEPLOYMENT MODAL */}
      {deployModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setDeployModalOpen(false)} />
          <form onSubmit={handleDeploySubmit} className="relative w-full max-w-md rounded-2xl p-6 border border-[#232045] shadow-2xl overflow-hidden animate-modal-in"
            style={{ backgroundColor: "#171230" }}>

            <div className="flex items-center justify-between mb-4 border-b border-[#232045] pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Plus className="text-[#7B6CF6]" size={18} /> Schedule New Deployment
              </h3>
              <button type="button" onClick={() => setDeployModalOpen(false)} className="text-[#726D8A] hover:text-white">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#726D8A] uppercase tracking-wider mb-1.5">Affected Block</label>
                  <input type="text" value={newBlock} onChange={(e) => setNewBlock(e.target.value)} required
                    className="w-full bg-[#150F2E] border border-[#232045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#7B6CF6]" />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#726D8A] uppercase tracking-wider mb-1.5">Fruit Variety</label>
                  <input type="text" value={newVariety} onChange={(e) => setNewVariety(e.target.value)} required
                    className="w-full bg-[#150F2E] border border-[#232045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#7B6CF6]" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#726D8A] uppercase tracking-wider mb-1.5">Threat Title</label>
                <input type="text" value={newPest} onChange={(e) => setNewPest(e.target.value)} required
                  className="w-full bg-[#150F2E] border border-[#232045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#7B6CF6]" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#726D8A] uppercase tracking-wider mb-1.5">Severity</label>
                  <select value={newSeverity} onChange={(e) => setNewSeverity(e.target.value)}
                    className="w-full bg-[#150F2E] border border-[#232045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#7B6CF6]">
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="WARNING">WARNING</option>
                    <option value="INFO">INFO</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#726D8A] uppercase tracking-wider mb-1.5">Trap ID</label>
                  <input type="text" value={newTrap} onChange={(e) => setNewTrap(e.target.value)} required
                    className="w-full bg-[#150F2E] border border-[#232045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#7B6CF6]" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#726D8A] uppercase tracking-wider mb-1.5">Recommended Action</label>
                <input type="text" value={newAction} onChange={(e) => setNewAction(e.target.value)} required
                  className="w-full bg-[#150F2E] border border-[#232045] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#7B6CF6]" />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 border-t border-[#232045] pt-4">
              <button type="button" onClick={() => setDeployModalOpen(false)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-[#B5B0C9] border border-[#232045] hover:bg-white/5">
                Cancel
              </button>
              <button type="submit"
                className="rounded-lg px-4 py-2 text-xs font-bold text-white shadow-md"
                style={{ background: "linear-gradient(135deg, #AA95FE, #6C63FF)" }}>
                Initialize Deployment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FLOATING CORNER TOAST NOTIFICATIONS */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div key={toast.id} className="flex items-center gap-3 bg-[#171230] border border-[#232045] shadow-2xl rounded-xl p-3.5 text-xs text-white pointer-events-auto animate-toast-in"
            style={{ borderLeftWidth: 4, borderLeftColor: toast.type === 'success' ? '#7B6CF6' : '#7B6CF6' }}>
            <CheckCircle size={16} className="text-[#7B6CF6] shrink-0" />
            <div className="flex-1">
              <p className="font-medium">{toast.message}</p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
