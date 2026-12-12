import React, { useState } from "react";
import { useSafety } from "../context/SafetyContext";
import { X, Eye, EyeOff, Lock, Mail, User } from "lucide-react";

function getPasswordStrength(password) {
  let score = 0;
  if (password.length >= 8) score += 25;
  if (/[a-z]/.test(password)) score += 25;
  if (/[A-Z]/.test(password)) score += 25;
  if (/[0-9]/.test(password)) score += 15;
  if (/[^a-zA-Z0-9]/.test(password)) score += 10;

  if (!password) return { pct: 0, color: "bg-slate-200", text: "Enter a password", textColor: "text-slate-400" };
  if (score < 40) return { pct: score, color: "bg-red-500", text: "Weak password", textColor: "text-red-600" };
  if (score < 70) return { pct: score, color: "bg-amber-500", text: "Fair password", textColor: "text-amber-600" };
  if (score < 90) return { pct: score, color: "bg-blue-500", text: "Good password", textColor: "text-blue-600" };
  return { pct: score, color: "bg-emerald-500", text: "Strong password", textColor: "text-emerald-600" };
}

export default function AuthModals() {
  const { authModal, setAuthModal, setUser, addToast } = useSafety();

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Signup fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  if (!authModal) return null;

  const strength = getPasswordStrength(signupPassword);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.user);
        addToast(`Welcome back, ${data.user.firstName}!`, "success");
        setAuthModal(null);
        setLoginEmail("");
        setLoginPassword("");
      } else {
        addToast(data.message || "Invalid credentials", "error");
      }
    } catch {
      addToast("Server error during login.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (signupPassword !== confirmPassword) {
      addToast("Passwords do not match!", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email: signupEmail,
          password: signupPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        addToast("Account created! Please log in.", "success");
        setFirstName("");
        setLastName("");
        setSignupEmail("");
        setSignupPassword("");
        setConfirmPassword("");
        setAuthModal("login");
      } else {
        addToast(data.message || "Signup failed", "error");
      }
    } catch {
      addToast("Server error during signup.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => setAuthModal(null)}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setAuthModal(null)}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {authModal === "login" ? (
          <>
            <h2 className="text-2xl font-bold text-indigo-950 mb-1">Welcome Back</h2>
            <p className="text-sm text-slate-500 mb-6">
              Sign in to access your safety profile and live alerts.
            </p>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-500 focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-500 focus:outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 text-white font-semibold text-sm hover:opacity-95 transition shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Signing in..." : "Login"}
              </button>
            </form>
            <p className="text-xs text-center text-slate-500 mt-5">
              Don&apos;t have an account?{" "}
              <button
                onClick={() => setAuthModal("signup")}
                className="text-pink-600 font-semibold hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold text-indigo-950 mb-1">Create Account</h2>
            <p className="text-sm text-slate-500 mb-5">
              Join We-hub for 24/7 SOS protection and live location sharing.
            </p>
            <form onSubmit={handleSignup} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    First Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Ananya"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-500 focus:outline-none text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Sharma"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-500 focus:outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="ananya@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-500 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full px-3 pr-10 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-500 focus:outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${strength.color}`}
                    style={{ width: `${strength.pct}%` }}
                  />
                </div>
                <p className={`text-[11px] mt-1 ${strength.textColor}`}>{strength.text}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-pink-500 focus:outline-none text-sm"
                />
                {confirmPassword && (
                  <p
                    className={`text-[11px] mt-1 ${
                      confirmPassword === signupPassword ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {confirmPassword === signupPassword
                      ? "✓ Passwords match"
                      : "✗ Passwords do not match"}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold text-sm hover:opacity-95 transition shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>
            <p className="text-xs text-center text-slate-500 mt-4">
              Already have an account?{" "}
              <button
                onClick={() => setAuthModal("login")}
                className="text-indigo-600 font-semibold hover:underline cursor-pointer"
              >
                Login
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
