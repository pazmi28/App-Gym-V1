// src/components/CategoryManager.jsx
import { useState, useEffect } from "react";
import { useCategories } from "../hooks/useCategories";
import { getSection } from "../config/sections";
import {
  collection,
  query,
  where,
  getDocs,
  writeBatch,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "../hooks/useAuth";

const CategoryManager = ({ section }) => {
  const sectionConfig = getSection(section);
  const { user } = useAuth();
  const {
    categories,
    createCategory,
    updateCategory,
    deleteCategory,
    countActivitiesByCategory,
    loading,
    reload,
  } = useCategories(section);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [activityCounts, setActivityCounts] = useState({});
  const [message, setMessage] = useState("");
  const [showDuplicates, setShowDuplicates] = useState(false);
  const [duplicates, setDuplicates] = useState([]);
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    // Cargar conteo de actividades para cada categoría
    const loadCounts = async () => {
      const counts = {};
      for (const cat of categories) {
        counts[cat.id] = await countActivitiesByCategory(cat.id);
      }
      setActivityCounts(counts);
    };
    loadCounts();
  }, [categories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    const result = await createCategory(newCategoryName.trim());
    if (result.success) {
      setMessage("✅ Categoría creada");
      setNewCategoryName("");
    } else {
      setMessage("❌ " + result.error);
    }
    setTimeout(() => setMessage(""), 3000);
  };

  const handleUpdate = async (id) => {
    if (!editName.trim()) return;

    const result = await updateCategory(id, editName.trim());
    if (result.success) {
      setMessage("✅ Categoría actualizada");
      setEditingId(null);
    } else {
      setMessage("❌ " + result.error);
    }
    setTimeout(() => setMessage(""), 3000);
  };

  const handleDelete = async (id) => {
    const result = await deleteCategory(id);
    if (result.success) {
      setMessage(
        `✅ Categoría y ${result.deletedActivities} actividades eliminadas`
      );
      setDeleteConfirm(null);
    } else {
      setMessage("❌ " + result.error);
    }
    setTimeout(() => setMessage(""), 3000);
  };

  // ✅ DETECTAR DUPLICADOS
  const detectDuplicates = () => {
    setDetecting(true);

    const normalized = categories.map((cat) => ({
      ...cat,
      normalizedName: cat.name.toLowerCase().trim().replace(/\s+/g, " "),
    }));

    const duplicateGroups = {};

    normalized.forEach((cat, index) => {
      normalized.slice(index + 1).forEach((other) => {
        if (cat.normalizedName === other.normalizedName) {
          const key = cat.normalizedName;
          if (!duplicateGroups[key]) {
            duplicateGroups[key] = [cat];
          }
          if (!duplicateGroups[key].find((c) => c.id === other.id)) {
            duplicateGroups[key].push(other);
          }
        }
      });
    });

    const duplicatesList = Object.values(duplicateGroups).filter(
      (group) => group.length > 1
    );

    setDuplicates(duplicatesList);
    setShowDuplicates(true);
    setDetecting(false);

    if (duplicatesList.length === 0) {
      setMessage("✅ No se encontraron duplicados");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  // ✅ FUSIONAR DUPLICADOS
  const mergeDuplicates = async (keepId, deleteIds) => {
    if (!user) return;

    try {
      setMessage("⏳ Fusionando categorías...");

      const batch = writeBatch(db);

      // Actualizar todas las actividades de las categorías a eliminar
      for (const deleteId of deleteIds) {
        const activitiesQuery = query(
          collection(db, "activities"),
          where("userId", "==", user.uid),
          where("categoryId", "==", deleteId)
        );

        const snapshot = await getDocs(activitiesQuery);
        const keepCategory = categories.find((c) => c.id === keepId);

        snapshot.docs.forEach((activityDoc) => {
          batch.update(activityDoc.ref, {
            categoryId: keepId,
            categoryName: keepCategory.name,
          });
        });

        // Eliminar la categoría duplicada
        const categoryRef = doc(db, "categories", deleteId);
        batch.delete(categoryRef);
      }

      await batch.commit();
      await reload();

      setMessage(`✅ ${deleteIds.length} duplicados fusionados correctamente`);
      setShowDuplicates(false);
      setDuplicates([]);
    } catch (error) {
      setMessage("❌ Error al fusionar: " + error.message);
    }

    setTimeout(() => setMessage(""), 3000);
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-700">Cargando...</div>;
  }

  return (
    <div className="space-y-4">
      {message && (
        <div
          className={`p-3 rounded-lg ${
            message.includes("✅")
              ? "bg-green-100 text-green-800"
              : message.includes("⏳")
              ? "bg-blue-100 text-blue-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message}
        </div>
      )}

      {/* Botón detectar duplicados */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">
          Gestionar {sectionConfig.categoryLabel}s
        </h3>
        <button
          onClick={detectDuplicates}
          disabled={detecting || categories.length === 0}
          className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:bg-gray-300 flex items-center gap-2"
        >
          🔍 Detectar Duplicados
        </button>
      </div>

      {/* Formulario crear nueva */}
      <form onSubmit={handleCreate} className="flex gap-2">
        <input
          type="text"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder={`Nueva ${sectionConfig.categoryLabel.toLowerCase()}`}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-900 focus:ring-2 focus:ring-purple-500"
        />
        <button
          type="submit"
          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
        >
          ➕ Crear
        </button>
      </form>

      {/* Lista de categorías */}
      <div className="space-y-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            {editingId === cat.id ? (
              <div className="flex gap-2 flex-1">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1 px-3 py-1 border rounded text-gray-900"
                />
                <button
                  onClick={() => handleUpdate(cat.id)}
                  className="px-3 py-1 bg-green-600 text-white rounded"
                >
                  ✓
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className="px-3 py-1 bg-gray-300 text-gray-700 rounded"
                >
                  ✗
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{cat.name}</div>
                  <div className="text-sm text-gray-600">
                    {activityCounts[cat.id] || 0} actividades
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingId(cat.id);
                      setEditName(cat.name);
                    }}
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    ✏️
                  </button>
                  {deleteConfirm === cat.id ? (
                    <>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded text-sm"
                      >
                        Confirmar
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-sm"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(cat.id)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
        {categories.length === 0 && (
          <p className="text-center text-gray-500 py-4">
            No hay categorías creadas todavía
          </p>
        )}
      </div>

      {/* Modal de duplicados */}
      {showDuplicates && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  🔍 Duplicados Encontrados
                </h2>
                <button
                  onClick={() => setShowDuplicates(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ✕
                </button>
              </div>

              {duplicates.length === 0 ? (
                <p className="text-center py-8 text-gray-600">
                  ✅ No se encontraron categorías duplicadas
                </p>
              ) : (
                <div className="space-y-6">
                  <p className="text-gray-700">
                    Se encontraron <strong>{duplicates.length}</strong> grupos
                    de duplicados:
                  </p>

                  {duplicates.map((group, index) => (
                    <div
                      key={index}
                      className="border border-orange-200 rounded-lg p-4 bg-orange-50"
                    >
                      <h3 className="font-semibold text-gray-900 mb-3">
                        Grupo {index + 1}: "{group[0].normalizedName}"
                      </h3>
                      <div className="space-y-2">
                        {group.map((cat) => (
                          <div
                            key={cat.id}
                            className="flex justify-between items-center bg-white p-3 rounded"
                          >
                            <div>
                              <div className="font-medium text-gray-900">
                                {cat.name}
                              </div>
                              <div className="text-sm text-gray-600">
                                {activityCounts[cat.id] || 0} actividades
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 flex gap-2">
                        <button
                          onClick={() => {
                            // Mantener el que tiene más actividades
                            const sorted = [...group].sort(
                              (a, b) =>
                                (activityCounts[b.id] || 0) -
                                (activityCounts[a.id] || 0)
                            );
                            const keepId = sorted[0].id;
                            const deleteIds = sorted.slice(1).map((c) => c.id);
                            mergeDuplicates(keepId, deleteIds);
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          ✓ Fusionar (mantener el con más actividades)
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowDuplicates(false)}
                  className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManager;
