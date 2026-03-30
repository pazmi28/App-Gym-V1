// src/pages/CategoriesPage.jsx
import { useState } from "react";
import Layout from "../components/Layout";
import CategoryManager from "../components/CategoryManager";
import { getSections } from "../config/sections";

const CategoriesPage = () => {
  const sections = getSections();
  const [activeSection, setActiveSection] = useState(sections[0].id);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-green-400 mb-2">
            🏷️ Gestión de Categorías
          </h1>
          <p className="text-gray-300">
            Crea, edita o elimina las categorías de cada sección
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-gray-700">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`px-6 py-3 font-medium transition ${
                activeSection === section.id
                  ? "border-b-2 border-purple-600 text-purple-400"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              {section.icon} {section.name}
            </button>
          ))}
        </div>

        {/* Contenido */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <CategoryManager section={activeSection} />
        </div>

        {/* Aviso de borrado en cascada */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start gap-2">
            <span className="text-2xl">⚠️</span>
            <div>
              <h3 className="font-semibold text-yellow-800">
                Aviso Importante
              </h3>
              <p className="text-sm text-yellow-700 mt-1">
                Al eliminar una categoría, se eliminarán TODAS las actividades
                asociadas a ella. Esta acción no se puede deshacer.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CategoriesPage;
