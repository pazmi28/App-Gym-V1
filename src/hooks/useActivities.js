// src/hooks/useActivities.js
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
  limit as limitQuery,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { useAuth } from "./useAuth";

export const useActivities = (section, categoryFilter = null) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  // Cargar actividades
  const loadActivities = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // ✅ Query SIN orderBy (se ordenará en JavaScript)
      let q = query(
        collection(db, "activities"),
        where("userId", "==", user.uid),
        where("section", "==", section)
      );

      if (categoryFilter) {
        q = query(
          collection(db, "activities"),
          where("userId", "==", user.uid),
          where("section", "==", section),
          where("categoryId", "==", categoryFilter)
        );
      }

      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // ✅ Ordenar en JavaScript por fecha descendente
      const sortedData = data.sort((a, b) => {
        return new Date(b.date) - new Date(a.date);
      });

      setActivities(sortedData);
      setError(null);
    } catch (err) {
      console.error("Error loading activities:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, [user, section, categoryFilter]);

  // Crear actividad
  const createActivity = async (categoryId, categoryName, date, data) => {
    if (!user) return { success: false, error: "No user logged in" };

    try {
      const docRef = await addDoc(collection(db, "activities"), {
        userId: user.uid,
        section,
        categoryId,
        categoryName,
        date,
        data,
        createdAt: serverTimestamp(),
      });

      await loadActivities();
      return { success: true, id: docRef.id };
    } catch (err) {
      console.error("Error creating activity:", err);
      return { success: false, error: err.message };
    }
  };

  // Actualizar actividad
  const updateActivity = async (activityId, updates) => {
    if (!user) return { success: false, error: "No user logged in" };

    try {
      const activityRef = doc(db, "activities", activityId);
      await updateDoc(activityRef, updates);

      await loadActivities();
      return { success: true };
    } catch (err) {
      console.error("Error updating activity:", err);
      return { success: false, error: err.message };
    }
  };

  // Eliminar actividad
  const deleteActivity = async (activityId) => {
    if (!user) return { success: false, error: "No user logged in" };

    try {
      await deleteDoc(doc(db, "activities", activityId));
      await loadActivities();
      return { success: true };
    } catch (err) {
      console.error("Error deleting activity:", err);
      return { success: false, error: err.message };
    }
  };

  // Obtener últimas N actividades
  const getRecentActivities = async (limitCount = 5) => {
    if (!user) return [];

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

      // Ordenar y limitar en JavaScript
      return data
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, limitCount);
    } catch (err) {
      console.error("Error getting recent activities:", err);
      return [];
    }
  };

  // Obtener estadísticas
  const getStats = () => {
    if (activities.length === 0) return null;

    const totalActivities = activities.length;
    const uniqueCategories = new Set(activities.map((a) => a.categoryId)).size;

    // Obtener fecha más reciente
    const mostRecent = activities[0]?.date;

    return {
      total: totalActivities,
      uniqueCategories,
      mostRecent,
    };
  };

  return {
    activities,
    loading,
    error,
    createActivity,
    updateActivity,
    deleteActivity,
    getRecentActivities,
    getStats,
    reload: loadActivities,
  };
};
