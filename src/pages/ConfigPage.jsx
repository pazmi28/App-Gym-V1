// src/pages/ConfigPage.jsx
import { useState } from "react";
import Layout from "../components/Layout";
import {
  exportToJSON,
  exportToCSV,
  importFromJSON,
  importFromCSV,
} from "../utils/export";
import {
  collection,
  getDocs,
  query,
  where,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../hooks/useAuth";
import { getSections } from "../config/sections";

const ConfigPage = () => {
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const sections = getSections();

  const handleExportJSON = async () => {
    setLoading(true);
    try {
      // Exportar categorías
      const categoriesQuery = query(
        collection(db, "categories"),
        where("userId", "==", user.uid)
      );
      const categoriesSnapshot = await getDocs(categoriesQuery);
      const categories = categoriesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Exportar actividades
      const activitiesQuery = query(
        collection(db, "activities"),
        where("userId", "==", user.uid)
      );
      const activitiesSnapshot = await getDocs(activitiesQuery);
      const activities = activitiesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const backup = {
        exportDate: new Date().toISOString(),
        categories,
        activities,
      };

      exportToJSON(backup, "workout_backup");
      setMessage("✅ Backup exportado correctamente");
    } catch (error) {
      setMessage("❌ Error al exportar: " + error.message);
    }
    setLoading(false);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleExportCSV = async (section) => {
    setLoading(true);
    try {
      const q = query(
        collection(db, "activities"),
        where("userId", "==", user.uid),
        where("section", "==", section)
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      exportToCSV(data, "activities", section);
      setMessage("✅ CSV exportado correctamente");
    } catch (error) {
      setMessage("❌ Error al exportar CSV: " + error.message);
    }
    setLoading(false);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleImportJSON = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const data = await importFromJSON(file);

      // Aquí deberías implementar la lógica para restaurar los datos
      // Por ahora solo mostramos un mensaje
      setMessage("✅ Archivo cargado. Implementa la lógica de restauración");
    } catch (error) {
      setMessage("❌ Error al importar: " + error.message);
    }
    setLoading(false);
    setTimeout(() => setMessage(""), 3000);
    e.target.value = "";
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            ⚙️ Configuración
          </h1>
          <p className="text-gray-600">Exporta e importa tus datos</p>
        </div>

        {message && (
          <div
            className={`p-4 rounded-lg ${
              message.includes("✅")
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {message}
          </div>
        )}

        {/* Exportar/Importar JSON */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            💾 Backup Completo (JSON)
          </h2>
          <p className="text-gray-600 mb-4">
            Guarda una copia completa de todos tus datos (categorías y
            actividades)
          </p>
          <div className="flex gap-4">
            <button
              onClick={handleExportJSON}
              disabled={loading}
              className="flex-1 bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-700 transition disabled:opacity-50"
            >
              📥 Exportar Backup (JSON)
            </button>
            <label className="flex-1">
              <input
                type="file"
                accept=".json"
                onChange={handleImportJSON}
                className="hidden"
                disabled={loading}
              />
              <div className="bg-orange-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-orange-700 transition text-center cursor-pointer">
                📤 Importar Backup (JSON)
              </div>
            </label>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            (Restaurar desde backup sobrescribirá todos tus datos actuales)
          </p>
        </div>

        {/* Exportar CSV por sección */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            📊 Exportar a CSV
          </h2>
          <p className="text-gray-600 mb-4">
            Exporta las actividades de cada sección en formato CSV
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => handleExportCSV(section.id)}
                disabled={loading}
                className={`p-4 rounded-lg bg-gradient-to-br ${section.color} text-white hover:opacity-90 transition disabled:opacity-50`}
              >
                <div className="text-2xl mb-2">{section.icon}</div>
                <div className="font-semibold">Exportar {section.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Información de la cuenta */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4">
            👤 Información de la Cuenta
          </h2>
          <div className="space-y-2">
            <p className="text-gray-700">
              <span className="font-semibold">Email:</span> {user?.email}
            </p>
            <p className="text-gray-700">
              <span className="font-semibold">ID de usuario:</span> {user?.uid}
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ConfigPage;
