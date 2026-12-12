import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SafetyProvider } from "./context/SafetyContext";
import Navbar from "./components/Navbar";
import AuthModals from "./components/AuthModals";
import SafetyModals from "./components/SafetyModals";
import Chatbot from "./components/Chatbot";
import ToastContainer from "./components/ToastContainer";
import HomePage from "./pages/HomePage";
import SelfDefencePage from "./pages/SelfDefencePage";
import AdminPage from "./pages/AdminPage";

export default function App() {
  return (
    <SafetyProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/self-defence" element={<SelfDefencePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/admin/dashboard" element={<AdminPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <AuthModals />
          <SafetyModals />
          <Chatbot />
          <ToastContainer />
        </div>
      </BrowserRouter>
    </SafetyProvider>
  );
}
