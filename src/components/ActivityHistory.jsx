// src/components/ActivityHistory.jsx
import { useState } from "react";
import { useActivities } from "../hooks/useActivities";
import { useCategories } from "../hooks/useCategories";
import { getSection, formatActivityData } from "../config/sections";
import { formatDate } from "../utils/export";

const ActivityHistory = ({ section }) => {
  const sectionConfig = getSection(section);
  const { activities, deleteActivity, updateActivity, loading } =
    useActivities(section);
  const { categories } = useCategories(section);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [editingActivity, setEditingActivity] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  const handleDelete = async (id) => {
    const result = await deleteActivity(id);
    if (result.success) {
      setDeleteConfirm(null);
    }
  };

  const handleEdit = (activity) => {
    setEditingActivity(activity.id);
    setEditFormData({
      categoryId: activity.categoryId,
      categoryName: activity.categoryName,
      date: activity.date,
      data: { ...activity.data },
    });
  };

  const handleEditFieldChange = (fieldName, value) => {
    setEditFormData({
      ...editFormData,
      data: {
        ...editFormData.data,
        [fieldName]: value,
      },
    });
  };

  const handleCategoryChange = (e) => {
    const selectedCategory = categories.find(
      (cat) => cat.id === e.target.value
    );
    if (selectedCategory) {
      setEditFormData({
        ...editFormData,
        categoryId: selectedCategory.id,
        categoryName: selectedCategory.name,
      });
    }
  };

  const handleSaveEdit = async () => {
    const result = await updateActivity(editingActivity, editFormData);
    if (result.success) {
      setEditingActivity(null);
      setEditFormData({});
    }
  };

  const handleCancelEdit = () => {
    setEditingActivity(null);
    setEditFormData({});
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-purple-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Cargando historial...</p>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-8 text-center">
        <span className="text-6xl mb-4 block">{sectionConfig.emoji}</span>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">
          No hay registros todavía
        </h3>
        <p className="text-gray-500">
          Comienza registrando tu primera actividad
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center justify-between text-gray-900">
        <span className="flex items-center gap-2">
          📋 Historial de {sectionConfig.name}
        </span>
        <span className="text-sm font-normal text-gray-600">
          {activities.length} registros
        </span>
      </h2>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Fecha
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                {sectionConfig.categoryLabel}
              </th>
              <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">
                Detalles
              </th>
              <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {activities.map((activity) => (
              <tr key={activity.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 text-sm text-gray-900">
                  {formatDate(activity.date)}
                </td>
                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                  {activity.categoryName}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">
                  {formatActivityData(activity)}
                </td>
                <td className="px-4 py-3 text-right">
                  {deleteConfirm === activity.id ? (
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-sm text-gray-600">¿Seguro?</span>
                      <button
                        onClick={() => handleDelete(activity.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                      >
                        Sí, eliminar
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 text-sm"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEdit(activity)}
                        className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(activity.id)}
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de edición */}
      {editingActivity && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  ✏️ Editar {sectionConfig.name}
                </h2>
                <button
                  onClick={handleCancelEdit}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {/* Selector de categoría */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {sectionConfig.categoryLabel}
                  </label>
                  <select
                    value={editFormData.categoryId}
                    onChange={handleCategoryChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Campos dinámicos */}
                {sectionConfig.fields.map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {field.label}
                    </label>
                    {field.type === "select" ? (
                      <select
                        value={editFormData.data[field.name] || ""}
                        onChange={(e) =>
                          handleEditFieldChange(field.name, e.target.value)
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500"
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
                        value={editFormData.data[field.name] || ""}
                        onChange={(e) =>
                          handleEditFieldChange(
                            field.name,
                            field.type === "number"
                              ? parseFloat(e.target.value) || ""
                              : e.target.value
                          )
                        }
                        placeholder={field.placeholder}
                        step={field.step}
                        min={field.min}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500"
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
                    value={editFormData.date}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, date: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Botones */}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={handleCancelEdit}
                  className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  💾 Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityHistory;
