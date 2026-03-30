// src/hooks/useCategories.js
import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "./useAuth";

export const useCategories = (section) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  // Cargar categorías
  const loadCategories = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // ✅ Query SIN orderBy (se ordenará en JavaScript)
      const q = query(
        collection(db, "categories"),
        where("userId", "==", user.uid),
        where("section", "==", section)
      );

      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // ✅ Ordenar en JavaScript por nombre
      const sortedData = data.sort((a, b) =>
        a.name.localeCompare(b.name, "es", { sensitivity: "base" })
      );

      setCategories(sortedData);
      setError(null);
    } catch (err) {
      console.error("Error loading categories:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [user, section]);

  // Crear categoría
  const createCategory = async (name) => {
    if (!user) return { success: false, error: "No user logged in" };

    try {
      // Verificar si ya existe
      const exists = categories.some(
        (cat) => cat.name.toLowerCase() === name.toLowerCase()
      );

      if (exists) {
        return { success: false, error: "Esta categoría ya existe" };
      }

      const docRef = await addDoc(collection(db, "categories"), {
        userId: user.uid,
        section,
        name,
        createdAt: serverTimestamp(),
      });

      await loadCategories();
      return { success: true, id: docRef.id };
    } catch (err) {
      console.error("Error creating category:", err);
      return { success: false, error: err.message };
    }
  };

  // Actualizar categoría (cambiar nombre)
  const updateCategory = async (categoryId, newName) => {
    if (!user) return { success: false, error: "No user logged in" };

    try {
      const batch = writeBatch(db);

      // Actualizar la categoría
      const categoryRef = doc(db, "categories", categoryId);
      batch.update(categoryRef, { name: newName });

      // Actualizar todas las actividades asociadas
      const activitiesQuery = query(
        collection(db, "activities"),
        where("userId", "==", user.uid),
        where("categoryId", "==", categoryId)
      );

      const activitiesSnapshot = await getDocs(activitiesQuery);
      activitiesSnapshot.docs.forEach((activityDoc) => {
        batch.update(activityDoc.ref, { categoryName: newName });
      });

      await batch.commit();
      await loadCategories();

      return { success: true };
    } catch (err) {
      console.error("Error updating category:", err);
      return { success: false, error: err.message };
    }
  };

  // Eliminar categoría con cascada
  const deleteCategory = async (categoryId) => {
    if (!user) return { success: false, error: "No user logged in" };

    try {
      const batch = writeBatch(db);

      // Eliminar todas las actividades asociadas
      const activitiesQuery = query(
        collection(db, "activities"),
        where("userId", "==", user.uid),
        where("categoryId", "==", categoryId)
      );

      const activitiesSnapshot = await getDocs(activitiesQuery);
      const activitiesCount = activitiesSnapshot.size;

      activitiesSnapshot.docs.forEach((activityDoc) => {
        batch.delete(activityDoc.ref);
      });

      // Eliminar la categoría
      const categoryRef = doc(db, "categories", categoryId);
      batch.delete(categoryRef);

      await batch.commit();
      await loadCategories();

      return { success: true, deletedActivities: activitiesCount };
    } catch (err) {
      console.error("Error deleting category:", err);
      return { success: false, error: err.message };
    }
  };

  // Contar actividades por categoría
  const countActivitiesByCategory = async (categoryId) => {
    if (!user) return 0;

    try {
      const q = query(
        collection(db, "activities"),
        where("userId", "==", user.uid),
        where("categoryId", "==", categoryId)
      );

      const snapshot = await getDocs(q);
      return snapshot.size;
    } catch (err) {
      console.error("Error counting activities:", err);
      return 0;
    }
  };

  return {
    categories,
    loading,
    error,
    createCategory,
    updateCategory,
    deleteCategory,
    countActivitiesByCategory,
    reload: loadCategories,
  };
};
