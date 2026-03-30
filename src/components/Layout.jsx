// components/Layout.jsx
import React from "react";
import Navbar from "./Navbar";

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* NAVBAR */}
      <Navbar />

      {/* CONTENEDOR PRINCIPAL */}
      <main className="max-w-5xl mx-auto p-6 mt-6">
        <div className="bg-gray-800/70 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-gray-700">
          {children}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="text-center text-gray-400 mt-10 pb-6 text-sm">
        App Gym — tu progreso día a día 💪
      </footer>
    </div>
  );
}

export default Layout;
