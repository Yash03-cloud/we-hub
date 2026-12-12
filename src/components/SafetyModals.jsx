import React, { useState, useEffect } from "react";
import { useSafety } from "../context/SafetyContext";
import {
  X,
  MapPin,
  Phone,
  Shield,
  Trash2,
  Edit3,
  Plus,
  Send,
  PhoneCall,
  PhoneOff,
  AlertTriangle,
} from "lucide-react";

export default function SafetyModals() {
  const {
    reportModalOpen,
    setReportModalOpen,
    sosModalOpen,
    setSosModalOpen,
    resourcesModalOpen,
    setResourcesModalOpen,
    fakeCallOpen,
    setFakeCallOpen,
    sosContacts,
    setSosContacts,
    user,
    addToast,
  } = useSafety();

  // Emergency Report State
  const [reportName, setReportName] = useState("");
  const [reportLocation, setReportLocation] = useState("");
  const [reportCoords, setReportCoords] = useState({ lat: null, lng: null });
  const [reportDesc, setReportDesc] = useState("");
  const [reportContact, setReportContact] = useState("");
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [sendingReport, setSendingReport] = useState(false);

  // SOS Contact Input
  const [sosInput, setSosInput] = useState("");
  const [savingSos, setSavingSos] = useState(false);

  // Fake Call State
  const [callAccepted, setCallAccepted] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);

  useEffect(() => {
    let timer;
    if (fakeCallOpen && callAccepted) {
      timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    } else {
      setCallSeconds(0);
    }
    return () => clearInterval(timer);
  }, [fakeCallOpen, callAccepted]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      addToast("Geolocation is not supported.", "error");
      return;
    }
    setDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setReportCoords({ lat, lng });
        setReportLocation(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
        setDetectingLoc(false);
        addToast("Location detected!", "success");
      },
      () => {
        setDetectingLoc(false);
        addToast("Could not detect location. Please enter manually.", "error");
      }
    );
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setSendingReport(true);
    try {
      const res = await fetch("/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: reportName || user?.firstName || "Anonymous",
          location: reportLocation,
          latitude: reportCoords.lat,
          longitude: reportCoords.lng,
          description: reportDesc,
          contact: reportContact,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message || "Emergency report sent!", "success");
        setReportModalOpen(false);
        setReportName("");
        setReportLocation("");
        setReportDesc("");
        setReportContact("");
        setReportCoords({ lat: null, lng: null });
      } else {
        addToast("Failed to send report.", "error");
      }
    } catch {
      addToast("Server error sending report.", "error");
    } finally {
      setSendingReport(false);
    }
  };

  const handleSaveAndSendSOS = async () => {
    const num = sosInput.trim();
    if (!num) {
      addToast("Please enter a phone number.", "error");
      return;
    }
    setSavingSos(true);
    try {
      const coords = await new Promise((resolve) => {
        if (!navigator.geolocation) return resolve({ latitude: null, longitude: null });
        navigator.geolocation.getCurrentPosition(
          (p) => resolve({ latitude: p.coords.latitude, longitude: p.coords.longitude }),
          () => resolve({ latitude: null, longitude: null }),
          { timeout: 4000 }
        );
      });

      await fetch("/save-sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: num, ...coords }),
      });

      if (!sosContacts.includes(num)) {
        setSosContacts((prev) => [...prev, num]);
      }

      const senderName = user?.firstName || "USER";
      const smsRes = await fetch("/send-sos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number: num, ...coords, name: senderName }),
      });
      const smsData = await smsRes.json();

      if (smsData.success) {
        addToast(
          smsData.simulated
            ? `Contact saved & SOS logged for ${num}!`
            : `Contact saved & SMS Alert sent to ${num}!`,
          "success"
        );
      } else {
        addToast("Contact saved, but SMS failed to send.", "info");
      }
      setSosInput("");
    } catch {
      addToast("Error saving SOS contact.", "error");
    } finally {
      setSavingSos(false);
    }
  };

  const editContact = (oldNum) => {
    const updated = window.prompt("Edit emergency contact number:", oldNum);
    if (updated && updated.trim()) {
      setSosContacts((prev) =>
        prev.map((c) => (c === oldNum ? updated.trim() : c))
      );
    }
  };

  const removeContact = (num) => {
    setSosContacts((prev) => prev.filter((c) => c !== num));
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <>
      {/* 1. EMERGENCY REPORT MODAL */}
      {reportModalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 relative text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setReportModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5 text-red-600 mb-1">
              <AlertTriangle className="w-6 h-6" />
              <h2 className="text-xl font-bold">Report Emergency</h2>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Immediately alert responders and log an incident with your GPS location.
            </p>

            <form onSubmit={handleReportSubmit} className="space-y-3.5">
              <input
                type="text"
                placeholder="Your Name (optional)"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
              />

              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Location / Coordinates"
                  value={reportLocation}
                  onChange={(e) => setReportLocation(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={detectingLoc}
                  className="px-3.5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  {detectingLoc ? "Detecting..." : "Detect GPS"}
                </button>
              </div>

              <textarea
                required
                rows={3}
                placeholder="Describe the emergency..."
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
              />

              <input
                type="tel"
                required
                placeholder="Your Contact Number"
                value={reportContact}
                onChange={(e) => setReportContact(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
              />

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingReport}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {sendingReport ? "Sending..." : "Send Alert"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. SOS CONTACTS MODAL */}
      {sosModalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSosModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSosModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-indigo-700 mb-1">
              <Phone className="w-5 h-5" />
              <h2 className="text-xl font-bold">Emergency SOS Contacts</h2>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Save trusted phone numbers (with country code, e.g. +91...) for instant SOS alerts.
            </p>

            <div className="flex gap-2 mb-4">
              <input
                type="tel"
                value={sosInput}
                onChange={(e) => setSosInput(e.target.value)}
                placeholder="+91 9876543210"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <button
                onClick={handleSaveAndSendSOS}
                disabled={savingSos}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {savingSos ? "Saving..." : "Save & SOS"}
              </button>
            </div>

            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Saved Contacts ({sosContacts.length})
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {sosContacts.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4 bg-slate-50 rounded-xl">
                  No emergency contacts saved yet.
                </p>
              ) : (
                sosContacts.map((num) => (
                  <div
                    key={num}
                    className="flex items-center justify-between px-3.5 py-2.5 bg-slate-50 rounded-xl border border-slate-100"
                  >
                    <span className="text-sm font-medium text-slate-800">{num}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => editContact(num)}
                        className="p-1.5 rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200 cursor-pointer"
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeContact(num)}
                        className="p-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. SAFETY RESOURCES MODAL */}
      {resourcesModalOpen && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setResourcesModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 relative text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setResourcesModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-indigo-700 mb-4">
              <Shield className="w-6 h-6" />
              <h2 className="text-xl font-bold">Safety Resources</h2>
            </div>

            <div className="space-y-4 text-sm">
              <div className="bg-red-50 p-3.5 rounded-xl border border-red-100">
                <h3 className="font-bold text-red-700 mb-2">Verified Helpline Numbers</h3>
                <ul className="space-y-1.5 text-slate-700">
                  <li className="flex justify-between">
                    <span>Women Helpline</span>
                    <a href="tel:1091" className="font-bold text-red-600">1091</a>
                  </li>
                  <li className="flex justify-between">
                    <span>Emergency Services</span>
                    <a href="tel:112" className="font-bold text-red-600">112</a>
                  </li>
                  <li className="flex justify-between">
                    <span>Domestic Abuse Helpline</span>
                    <a href="tel:181" className="font-bold text-red-600">181</a>
                  </li>
                  <li className="flex justify-between">
                    <span>Child Helpline</span>
                    <a href="tel:1098" className="font-bold text-red-600">1098</a>
                  </li>
                </ul>
              </div>

              <div className="bg-indigo-50 p-3.5 rounded-xl border border-indigo-100">
                <h3 className="font-bold text-indigo-700 mb-1.5">Self-Defense Guidance</h3>
                <ul className="list-disc ml-5 space-y-1 text-slate-700">
                  <li>Stay aware of surroundings & exits</li>
                  <li>Project strong, confident body posture</li>
                  <li>Use voice loudly & target weak points to escape</li>
                </ul>
              </div>

              <div className="bg-pink-50 p-3.5 rounded-xl border border-pink-100">
                <h3 className="font-bold text-pink-700 mb-1.5">Awareness & Legal Rights</h3>
                <ul className="list-disc ml-5 space-y-1 text-slate-700">
                  <li>Protection under IPC Section 354</li>
                  <li>Right to file a Zero FIR at any police station</li>
                  <li>Free legal aid via NALSA</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. FAKE CALL SIMULATOR MODAL */}
      {fakeCallOpen && (
        <div className="fixed inset-0 z-[95] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-slate-900 to-indigo-950 text-white rounded-3xl shadow-2xl w-full max-w-xs p-8 text-center border border-white/10">
            <div className="w-20 h-20 rounded-full bg-pink-500/20 border-2 border-pink-400 mx-auto flex items-center justify-center mb-4 animate-pulse">
              <PhoneCall className="w-9 h-9 text-pink-300" />
            </div>
            <p className="text-xs uppercase tracking-widest text-indigo-300 mb-1">
              {callAccepted ? "Connected" : "Incoming Call..."}
            </p>
            <h3 className="text-2xl font-bold mb-1">Mom (Home)</h3>
            <p className="text-sm text-slate-300 mb-8">
              {callAccepted ? formatTimer(callSeconds) : "+91 98765 00112"}
            </p>

            {callAccepted && (
              <p className="text-xs bg-white/10 rounded-xl p-3 mb-6 text-indigo-100 italic">
                &ldquo;Hey, I&apos;m right outside waiting for you! Just 2 minutes away.&rdquo;
              </p>
            )}

            <div className="flex justify-center gap-6">
              {!callAccepted && (
                <button
                  onClick={() => setCallAccepted(true)}
                  className="w-14 h-14 rounded-full bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center shadow-lg cursor-pointer"
                  title="Accept Call"
                >
                  <Phone className="w-6 h-6" />
                </button>
              )}
              <button
                onClick={() => {
                  setCallAccepted(false);
                  setFakeCallOpen(false);
                }}
                className="w-14 h-14 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center shadow-lg cursor-pointer"
                title="End Call"
              >
                <PhoneOff className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
