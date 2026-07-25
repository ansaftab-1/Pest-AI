import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { ShieldCheck, Users, Cpu, Activity, LogOut, Key, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function AdminDashboard() {
  //Hiiii helo are you ok bnro



  useEffect(() => {
    fetchAdminProtectedData();
  }, []);

  const fetchAdminProtectedData = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("http://localhost:5000/api/auth/admin-panel-data", {
        headers: {
          "x-user-role": role || "Admin",
          "x-user-email": user?.email || "admin-peastai@gmail.com",
        },
      });

      const data = await response.json();
      if (data.success) {
        setAdminData(data.stats);
      } else {
        useEffect(() => {
          fetchAdminProtectedData();
        }, []);

        const fetchAdminProtectedData = async () => {
          setLoading(true);
          setError("");
          try {
            const response = await fetch("http://localhost:5000/api/auth/admin-panel-data", {
              headers: {
                "x-user-role": role || "Admin",
                "x-user-email": user?.email || "admin-peastai@gmail.com",
              },
            });

            const data = await response.json();
            if (data.success) {
              setAdminData(data.stats);
            } else {









              // done
              const { user, role, logout } = useAuth();
              const [adminData, setAdminData] = useState(null);
              const [loading, setLoading] = useState(false);
              const [error, setError] = useState("");

              useEffect(() => {
                fetchAdminProtectedData();
              }, []);

              const fetchAdminProtectedData = async () => {
                setLoading(true);
                setError("");
                try {
                  const response = await fetch("http://localhost:5000/api/auth/admin-panel-data", {
                    headers: {
                      "x-user-role": role || "Admin",
                      "x-user-email": user?.email || "admin-peastai@gmail.com",
                    },
                  });

                  const data = await response.json();
                  if (data.success) {
                    setAdminData(data.stats);
                  } else {
                    setError(data.message || "Failed to load protected admin data.");
                  }
                } catch (err) {
                  setError("Express backend server offline or unreachable.");
                } finally {
                  setLoading(false);
                }
              };

              return (
                <div className="flex min-h-screen bg-[#070213] text-white">
                  <Sidebar />

                  <div className="flex flex-1 flex-col min-h-screen">
                    <Topbar />

                    <main className="flex-1 p-6 space-y-6 overflow-y-auto">
                      {/* Header Banner */}
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-purple-950/80 via-[#13082a] to-[#0d041e] border border-purple-800/40 shadow-xl">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                              Role: ADMIN
                            </span>
                            <span className="text-xs text-gray-400">Authenticated Session</span>
                          </div>
                          <h1 className="text-2xl font-bold mt-2 text-white tracking-tight">Admin Command Center</h1>
                          <p className="text-xs text-gray-400 mt-1">
                            Logged in as <span className="text-purple-300 font-mono font-semibold">{user?.email || "admin-peastai@gmail.com"}</span> with full system configuration & role permissions.
                          </p>
                        </div>

                        <button
                          onClick={logout}
                          className="flex items-center gap-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 px-4 py-2.5 rounded-xl text-xs font-semibold transition self-start md:self-auto"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out Admin
                        </button>
                      </div>

                      {/* Protected Stats Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="p-5 rounded-2xl bg-[#0f0721] border border-purple-950/60 flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
                            <Users className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-xs text-gray-400 font-mono uppercase">Total Users</div>
                            <div className="text-2xl font-bold mt-0.5">{adminData?.totalUsers || 1420}</div>
                          </div>
                        </div>

                        <div className="p-5 rounded-2xl bg-[#0f0721] border border-purple-950/60 flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                            <Activity className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-xs text-gray-400 font-mono uppercase">Active Traps</div>
                            <div className="text-2xl font-bold mt-0.5">{adminData?.activeTraps || 312}</div>
                          </div>
                        </div>

                        <div className="p-5 rounded-2xl bg-[#0f0721] border border-purple-950/60 flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                            <Cpu className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-xs text-gray-400 font-mono uppercase">System Health</div>
                            <div className="text-2xl font-bold mt-0.5">{adminData?.systemHealth || "99.8%"}</div>
                          </div>
                        </div>

                        <div className="p-5 rounded-2xl bg-[#0f0721] border border-purple-950/60 flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center">
                            <Key className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-xs text-gray-400 font-mono uppercase">Access Level</div>
                            <div className="text-2xl font-bold mt-0.5 text-purple-400">FULL ADMIN</div>
                          </div>
                        </div>
                      </div>

                      {/* User Management & Role Matrix */}
                      <div className="p-6 rounded-2xl bg-[#0d051c] border border-purple-950/60 space-y-4">
                        <div className="flex items-center justify-between border-b border-purple-950/40 pb-4">
                          <div>
                            <h3 className="text-base font-bold text-white">System Access Control & Roles</h3>
                            <p className="text-xs text-gray-400 mt-0.5">Firebase Auth user roles and access rights.</p>
                          </div>
                          <button
                            onClick={fetchAdminProtectedData}
                            className="text-xs bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 px-3 py-1.5 rounded-lg transition"
                          >
                            Refresh Status
                          </button>
                        </div>

                        {error && (
                          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
                            <span>{error}</span>
                          </div>
                        )}

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs text-gray-300 font-mono">
                            <thead className="bg-[#14082c] text-purple-300 uppercase text-[10px] tracking-wider">
                              <tr>
                                <th className="p-3 rounded-l-lg">User Account</th>
                                <th className="p-3">Role</th>
                                <th className="p-3">Authentication Method</th>
                                <th className="p-3">Permissions</th>
                                <th className="p-3 rounded-r-lg text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-purple-950/40">
                              <tr className="hover:bg-purple-950/20">
                                <td className="p-3 font-semibold text-white">admin-peastai@gmail.com</td>
                                <td className="p-3">
                                  <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-500/40 text-purple-300 font-bold">
                                    ADMIN
                                  </span>
                                </td>
                                <td className="p-3">Hardcoded / Protected Firebase Auth</td>
                                <td className="p-3 text-emerald-400">Read / Write / Delete / Sensor Controls</td>
                                <td className="p-3 text-right">
                                  <span className="inline-flex items-center gap-1 text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Active
                                  </span>
                                </td>
                              </tr>
                              <tr className="hover:bg-purple-950/20">
                                <td className="p-3 font-semibold text-white">standard-viewer@pestai.com</td>
                                <td className="p-3">
                                  <span className="px-2 py-0.5 rounded bg-blue-500/20 border border-blue-500/40 text-blue-300 font-bold">
                                    VIEWER
                                  </span>
                                </td>
                                <td className="p-3">Firebase Email / Password SDK</td>
                                <td className="p-3 text-gray-400">Read-Only Dashboard Analytics</td>
                                <td className="p-3 text-right">
                                  <span className="inline-flex items-center gap-1 text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Active
                                  </span>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </main>
                  </div>
                </div>
              );
            }
