// components/Navbar.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const Navbar = () => {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login");
  };

  return (
    <nav className="bg-gradient-to-r from-gray-900 to-gray-800 border-b border-green-500/40 shadow-xl">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        {/* LOGO */}
        <div className="flex items-center gap-2 text-2xl font-extrabold text-green-400 drop-shadow">
          💪 GymTracker
        </div>

        {/* USER + LOGOUT */}
        <div className="flex items-center gap-4">
          {user && (
            <>
              <span className="hidden md:block text-green-300 text-sm">
                {user.email}
              </span>

              <button
                onClick={handleLogout}
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg 
                text-sm font-semibold shadow-md transition"
              >
                Salir
              </button>
            </>
          )}
        </div>
      </div>

      {/* MENU */}
      <div className="max-w-6xl mx-auto flex flex-wrap gap-3 px-4 pb-4">
        <NavbarButton to="/dashboard" icon="🏠" label="Dashboard" />
        <NavbarButton to="/gym" icon="🏋️" label="Gym" />
        <NavbarButton to="/piscina" icon="🏊" label="Piscina" />
        <NavbarButton to="/spa" icon="🧖" label="Spa" />
        <NavbarButton to="/graphs" icon="📈" label="Gráficos" />
        <NavbarButton to="/categories" icon="⚙️" label="Categorías" />
        <NavbarButton to="/config" icon="🔧" label="Configuración" />
      </div>
    </nav>
  );
};

const NavbarButton = ({ to, icon, label }) => (
  <Link
    to={to}
    className="flex items-center gap-2 bg-gray-800 px-4 py-2 rounded-xl
      border border-green-400/30 shadow-lg text-green-300 font-semibold
      hover:bg-gray-700 hover:border-green-400 hover:text-green-200 transition"
  >
    <span className="text-lg">{icon}</span> {label}
  </Link>
);

export default Navbar;
