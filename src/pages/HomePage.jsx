import React, { useState } from "react";
import { useSafety } from "../context/SafetyContext";
import SafeZonesMap from "../components/SafeZonesMap";
import {
  MapPin,
  Phone,
  Users,
  Shield,
  Volume2,
  VolumeX,
  PhoneIncoming,
  Download,
  Send,
  CheckCircle2,
  AlertOctagon,
  Navigation,
} from "lucide-react";

export default function HomePage() {
  const {
    triggerSOS,
    isTracking,
    startLocationTracking,
    stopLocationTracking,
    setSosModalOpen,
    setResourcesModalOpen,
    setReportModalOpen,
    setFakeCallOpen,
    sirenActive,
    toggleSiren,
    sosContacts,
    currentCoords,
    user,
    addToast,
  } = useSafety();

  // Contact Form State
  const [contact, setContact] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    subject: "General Support",
    message: "",
    newsletter: false,
  });
  const [sendingContact, setSendingContact] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  const handleAlertAllContacts = async () => {
    if (sosContacts.length === 0) {
      addToast("No SOS contacts saved yet! Add one in Call Help.", "error");
      setSosModalOpen(true);
      return;
    }

    addToast(`Sending SOS alerts to ${sosContacts.length} contact(s)...`, "info");
    const senderName =
      user?.firstName || (user?.email && user.email.split("@")[0]) || "USER";

    let coords = currentCoords;
    if (!coords && navigator.geolocation) {
      coords = await new Promise((resolve) =>
        navigator.geolocation.getCurrentPosition(
          (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
          () => resolve(null),
          { timeout: 4000 }
        )
      );
    }

    try {
      await Promise.all(
        sosContacts.map((num) =>
          fetch("/send-sos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              number: num,
              latitude: coords?.latitude ?? null,
              longitude: coords?.longitude ?? null,
              name: senderName,
            }),
          })
        )
      );
      addToast("🚨 SOS Alerts sent to all saved contacts!", "success");
    } catch {
      addToast("Failed to send some alerts.", "error");
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSendingContact(true);
    try {
      const res = await fetch("/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message || "Message sent successfully!", "success");
        setContactSent(true);
        setContact({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          subject: "General Support",
          message: "",
          newsletter: false,
        });
        setTimeout(() => setContactSent(false), 3500);
      } else {
        addToast(data.message || "Failed to send message.", "error");
      }
    } catch {
      addToast("Server error sending contact form.", "error");
    } finally {
      setSendingContact(false);
    }
  };

  const handleDownloadPdf = () => {
    const link = document.createElement("a");
    link.href = "/We-hub_Emergency_Guide.pdf";
    link.download = "We-hub_Emergency_Guide.pdf";
    link.click();
    addToast("Emergency Guide PDF download started!", "success");
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section
        id="home"
        className="relative min-h-screen flex items-center pt-24 pb-16 text-white bg-gradient-to-br from-indigo-950 via-purple-900 to-pink-800 overflow-hidden"
      >
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute top-20 left-10 w-64 h-64 bg-pink-400 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-indigo-400 rounded-full blur-3xl animate-pulse" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Hero Left */}
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-pink-200 mb-6">
                🛡️ 24/7 Real-Time Women Safety Platform
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
                Safer Steps,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-rose-200">
                  Stronger Communities
                </span>
              </h1>
              <p className="text-base sm:text-lg text-indigo-100/90 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Empowering women with one-tap SOS alerts, live GPS tracking,
                active AI safety assistance, and instant emergency response tools.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-bold px-8 py-4 rounded-xl shadow-xl shadow-pink-500/30 transition-all transform hover:scale-[1.03] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <AlertOctagon className="w-5 h-5" />
                  Report Emergency
                </button>
                <a
                  href="#features"
                  className="bg-white/15 hover:bg-white/25 text-white font-semibold px-8 py-4 rounded-xl backdrop-blur-md border border-white/25 transition-all text-center"
                >
                  Explore Features
                </a>
              </div>
            </div>

            {/* Hero Right: Phone Quick Actions Card */}
            <div className="flex justify-center lg:justify-end">
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-3 border border-white/20 shadow-2xl max-w-sm w-full animate-float-slow">
                <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl p-6 text-white">
                  <div className="text-center mb-5">
                    <h2 className="text-lg font-bold">Quick Safety Actions</h2>
                    <p className="text-xs text-indigo-200">
                      Tap for instant protection &amp; alerts
                    </p>
                  </div>

                  {/* Main SOS Button */}
                  <button
                    onClick={triggerSOS}
                    className="w-full bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold py-5 rounded-2xl mb-4 shadow-lg animate-sos-pulse transition-transform active:scale-95 cursor-pointer"
                  >
                    <div className="text-3xl mb-1">🆘</div>
                    <div className="text-lg tracking-wider">TAP FOR SOS</div>
                  </button>

                  {/* Quick Actions Grid */}
                  <div className="grid grid-cols-2 gap-3 text-xs font-semibold">
                    <button
                      onClick={isTracking ? stopLocationTracking : startLocationTracking}
                      className={`p-3.5 rounded-xl flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        isTracking
                          ? "bg-emerald-600 hover:bg-emerald-700"
                          : "bg-indigo-700/80 hover:bg-indigo-600"
                      }`}
                    >
                      <Navigation className="w-5 h-5" />
                      <span>{isTracking ? "Stop GPS Live" : "Share Location"}</span>
                    </button>

                    <button
                      onClick={() => setSosModalOpen(true)}
                      className="bg-indigo-700/80 hover:bg-indigo-600 p-3.5 rounded-xl flex flex-col items-center gap-1.5 transition cursor-pointer"
                    >
                      <Phone className="w-5 h-5" />
                      <span>Call Help ({sosContacts.length})</span>
                    </button>

                    <button
                      onClick={handleAlertAllContacts}
                      className="bg-indigo-700/80 hover:bg-indigo-600 p-3.5 rounded-xl flex flex-col items-center gap-1.5 transition cursor-pointer"
                    >
                      <Users className="w-5 h-5" />
                      <span>Alert Contacts</span>
                    </button>

                    <button
                      onClick={() => setResourcesModalOpen(true)}
                      className="bg-indigo-700/80 hover:bg-indigo-600 p-3.5 rounded-xl flex flex-col items-center gap-1.5 transition cursor-pointer"
                    >
                      <Shield className="w-5 h-5" />
                      <span>Safety Resources</span>
                    </button>

                    <button
                      onClick={toggleSiren}
                      className={`p-3.5 rounded-xl flex flex-col items-center gap-1.5 transition cursor-pointer ${
                        sirenActive
                          ? "bg-amber-500 text-slate-950 animate-pulse"
                          : "bg-white/10 hover:bg-white/20"
                      }`}
                    >
                      {sirenActive ? (
                        <VolumeX className="w-5 h-5" />
                      ) : (
                        <Volume2 className="w-5 h-5" />
                      )}
                      <span>{sirenActive ? "Stop Siren" : "Loud Siren"}</span>
                    </button>

                    <button
                      onClick={() => setFakeCallOpen(true)}
                      className="bg-white/10 hover:bg-white/20 p-3.5 rounded-xl flex flex-col items-center gap-1.5 transition cursor-pointer"
                    >
                      <PhoneIncoming className="w-5 h-5" />
                      <span>Fake Call</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section
        id="features"
        className="py-20 bg-gradient-to-br from-pink-50 via-amber-50/40 to-indigo-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
              Powerful Features for Your Safety
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Cutting-edge safety tools designed to keep you connected, protected,
              and supported — wherever you go.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all hover:-translate-y-1.5 border border-pink-100">
              <div className="w-12 h-12 rounded-xl bg-pink-100 text-pink-600 flex items-center justify-center text-2xl mb-4">
                📍
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                Live Location Sharing
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Stream real-time GPS coordinates to trusted contacts and our live
                response dashboard during emergencies.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all hover:-translate-y-1.5 border border-indigo-100">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center text-2xl mb-4">
                🚨
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                One-Tap SOS &amp; Siren
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Send immediate SMS alerts with Google Maps links, activate a loud
                deterrent siren, or trigger a realistic fake call.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all hover:-translate-y-1.5 border border-emerald-100">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mb-4">
                🤖
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                24/7 Active Safety AI
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Instant AI guidance for emergency helplines, IPC Section 354 legal
                rights, self-defense moves, and quick safety actions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            How It Works
          </h2>
          <p className="text-slate-600 mb-12">
            Get started in three simple steps and stay protected everywhere
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                icon: "📱",
                title: "Register Your Profile",
                desc: "Create your secure We-hub account in under 2 minutes.",
                color: "border-pink-400 bg-pink-500",
              },
              {
                step: "2",
                icon: "⚙️",
                title: "Add Trusted Contacts",
                desc: "Save emergency phone numbers in Call Help for instant SMS alerts.",
                color: "border-indigo-400 bg-indigo-500",
              },
              {
                step: "3",
                icon: "🚨",
                title: "Tap SOS & Stay Safe",
                desc: "One tap shares your live GPS coordinates and alerts your network.",
                color: "border-purple-400 bg-purple-500",
              },
            ].map((item) => (
              <div
                key={item.step}
                className={`p-8 rounded-2xl bg-slate-50 border-t-4 ${item.color.split(" ")[0]} shadow-sm hover:shadow-lg transition`}
              >
                <div
                  className={`w-12 h-12 mx-auto rounded-full ${item.color.split(" ")[1]} text-white font-bold text-lg flex items-center justify-center mb-4`}
                >
                  {item.step}
                </div>
                <div className="text-3xl mb-2">{item.icon}</div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* EMERGENCY RESOURCES & MAP */}
      <section
        id="resources"
        className="py-20 bg-gradient-to-br from-rose-50 via-pink-50 to-indigo-50"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
              Emergency Resources
            </h2>
            <p className="text-slate-600">
              Quick access to verified helplines, nearby safe zones, and offline guides
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Helplines Card */}
            <div className="bg-white rounded-2xl p-7 shadow-lg border border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 mb-5 flex items-center gap-2">
                <span>📞</span> Emergency Contacts
              </h3>
              <ul className="space-y-3.5">
                {[
                  {
                    name: "Emergency Services",
                    sub: "Police, Fire, Ambulance",
                    num: "112",
                    bg: "bg-red-50 text-red-600",
                  },
                  {
                    name: "Women's Helpline",
                    sub: "24/7 Support & Counseling",
                    num: "1091",
                    bg: "bg-pink-50 text-pink-600",
                  },
                  {
                    name: "Domestic Violence Helpline",
                    sub: "National Support Line",
                    num: "181",
                    bg: "bg-blue-50 text-blue-600",
                  },
                  {
                    name: "Child Helpline",
                    sub: "For reporting child abuse or trafficking",
                    num: "1098",
                    bg: "bg-purple-50 text-purple-600",
                  },
                ].map((h) => (
                  <li
                    key={h.num}
                    className={`flex items-center justify-between p-4 rounded-xl ${h.bg.split(" ")[0]}`}
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{h.name}</div>
                      <div className="text-xs text-slate-600">{h.sub}</div>
                    </div>
                    <a
                      href={`tel:${h.num}`}
                      className={`text-xl font-extrabold ${h.bg.split(" ")[1]} hover:underline`}
                    >
                      {h.num}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Map + PDF */}
            <div className="space-y-6">
              <SafeZonesMap />

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <span>📄</span> Downloadable Resources
                </h3>
                <button
                  onClick={handleDownloadPdf}
                  className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-semibold py-3.5 px-6 rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                  Download Emergency Guide PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT FORM */}
      <section
        id="contact-form"
        className="py-20 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl shadow-xl p-8 sm:p-10 border border-teal-100">
            <h2 className="text-3xl font-extrabold text-slate-900 text-center mb-2">
              Contact Support
            </h2>
            <p className="text-center text-slate-600 text-sm mb-8">
              Have questions, feedback, or need support? Reach out to our team 24/7.
            </p>

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="First Name"
                  value={contact.firstName}
                  onChange={(e) =>
                    setContact({ ...contact, firstName: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={contact.lastName}
                  onChange={(e) =>
                    setContact({ ...contact, lastName: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={contact.email}
                  onChange={(e) =>
                    setContact({ ...contact, email: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={contact.phone}
                  onChange={(e) =>
                    setContact({ ...contact, phone: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <select
                value={contact.subject}
                onChange={(e) =>
                  setContact({ ...contact, subject: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none bg-white"
              >
                <option>General Support</option>
                <option>Safety Feature Feedback</option>
                <option>Community Partnership</option>
                <option>Technical Issue</option>
              </select>

              <textarea
                required
                rows={4}
                placeholder="Write your message..."
                value={contact.message}
                onChange={(e) =>
                  setContact({ ...contact, message: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500 focus:outline-none"
              />

              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={contact.newsletter}
                  onChange={(e) =>
                    setContact({ ...contact, newsletter: e.target.checked })
                  }
                  className="rounded text-teal-600"
                />
                Subscribe to monthly women safety tips &amp; updates
              </label>

              <button
                type="submit"
                disabled={sendingContact}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-600 to-indigo-600 hover:opacity-95 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                {contactSent ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Message Sent ✓
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {sendingContact ? "Sending..." : "Send Message"}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-pink-400 mb-3">
              Trusted by Women Everywhere
            </h2>
            <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base">
              Real stories from women who feel safer and more confident using We-hub.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                quote:
                  "This app gives me peace of mind when I travel alone at night. Knowing help is just one tap away makes all the difference.",
                name: "Ananya Sharma",
                role: "College Student",
                img: "https://i.pravatar.cc/80?img=47",
              },
              {
                quote:
                  "The SOS and live location features helped my family feel connected and reassured. A must-have for every woman.",
                name: "Ritika Verma",
                role: "Working Professional",
                img: "https://i.pravatar.cc/80?img=32",
              },
              {
                quote:
                  "I feel more confident walking alone now. The emergency reporting feature and AI assistant are super helpful.",
                name: "Neha Kapoor",
                role: "Entrepreneur",
                img: "https://i.pravatar.cc/80?img=15",
              },
            ].map((t) => (
              <div
                key={t.name}
                className="p-7 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md hover:border-pink-400/40 transition"
              >
                <p className="text-slate-200 italic text-sm mb-6 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3.5">
                  <img
                    src={t.img}
                    alt={t.name}
                    className="w-12 h-12 rounded-full border-2 border-pink-400 object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-white text-sm">{t.name}</h4>
                    <p className="text-xs text-slate-400">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-indigo-950 text-indigo-200 py-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm">
          <p className="font-semibold text-white mb-1">We-hub Women Safety Platform</p>
          <p className="text-xs text-indigo-300">
            © {new Date().getFullYear()} We-hub. All rights reserved. Built for safer communities.
          </p>
        </div>
      </footer>
    </div>
  );
}
