// src/utils/export.js

/**
 * Exportar datos a JSON
 */
export const exportToJSON = (data, filename = "backup") => {
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}_${new Date().toISOString().split("T")[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Exportar datos a CSV
 */
export const exportToCSV = (data, filename = "export", section) => {
  if (!data || data.length === 0) {
    alert("No hay datos para exportar");
    return;
  }

  // Encabezados base
  const headers = ["Fecha", "Categoría"];

  // Añadir campos específicos según la sección
  const firstItem = data[0];
  if (firstItem.data) {
    Object.keys(firstItem.data).forEach((key) => {
      headers.push(key.charAt(0).toUpperCase() + key.slice(1));
    });
  }

  // Crear filas
  const rows = data.map((item) => {
    const row = [item.date, item.categoryName];
    if (item.data) {
      Object.values(item.data).forEach((value) => {
        row.push(value || "");
      });
    }
    return row;
  });

  // Combinar encabezados y filas
  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.join(",")),
  ].join("\n");

  // Crear y descargar archivo
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}_${section}_${
    new Date().toISOString().split("T")[0]
  }.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Importar desde JSON
 */
export const importFromJSON = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(data);
      } catch (error) {
        reject(new Error("Archivo JSON inválido"));
      }
    };

    reader.onerror = () => {
      reject(new Error("Error al leer el archivo"));
    };

    reader.readAsText(file);
  });
};

/**
 * Importar desde CSV
 */
export const importFromCSV = (file, section) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split("\n").filter((line) => line.trim());

        if (lines.length < 2) {
          reject(new Error("El archivo CSV está vacío"));
          return;
        }

        const headers = lines[0].split(",").map((h) => h.trim());
        const data = [];

        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(",").map((v) => v.trim());
          const item = {
            date: values[0],
            categoryName: values[1],
            section,
            data: {},
          };

          // Mapear campos adicionales
          for (let j = 2; j < headers.length; j++) {
            const fieldName = headers[j].toLowerCase();
            const value = values[j];

            // Convertir a número si es posible
            item.data[fieldName] = isNaN(value) ? value : parseFloat(value);
          }

          data.push(item);
        }

        resolve(data);
      } catch (error) {
        reject(new Error("Error al procesar el archivo CSV"));
      }
    };

    reader.onerror = () => {
      reject(new Error("Error al leer el archivo"));
    };

    reader.readAsText(file);
  });
};

/**
 * Formatear fecha para mostrar
 */
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

/**
 * Formatear fecha para input
 */
export const formatDateForInput = (date = new Date()) => {
  return date.toISOString().split("T")[0];
};
