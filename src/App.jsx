// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import SectionPage from "./pages/SectionPage";
import ConfigPage from "./pages/ConfigPage";
import CategoriesPage from "./pages/CategoriesPage";
import GraphsPage from "./pages/GraphsPage";

// Components
import ProtectedRoute from "./components/ProtectedRoute";

// Config
import { getSections } from "./config/sections";

function App() {
  const sections = getSections();

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 🔓 Rutas públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* 🔐 Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* 🔐 Rutas dinámicas según sección configurada */}
          {sections.map((section) => (
            <Route
              key={section.id}
              path={`/${section.id}`}
              element={
                <ProtectedRoute>
                  <SectionPage section={section.id} />
                </ProtectedRoute>
              }
            />
          ))}

          {/* 🔐 Otras secciones protegidas */}
          <Route
            path="/graphs"
            element={
              <ProtectedRoute>
                <GraphsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <CategoriesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/config"
            element={
              <ProtectedRoute>
                <ConfigPage />
              </ProtectedRoute>
            }
          />

          {/* ➡️ Redirección raíz */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* ❌ 404 — Cualquier otra ruta vuelve al dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
