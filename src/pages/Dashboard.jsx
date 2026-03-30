// src/pages/Dashboard.jsx
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { getSections } from "../config/sections";
import { useActivities } from "../hooks/useActivities";
import { formatDate } from "../utils/export";

const Dashboard = () => {
  const sections = getSections();

  return (
    <Layout>
      <div className="space-y-10">
        {/* BIENVENIDA */}
        <div className="text-center">
          <h1 className="text-4xl font-extrabold text-green-400 drop-shadow-md mb-3">
            💪 Tu Progreso General
          </h1>
          <p className="text-gray-300">
            Sigue mejorando cada día — ¡tú puedes!
          </p>
        </div>

        {/* CARDS DE RESUMEN */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sections.map((section) => (
            <SectionCard key={section.id} section={section} />
          ))}
        </div>

        {/* ACCESO RÁPIDO */}
        <div className="bg-gray-800/80 border border-gray-700 rounded-2xl p-6 shadow-lg">
          <h2 className="text-2xl font-bold text-green-300 mb-5">
            🚀 Acceso rápido
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sections.map((section) => (
              <Link
                key={section.id}
                to={`/${section.id}`}
                className="p-6 text-center rounded-xl 
                bg-gradient-to-br from-green-600 to-green-400 
                text-gray-900 font-bold shadow-lg hover:opacity-90 transition"
              >
                <div className="text-5xl mb-3">{section.icon}</div>
                Registrar {section.name}
              </Link>
            ))}
          </div>
        </div>

        {/* ÚLTIMAS ACTIVIDADES */}
        {sections.map((section) => (
          <RecentSection key={section.id} section={section} />
        ))}
      </div>
    </Layout>
  );
};

// ✅ Componente para cada card de sección con datos reales
const SectionCard = ({ section }) => {
  const { activities, loading } = useActivities(section.id);

  // Calcular actividades de esta semana
  const getThisWeekCount = () => {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);

    return activities.filter((activity) => {
      const activityDate = new Date(activity.date);
      return activityDate >= weekAgo && activityDate <= today;
    }).length;
  };

  if (loading) {
    return (
      <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg">
        <div className="text-4xl mb-3">{section.icon}</div>
        <h3 className="text-xl font-bold text-green-400 mb-1">
          {section.name}
        </h3>
        <div className="text-3xl font-extrabold">...</div>
        <div className="text-gray-400 text-sm">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-lg hover:shadow-green-500/20 transition">
      <div className="text-4xl mb-3">{section.icon}</div>
      <h3 className="text-xl font-bold text-green-400 mb-1">{section.name}</h3>
      <div className="text-3xl font-extrabold text-white">
        {activities.length}
      </div>
      <div className="text-gray-400 text-sm">
        {getThisWeekCount()} esta semana
      </div>
    </div>
  );
};

// ✅ Componente para últimas actividades
const RecentSection = ({ section }) => {
  const { activities: data, loading } = useActivities(section.id);
  const recent = data.slice(0, 5);

  if (loading) return null;
  if (recent.length === 0) return null;

  return (
    <div className="bg-gray-800/80 border border-gray-700 rounded-2xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-xl font-bold text-green-400 flex items-center gap-2">
          {section.icon} Últimas {section.name}
        </h3>

        <Link
          to={`/${section.id}`}
          className="text-green-300 hover:text-green-200 text-sm font-medium"
        >
          Ver todas →
        </Link>
      </div>

      <div className="space-y-3">
        {recent.map((activity, index) => (
          <div
            key={activity.id || index}
            className="flex items-center justify-between p-4 rounded-xl bg-gray-700 hover:bg-gray-600 transition"
          >
            <div>
              <div className="font-medium text-white">
                {activity.categoryName}
              </div>
              <div className="text-sm text-gray-300">
                {formatDate(activity.date)}
              </div>
            </div>

            <div className="text-sm text-gray-300">
              {JSON.stringify(activity.data).slice(0, 50)}...
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
