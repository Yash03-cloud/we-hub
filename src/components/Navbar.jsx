import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSafety } from "../context/SafetyContext";
import {
  Shield,
  Menu,
  X,
  LogOut,
  Camera,
  Radio,
  ShieldAlert,
} from "lucide-react";

export default function Navbar() {
  const {
    user,
    profileImage,
    updateProfileImage,
    logout,
    setAuthModal,
    isTracking,
    liveCount,
  } = useSafety();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const fileInputRef = useRef(null);
  const location = useLocation();
  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateProfileImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    setDropdownOpen(false);
  };

  const navBg =
    scrolled || !isHome
      ? "bg-indigo-950/95 backdrop-blur-md shadow-lg border-b border-white/10"
      : "bg-transparent";

  return (
    <header className={`fixed w-full top-0 z-50 transition-all duration-300 ${navBg}`}>
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group hover:scale-[1.02] transition-transform"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-2xl font-extrabold text-white tracking-tight">
              We-hub
            </span>
            <span className="hidden sm:inline-flex ml-2 items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <Radio className="w-3 h-3 animate-pulse" />
              {liveCount} Live
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden md:flex items-center gap-7 text-sm font-medium text-white/90">
          {isHome ? (
            <>
              <li>
                <a href="#home" className="hover:text-pink-300 transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-pink-300 transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-pink-300 transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#resources" className="hover:text-pink-300 transition-colors">
                  Resources
                </a>
              </li>
              <li>
                <a href="#contact-form" className="hover:text-pink-300 transition-colors">
                  Contact
                </a>
              </li>
            </>
          ) : (
            <li>
              <Link to="/" className="hover:text-pink-300 transition-colors">
                Home
              </Link>
            </li>
          )}
          <li>
            <Link
              to="/self-defence"
              className="hover:text-pink-300 transition-colors"
            >
              Self-Defence
            </Link>
          </li>
          <li>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 text-pink-300 hover:text-pink-200 transition-colors"
            >
              <ShieldAlert className="w-4 h-4" />
              Admin
            </Link>
          </li>
        </ul>

        {/* Right Side: Tracking status + Auth/Profile */}
        <div className="hidden md:flex items-center gap-3">
          {isTracking && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-200 border border-red-400/40 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-red-400" />
              GPS Live
            </span>
          )}

          {!user ? (
            <>
              <button
                onClick={() => setAuthModal("login")}
                className="px-4 py-2 text-xs font-semibold text-white rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 transition-all cursor-pointer"
              >
                Login
              </button>
              <button
                onClick={() => setAuthModal("signup")}
                className="px-4 py-2 text-xs font-semibold text-white rounded-lg bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 shadow-md transition-all cursor-pointer"
              >
                Signup
              </button>
            </>
          ) : (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2.5 bg-white/10 hover:bg-white/20 border border-white/20 px-3 py-1.5 rounded-full text-white transition cursor-pointer"
              >
                <img
                  src={
                    profileImage ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                      user.firstName || "U"
                    )}`
                  }
                  alt="Profile"
                  className="w-7 h-7 rounded-full object-cover bg-white"
                />
                <span className="text-sm font-semibold">{user.firstName || "User"}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 text-slate-700 z-50">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-indigo-600" />
                    Change Photo
                  </button>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      logout();
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden text-white p-2 rounded-lg hover:bg-white/10"
          aria-label="Toggle mobile menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-indigo-950/98 border-t border-white/10 px-4 py-5 space-y-3 text-white">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block py-2 hover:text-pink-300"
          >
            Home
          </Link>
          <Link
            to="/self-defence"
            onClick={() => setMobileOpen(false)}
            className="block py-2 hover:text-pink-300"
          >
            Self-Defence
          </Link>
          <Link
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-pink-300 hover:text-pink-200"
          >
            Admin Dashboard
          </Link>
          <div className="pt-3 border-t border-white/10 flex gap-3">
            {!user ? (
              <>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    setAuthModal("login");
                  }}
                  className="flex-1 py-2 rounded-lg border border-white/30 text-sm font-semibold"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    setAuthModal("signup");
                  }}
                  className="flex-1 py-2 rounded-lg bg-pink-500 text-sm font-semibold"
                >
                  Signup
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="w-full py-2 rounded-lg bg-red-500/20 text-red-200 text-sm font-semibold"
              >
                Logout ({user.firstName})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
