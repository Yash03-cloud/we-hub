import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";

const SafetyContext = createContext(null);

export function SafetyProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });
  const [profileImage, setProfileImage] = useState(
    () => localStorage.getItem("profileImage") || ""
  );
  const [sosContacts, setSosContacts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sosContacts") || "[]");
    } catch {
      return [];
    }
  });

  const [isTracking, setIsTracking] = useState(false);
  const [currentCoords, setCurrentCoords] = useState(null);
  const [liveCount, setLiveCount] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [sirenActive, setSirenActive] = useState(false);

  // Modal controls
  const [authModal, setAuthModal] = useState(null); // 'login' | 'signup' | null
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [resourcesModalOpen, setResourcesModalOpen] = useState(false);
  const [fakeCallOpen, setFakeCallOpen] = useState(false);
  const [chatbotOpen, setChatbotOpen] = useState(false);

  const watchIdRef = useRef(null);
  const socketRef = useRef(null);
  const audioCtxRef = useRef(null);
  const sirenIntervalRef = useRef(null);

  const addToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  // Connect Socket.IO and fetch live user count
  useEffect(() => {
    const socket = io({ transports: ["websocket", "polling"] });
    socketRef.current = socket;

    const fetchLiveCount = async () => {
      try {
        const res = await fetch("/api/live-count?minutes=10");
        if (res.ok) {
          const data = await res.json();
          setLiveCount(data.count || 0);
        }
      } catch {
        // ignore network errors
      }
    };

    fetchLiveCount();
    const interval = setInterval(fetchLiveCount, 15000);

    return () => {
      clearInterval(interval);
      socket.disconnect();
    };
  }, []);

  // Persist user & sosContacts
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem("sosContacts", JSON.stringify(sosContacts));
  }, [sosContacts]);

  const updateProfileImage = (dataUrl) => {
    setProfileImage(dataUrl);
    localStorage.setItem("profileImage", dataUrl);
  };

  const logout = () => {
    setUser(null);
    setProfileImage("");
    localStorage.removeItem("profileImage");
    addToast("Logged out successfully", "info");
  };

  const getPositionOnce = () =>
    new Promise((resolve) => {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 6000 }
      );
    });

  const startLocationTracking = useCallback(() => {
    if (!navigator.geolocation) {
      addToast("Geolocation is not supported by your browser.", "error");
      return;
    }
    if (watchIdRef.current !== null) {
      addToast("Live location sharing is already active.", "info");
      return;
    }

    const userId = user?.email || user?.firstName || user?._id || "GUEST_USER";
    const displayName = user?.firstName || user?.email || "Guest User";

    setIsTracking(true);
    addToast("Live location sharing started!", "success");

    fetch("/api/location", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        displayName,
        latitude: null,
        longitude: null,
        event: "start",
        live: true,
      }),
    }).catch(() => {});

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
        setCurrentCoords(coords);

        fetch("/api/location", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            displayName,
            ...coords,
            live: true,
            timestamp: new Date().toISOString(),
          }),
        }).catch(() => {});
      },
      () => {
        addToast("Please enable location permissions in your browser.", "error");
        setIsTracking(false);
        watchIdRef.current = null;
      },
      { enableHighAccuracy: true }
    );
  }, [user, addToast]);

  const stopLocationTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);

    const userId = user?.email || user?.firstName || user?._id || "GUEST_USER";
    const displayName = user?.firstName || user?.email || "Guest User";

    fetch("/api/location", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        displayName,
        latitude: null,
        longitude: null,
        event: "stop",
        live: false,
      }),
    }).catch(() => {});

    addToast("Live location sharing stopped.", "info");
  }, [user, addToast]);

  const triggerSOS = useCallback(async () => {
    addToast("🆘 SOS Alert Triggered! Notifying responders...", "error");
    startLocationTracking();

    const coords = currentCoords || (await getPositionOnce());
    if (coords) setCurrentCoords(coords);

    const senderName =
      user?.firstName || (user?.email && user.email.split("@")[0]) || "USER";

    try {
      await fetch("/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: senderName,
          latitude: coords?.latitude ?? null,
          longitude: coords?.longitude ?? null,
          location: coords
            ? `Lat: ${coords.latitude.toFixed(5)}, Lng: ${coords.longitude.toFixed(5)}`
            : "Location pending...",
          description: "🚨 SOS Alert! Immediate help needed.",
          contact: sosContacts[0] || user?.emergencyPhone || "Emergency Contact",
        }),
      });

      if (sosContacts.length > 0) {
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
        addToast(`SOS sent to ${sosContacts.length} saved contact(s)!`, "success");
      } else {
        addToast("SOS logged! Add emergency contacts in Call Help for SMS alerts.", "info");
      }
    } catch {
      addToast("Could not reach server, please call 112 directly!", "error");
    }
  }, [user, currentCoords, sosContacts, startLocationTracking, addToast]);

  // Safety Siren using Web Audio API (no external audio file needed)
  const toggleSiren = useCallback(() => {
    if (sirenActive) {
      clearInterval(sirenIntervalRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      setSirenActive(false);
      addToast("Safety siren stopped.", "info");
      return;
    }

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const playBeep = (freq) => {
        if (!audioCtxRef.current) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      };

      let high = true;
      playBeep(920);
      sirenIntervalRef.current = setInterval(() => {
        high = !high;
        playBeep(high ? 920 : 660);
      }, 380);

      setSirenActive(true);
      addToast("🔊 Safety Siren Activated! Tap again to stop.", "error");
    } catch {
      addToast("Audio siren blocked by browser autoplay policy.", "error");
    }
  }, [sirenActive, addToast]);

  useEffect(() => {
    return () => {
      if (sirenIntervalRef.current) clearInterval(sirenIntervalRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  return (
    <SafetyContext.Provider
      value={{
        user,
        setUser,
        profileImage,
        updateProfileImage,
        logout,
        sosContacts,
        setSosContacts,
        isTracking,
        currentCoords,
        liveCount,
        startLocationTracking,
        stopLocationTracking,
        triggerSOS,
        sirenActive,
        toggleSiren,
        toasts,
        addToast,
        authModal,
        setAuthModal,
        reportModalOpen,
        setReportModalOpen,
        sosModalOpen,
        setSosModalOpen,
        resourcesModalOpen,
        setResourcesModalOpen,
        fakeCallOpen,
        setFakeCallOpen,
        chatbotOpen,
        setChatbotOpen,
        socket: socketRef.current,
      }}
    >
      {children}
    </SafetyContext.Provider>
  );
}

export const useSafety = () => useContext(SafetyContext);
