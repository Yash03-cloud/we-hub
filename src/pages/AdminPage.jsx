import React, { useState, useEffect, useCallback } from "react";
import { io } from "socket.io-client";
import { useSafety } from "../context/SafetyContext";
import {
  ShieldAlert,
  Users,
  MessageSquare,
  AlertTriangle,
  MapPin,
  Phone,
  Dumbbell,
  LogOut,
  RefreshCw,
  Search,
  ExternalLink,
  CheckCircle,
  Lock,
} from "lucide-react";

const TABS = [
  { id: "reports", label: "Emergency Reports", icon: AlertTriangle },
  { id: "locations", label: "Live Locations", icon: MapPin },
  { id: "sos", label: "SOS Contacts", icon: Phone },
  { id: "users", label: "Users", icon: Users },
  { id: "contacts", label: "Contact Messages", icon: MessageSquare },
  { id: "selfDefence", label: "Self-Defence", icon: Dumbbell },
];

export default function AdminPage() {
  const { addToast } = useSafety();
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem("wehub_admin_auth") === "true"
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState("reports");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    users: [],
    contacts: [],
    reports: [],
    locations: [],
    sos: [],
    selfDefence: [],
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/admin/api/data");
      if (res.ok) {
        const json = await res.json();
        setData({
          users: json.users || [],
          contacts: json.contacts || [],
          reports: json.reports || [],
          locations: json.locations || [],
          sos: json.sos || [],
          selfDefence: json.selfDefence || [],
        });
      }
    } catch {
      addToast("Failed to load admin data.", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (!authed) return;
    fetchData();

    const socket = io({ transports: ["websocket", "polling"] });
    socket.on("admin:report", (report) => {
      addToast(`🚨 New Emergency Report from ${report.name || "User"}!`, "error");
      setData((prev) => ({ ...prev, reports: [report, ...prev.reports] }));
    });
    socket.on("admin:sos", (sos) => {
      addToast(`🆘 SOS Alert triggered for ${sos.number}!`, "error");
      setData((prev) => ({ ...prev, sos: [sos, ...prev.sos] }));
    });
    socket.on("admin:location", (loc) => {
      setData((prev) => ({
        ...prev,
        locations: [loc, ...prev.locations].slice(0, 100),
      }));
    });
    socket.on("admin:contact", (c) => {
      setData((prev) => ({ ...prev, contacts: [c, ...prev.contacts] }));
    });
    socket.on("admin:selfDefence", (sd) => {
      setData((prev) => ({ ...prev, selfDefence: [sd, ...prev.selfDefence] }));
    });

    return () => socket.disconnect();
  }, [authed, fetchData, addToast]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (json.success) {
        sessionStorage.setItem("wehub_admin_auth", "true");
        setAuthed(true);
        addToast("Admin authenticated!", "success");
      } else {
        setLoginError(json.message || "Invalid credentials");
      }
    } catch {
      setLoginError("Server error during admin login.");
    }
  };

  const handleResolveReport = async (id) => {
    try {
      const res = await fetch(`/api/report/${id}/resolve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "resolved" }),
      });
      if (res.ok) {
        setData((prev) => ({
          ...prev,
          reports: prev.reports.map((r) =>
            r._id === id ? { ...r, status: "resolved" } : r
          ),
        }));
        addToast("Report marked as resolved.", "success");
      }
    } catch {
      addToast("Could not update report.", "error");
    }
  };

  const renderMapLink = (lat, lng) => {
    if (lat === null || lat === undefined || lng === null || lng === undefined) {
      return <span className="text-slate-400">-</span>;
    }
    return (
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold text-xs"
      >
        <ExternalLink className="w-3.5 h-3.5" />
        Map
      </a>
    );
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-slate-950 flex items-center justify-center p-4 pt-24">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 text-slate-800">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-center mb-1">Admin Portal</h1>
          <p className="text-xs text-slate-500 text-center mb-6">
            Sign in to monitor live SOS alerts, locations, and user reports.
          </p>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <input
              type="text"
              required
              placeholder="Username (default: admin)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <input
              type="password"
              required
              placeholder="Password (default: 1234)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            {loginError && (
              <p className="text-xs text-red-600 font-semibold text-center">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 text-white font-semibold text-sm hover:opacity-95 transition shadow-lg cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const q = search.toLowerCase();
  const filterItems = (arr) =>
    !q
      ? arr
      : arr.filter((item) => JSON.stringify(item).toLowerCase().includes(q));

  return (
    <div className="min-h-screen bg-slate-100 pt-20 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
              <ShieldAlert className="w-7 h-7 text-pink-600" />
              We-hub Live Admin Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Real-time monitoring of emergency reports, live GPS pings, SOS alerts, and users.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchData}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={() => {
                sessionStorage.removeItem("wehub_admin_auth");
                setAuthed(false);
              }}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          {TABS.map((t) => {
            const Icon = t.icon;
            const count = data[t.id]?.length || 0;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`p-4 rounded-2xl text-left transition border cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-lg"
                    : "bg-white text-slate-800 border-slate-200 hover:border-indigo-300"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Icon className={`w-5 h-5 ${active ? "text-pink-200" : "text-indigo-600"}`} />
                  <span className="text-xl font-extrabold">{count}</span>
                </div>
                <div className={`text-xs font-semibold ${active ? "text-indigo-100" : "text-slate-500"}`}>
                  {t.label}
                </div>
              </button>
            );
          })}
        </div>

        {/* Search & Table Card */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-slate-900">
              {TABS.find((t) => t.id === activeTab)?.label}
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search records..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            {activeTab === "reports" && (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="p-3.5">Name</th>
                    <th className="p-3.5">Location</th>
                    <th className="p-3.5">Description</th>
                    <th className="p-3.5">Contact</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Map</th>
                    <th className="p-3.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterItems(data.reports).map((r) => (
                    <tr key={r._id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-medium">{r.name || "Anonymous"}</td>
                      <td className="p-3.5 text-xs text-slate-600">{r.location || "-"}</td>
                      <td className="p-3.5 text-xs">{r.description}</td>
                      <td className="p-3.5 text-xs">{r.contact || "-"}</td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            r.status === "resolved"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {r.status || "active"}
                        </span>
                      </td>
                      <td className="p-3.5">{renderMapLink(r.latitude, r.longitude)}</td>
                      <td className="p-3.5">
                        {r.status !== "resolved" && (
                          <button
                            onClick={() => handleResolveReport(r._id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Resolve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === "locations" && (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="p-3.5">User ID</th>
                    <th className="p-3.5">Latitude</th>
                    <th className="p-3.5">Longitude</th>
                    <th className="p-3.5">Timestamp</th>
                    <th className="p-3.5">Map</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterItems(data.locations).map((l, i) => (
                    <tr key={l._id || i} className="hover:bg-slate-50">
                      <td className="p-3.5 font-medium">{l.displayName || l.userId}</td>
                      <td className="p-3.5 text-xs">{l.latitude ?? "-"}</td>
                      <td className="p-3.5 text-xs">{l.longitude ?? "-"}</td>
                      <td className="p-3.5 text-xs text-slate-500">
                        {l.timestamp ? new Date(l.timestamp).toLocaleString() : "-"}
                      </td>
                      <td className="p-3.5">{renderMapLink(l.latitude, l.longitude)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === "sos" && (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="p-3.5">Phone Number</th>
                    <th className="p-3.5">Latitude</th>
                    <th className="p-3.5">Longitude</th>
                    <th className="p-3.5">Created At</th>
                    <th className="p-3.5">Map</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterItems(data.sos).map((s, i) => (
                    <tr key={s._id || i} className="hover:bg-slate-50">
                      <td className="p-3.5 font-semibold">{s.number}</td>
                      <td className="p-3.5 text-xs">{s.latitude ?? "-"}</td>
                      <td className="p-3.5 text-xs">{s.longitude ?? "-"}</td>
                      <td className="p-3.5 text-xs text-slate-500">
                        {s.createdAt ? new Date(s.createdAt).toLocaleString() : "-"}
                      </td>
                      <td className="p-3.5">{renderMapLink(s.latitude, s.longitude)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === "users" && (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="p-3.5">Name</th>
                    <th className="p-3.5">Email</th>
                    <th className="p-3.5">Phone</th>
                    <th className="p-3.5">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterItems(data.users).map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-medium">
                        {u.firstName} {u.lastName}
                      </td>
                      <td className="p-3.5 text-xs">{u.email}</td>
                      <td className="p-3.5 text-xs">{u.phone || "-"}</td>
                      <td className="p-3.5 text-xs text-slate-500">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === "contacts" && (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="p-3.5">Name</th>
                    <th className="p-3.5">Email</th>
                    <th className="p-3.5">Subject</th>
                    <th className="p-3.5">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterItems(data.contacts).map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-medium">
                        {c.firstName} {c.lastName}
                      </td>
                      <td className="p-3.5 text-xs">{c.email}</td>
                      <td className="p-3.5 text-xs font-semibold">{c.subject}</td>
                      <td className="p-3.5 text-xs text-slate-600">{c.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === "selfDefence" && (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="p-3.5">Name</th>
                    <th className="p-3.5">Email</th>
                    <th className="p-3.5">Phone</th>
                    <th className="p-3.5">Training</th>
                    <th className="p-3.5">Message</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filterItems(data.selfDefence).map((sd) => (
                    <tr key={sd._id} className="hover:bg-slate-50">
                      <td className="p-3.5 font-medium">{sd.name}</td>
                      <td className="p-3.5 text-xs">{sd.email}</td>
                      <td className="p-3.5 text-xs">{sd.phone}</td>
                      <td className="p-3.5 text-xs font-semibold text-pink-600">
                        {sd.training}
                      </td>
                      <td className="p-3.5 text-xs text-slate-600">{sd.message || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {filterItems(data[activeTab] || []).length === 0 && (
              <div className="p-10 text-center text-sm text-slate-400">
                No records found in this section.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
