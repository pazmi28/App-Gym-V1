// src/components/ActivityForm.jsx
import { useState, useEffect } from "react";
import { getSection } from "../config/sections";
import { formatDateForInput } from "../utils/export";
import { useCategories } from "../hooks/useCategories";
import { useActivities } from "../hooks/useActivities";

const ActivityForm = ({ section, onActivityCreated }) => {
  const sectionConfig = getSection(section);
  const { categories, createCategory } = useCategories(section);
  const { createActivity } = useActivities(section);

  const [formData, setFormData] = useState({
    categoryId: "",
    categoryName: "",
    date: formatDateForInput(),
    data: {},
  });

  const [showCategoryInput, setShowCategoryInput] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setFilteredCategories(categories);
  }, [categories]);

  const handleCategorySearch = (value) => {
    setFormData({ ...formData, categoryName: value, categoryId: "" });

    if (value.trim()) {
      const filtered = categories.filter((cat) =>
        cat.name.toLowerCase().includes(value.toLowerCase())
      );
      setFilteredCategories(filtered);
      setShowSuggestions(true);
    } else {
      setFilteredCategories(categories);
      setShowSuggestions(false);
    }
  };

  const selectCategory = (category) => {
    setFormData({
      ...formData,
      categoryId: category.id,
      categoryName: category.name,
    });
    setShowSuggestions(false);
  };

  const handleNewCategory = async () => {
    if (!newCategoryName.trim()) return;

    setLoading(true);
    const result = await createCategory(newCategoryName.trim());

    if (result.success) {
      setMessage("✅ Categoría creada");
      setShowCategoryInput(false);
      setNewCategoryName("");
      setFormData({
        ...formData,
        categoryId: result.id,
        categoryName: newCategoryName.trim(),
      });
    } else {
      setMessage("❌ " + result.error);
    }

    setLoading(false);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleFieldChange = (fieldName, value) => {
    setFormData({
      ...formData,
      data: {
        ...formData.data,
        [fieldName]: value,
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.categoryName.trim()) {
      setMessage("❌ Selecciona o crea una categoría");
      return;
    }

    // Si no hay categoryId, crear la categoría primero
    let categoryId = formData.categoryId;
    if (!categoryId) {
      const result = await createCategory(formData.categoryName.trim());
      if (result.success) {
        categoryId = result.id;
      } else {
        setMessage("❌ " + result.error);
        return;
      }
    }

    setLoading(true);
    const result = await createActivity(
      categoryId,
      formData.categoryName,
      formData.date,
      formData.data
    );

    if (result.success) {
      setMessage("✅ Actividad registrada correctamente");

      // Reset form
      setFormData({
        categoryId: "",
        categoryName: "",
        date: formatDateForInput(),
        data: {},
      });

      // ✅ NOTIFICAR AL PADRE QUE SE CREÓ UNA ACTIVIDAD
      if (onActivityCreated) {
        onActivityCreated();
      }
    } else {
      setMessage("❌ " + result.error);
    }

    setLoading(false);
    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-gray-900">
        {sectionConfig.icon} Registrar {sectionConfig.name}
      </h2>

      {message && (
        <div
          className={`mb-4 p-3 rounded-lg ${
            message.includes("✅")
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Campo de categoría con autocompletado */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {sectionConfig.categoryLabel}
          </label>
          <input
            type="text"
            value={formData.categoryName}
            onChange={(e) => handleCategorySearch(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            placeholder={`Buscar o crear ${sectionConfig.categoryLabel.toLowerCase()}`}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            required
          />

          {/* Sugerencias */}
          {showSuggestions && filteredCategories.length > 0 && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat)}
                  className="w-full px-4 py-2 text-left text-gray-900 hover:bg-purple-50 transition"
                >
                  {cat.name}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setShowCategoryInput(true);
                  setShowSuggestions(false);
                }}
                className="w-full px-4 py-2 text-left bg-purple-100 hover:bg-purple-200 text-purple-700 font-medium transition"
              >
                ➕ Nueva categoría
              </button>
            </div>
          )}
        </div>

        {/* Modal para crear nueva categoría */}
        {showCategoryInput && (
          <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nombre de la nueva categoría
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder={`Ej: ${sectionConfig.categoryLabel}`}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="button"
                onClick={handleNewCategory}
                disabled={loading}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
              >
                Crear
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCategoryInput(false);
                  setNewCategoryName("");
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Campos dinámicos según la sección */}
        {sectionConfig.fields.map((field) => (
          <div key={field.name}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}
            </label>
            {field.type === "select" ? (
              <select
                value={formData.data[field.name] || ""}
                onChange={(e) => handleFieldChange(field.name, e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              >
                <option value="">Selecciona...</option>
                {field.options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type}
                value={formData.data[field.name] || ""}
                onChange={(e) =>
                  handleFieldChange(
                    field.name,
                    field.type === "number"
                      ? parseFloat(e.target.value) || ""
                      : e.target.value
                  )
                }
                placeholder={field.placeholder}
                step={field.step}
                min={field.min}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                required
              />
            )}
          </div>
        ))}

        {/* Fecha */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fecha
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            required
          />
        </div>

        {/* Botón de envío */}
        <button
          type="submit"
          disabled={loading}
          className={`w-full bg-gradient-to-r ${sectionConfig.color} text-white py-3 rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50`}
        >
          {loading ? "Guardando..." : `💾 Guardar ${sectionConfig.name}`}
        </button>
      </form>
    </div>
  );
};

export default ActivityForm;
