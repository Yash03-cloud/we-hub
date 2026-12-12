import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSafety } from "../context/SafetyContext";
import { ArrowLeft, ChevronDown, Send, Shield } from "lucide-react";

const FAQS = [
  {
    q: "How do I stay alert in public places?",
    a: "Always be aware of your surroundings, avoid distractions like scrolling on your phone, identify exits, and trust your instincts.",
  },
  {
    q: "What should I carry for self-defence?",
    a: "Everyday items like keys, pepper spray, a loud whistle, or a sturdy flashlight can help deter threats and buy time to escape.",
  },
  {
    q: "Is verbal defence effective?",
    a: "Yes! Firm, loud, assertive shouting attracts public attention and can deter an attacker before physical confrontation occurs.",
  },
];

export default function SelfDefencePage() {
  const { addToast, triggerSOS } = useSafety();
  const [openFaq, setOpenFaq] = useState(0);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    training: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/self-defence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message || "Self-defence request submitted!", "success");
        setForm({ name: "", email: "", phone: "", training: "", message: "" });
      } else {
        addToast(data.message || "Submission failed.", "error");
      }
    } catch {
      addToast("Server error submitting request.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pt-20">
      {/* Sub-header */}
      <div className="bg-gradient-to-r from-indigo-900/60 to-pink-900/60 border-b border-white/10 py-14 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/20 px-3.5 py-1.5 rounded-full mb-6 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>
          <h1 className="text-3xl sm:text-5xl font-extrabold mb-4">
            Your Safety <span className="text-pink-400">Is Your Power</span>
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm sm:text-base">
            Self-defence is not about fighting — it&apos;s about awareness, confidence,
            and knowing how to escape safely when it matters most.
          </p>
          <button
            onClick={triggerSOS}
            className="mt-6 px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg cursor-pointer"
          >
            🆘 Quick SOS Trigger
          </button>
        </div>
      </div>

      {/* Poster Cards */}
      <section className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 px-6 py-16">
        {[
          {
            title: "Situational Awareness",
            img: "https://images.unsplash.com/photo-1605296867304-46d5465a13f1?auto=format&fit=crop&w=800&q=80",
            desc: "Stay alert, avoid distractions, trust your instincts, and always notice exits and people around you.",
          },
          {
            title: "Confidence & Body Language",
            img: "https://images.unsplash.com/photo-1508780709619-79562169bc64?auto=format&fit=crop&w=800&q=80",
            desc: "Walk confidently, maintain awareness, and project strength to discourage potential threats.",
          },
          {
            title: "Use Everyday Tools",
            img: "https://images.unsplash.com/photo-1554284126-aa88f22d8b74?auto=format&fit=crop&w=800&q=80",
            desc: "Keys, bags, water bottles, umbrellas — everyday items can become effective tools to create distance.",
          },
        ].map((card) => (
          <div
            key={card.title}
            className="bg-slate-900 rounded-2xl overflow-hidden border border-white/10 shadow-xl hover:scale-[1.02] transition"
          >
            <img src={card.img} alt={card.title} className="h-48 w-full object-cover" />
            <div className="p-6">
              <h3 className="text-lg font-bold mb-2">{card.title}</h3>
              <p className="text-slate-400 text-sm">{card.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Practical Videos */}
      <section className="bg-slate-900/70 py-16 px-6 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10">
            Learn Practical Techniques
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: "Basic Self-Defence Moves", id: "KVpxP3ZZtAc" },
              { title: "Escape from Grabs", id: "0k9BmttU7R4" },
              { title: "Street Safety Tips", id: "CyX6kGeAoig" },
            ].map((v) => (
              <div
                key={v.id}
                className="rounded-2xl overflow-hidden bg-black border border-white/10 shadow-xl"
              >
                <div className="aspect-video">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${v.id}`}
                    title={v.title}
                    allowFullScreen
                  />
                </div>
                <div className="p-4 bg-slate-900 font-semibold text-sm">{v.title}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Principles */}
      <section className="max-w-6xl mx-auto py-16 px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-pink-400 mb-10">
          Core Safety Principles
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              icon: "🛡️",
              title: "Prevention is Power",
              desc: "Avoid poorly lit areas, plan your route, and share your live GPS when traveling alone.",
            },
            {
              icon: "📢",
              title: "Use Your Voice",
              desc: "Loud, assertive shouting can deter attackers and immediately draw public attention.",
            },
            {
              icon: "🎯",
              title: "Target Weak Points",
              desc: "Focus on vulnerable areas: eyes, nose, throat, groin, and knees to break free.",
            },
            {
              icon: "🏃‍♀️",
              title: "Escape First",
              desc: "Your top priority is creating distance and running to a safe, populated location.",
            },
          ].map((p) => (
            <div
              key={p.title}
              className="bg-slate-900 p-6 rounded-2xl border border-white/10 flex gap-4 items-start"
            >
              <span className="text-3xl">{p.icon}</span>
              <div>
                <h3 className="font-bold text-indigo-300 text-lg mb-1">{p.title}</h3>
                <p className="text-slate-300 text-sm">{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-4xl mx-auto py-12 px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div
              key={item.q}
              className="border border-white/10 rounded-xl overflow-hidden bg-slate-900"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 text-left font-semibold text-sm flex items-center justify-between hover:bg-white/5 cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-slate-300 text-sm border-t border-white/5 pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Training Request Form */}
      <section className="max-w-2xl mx-auto py-16 px-6">
        <div className="bg-slate-900 p-8 rounded-2xl border border-white/10 shadow-2xl">
          <div className="flex items-center justify-center gap-2 text-pink-400 mb-2">
            <Shield className="w-6 h-6" />
            <h2 className="text-2xl font-bold">Self-Defence Training Request</h2>
          </div>
          <p className="text-center text-slate-400 text-xs mb-6">
            Register for upcoming workshops or request personal safety coaching.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              required
              placeholder="Your Full Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <select
              required
              value={form.training}
              onChange={(e) => setForm({ ...form, training: e.target.value })}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="">Select Training Type</option>
              <option value="Basic Self Defence">Basic Self Defence</option>
              <option value="Street Safety">Street Safety</option>
              <option value="Martial Arts">Martial Arts</option>
            </select>
            <textarea
              rows={3}
              placeholder="Any message or concern"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:opacity-95 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
