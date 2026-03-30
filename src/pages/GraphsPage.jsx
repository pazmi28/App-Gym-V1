// src/pages/GraphsPage.jsx
import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { getSections, getSection } from "../config/sections";
import { useActivities } from "../hooks/useActivities";
import { useCategories } from "../hooks/useCategories";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const GraphsPage = () => {
  const sections = getSections();
  const [activeSection, setActiveSection] = useState(sections[0].id);
  const [selectedCategory, setSelectedCategory] = useState("");

  return (
    <Layout>
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-green-400 mb-2">
            📈 Gráficos de Progreso
          </h1>
          <p className="text-gray-300">
            Visualiza tu evolución en cada actividad
          </p>
        </div>

        {/* Tabs de secciones */}
        <div className="flex gap-2 border-b border-gray-700">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => {
                setActiveSection(section.id);
                setSelectedCategory("");
              }}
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

        {/* Gráfico */}
        <SectionGraph
          section={activeSection}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
        />
      </div>
    </Layout>
  );
};

const SectionGraph = ({ section, selectedCategory, setSelectedCategory }) => {
  const sectionConfig = getSection(section);
  const { categories } = useCategories(section);
  const { activities } = useActivities(section, selectedCategory);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    if (!selectedCategory || activities.length === 0) {
      setChartData([]);
      return;
    }

    // Preparar datos para el gráfico
    const data = activities
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((activity) => ({
        date: new Date(activity.date).toLocaleDateString("es-ES", {
          day: "2-digit",
          month: "2-digit",
        }),
        ...activity.data,
      }));

    setChartData(data);
  }, [activities, selectedCategory]);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 space-y-6">
      {/* Selector de categoría */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Selecciona {sectionConfig.categoryLabel}
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500"
        >
          <option value="">-- Selecciona una categoría --</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Gráfico */}
      {chartData.length > 0 ? (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            {sectionConfig.fields.map((field, index) => {
              if (field.type === "number") {
                const colors = ["#8b5cf6", "#3b82f6", "#10b981", "#f59e0b"];
                return (
                  <Line
                    key={field.name}
                    type="monotone"
                    dataKey={field.name}
                    stroke={colors[index % colors.length]}
                    strokeWidth={2}
                    name={field.label}
                  />
                );
              }
              return null;
            })}
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="text-center py-12">
          <span className="text-6xl">{sectionConfig.emoji}</span>
          <p className="mt-4 text-gray-600">
            {selectedCategory
              ? "No hay datos suficientes para mostrar el gráfico"
              : "Selecciona una categoría para ver el gráfico"}
          </p>
        </div>
      )}
    </div>
  );
};

export default GraphsPage;
