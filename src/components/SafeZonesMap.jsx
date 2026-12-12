import React, { useState, useEffect } from "react";
import { MapPin, Navigation, ExternalLink } from "lucide-react";

export default function SafeZonesMap() {
  const [coords, setCoords] = useState({ lat: 28.6139, lng: 77.209 });
  const [status, setStatus] = useState("Default: New Delhi (Tap Detect for your area)");

  const detectMyLocation = () => {
    if (!navigator.geolocation) {
      setStatus("Geolocation not supported by browser");
      return;
    }
    setStatus("Detecting your current location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setStatus("Showing area around your live GPS location");
      },
      () => {
        setStatus("Location permission denied — showing default safe zone view");
      }
    );
  };

  useEffect(() => {
    // Attempt silent detection on mount if already permitted
    if (navigator.permissions && navigator.geolocation) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((res) => {
          if (res.state === "granted") detectMyLocation();
        })
        .catch(() => {});
    }
  }, []);

  const bbox = `${coords.lng - 0.025},${coords.lat - 0.02},${coords.lng + 0.025},${
    coords.lat + 0.02
  }`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${coords.lat},${coords.lng}`;
  const googlePoliceUrl = `https://www.google.com/maps/search/police+station+and+hospital/@${coords.lat},${coords.lng},14z`;

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-pink-600" />
          Safe Zones Near You
        </h3>
        <button
          onClick={detectMyLocation}
          className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5" />
          Use My GPS
        </button>
      </div>

      <p className="text-xs text-slate-500 mb-3">{status}</p>

      <div className="rounded-xl h-64 overflow-hidden border border-slate-200 bg-slate-100">
        <iframe
          title="Safe Zones Map"
          src={osmEmbedUrl}
          className="w-full h-full border-0"
          loading="lazy"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          href={googlePoliceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Find Nearby Police &amp; Hospitals on Google Maps
        </a>
      </div>
    </div>
  );
}
