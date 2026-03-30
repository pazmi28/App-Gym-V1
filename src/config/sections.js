// src/config/sections.js

/**
 * Configuración central de todas las secciones de la app
 * Para añadir una nueva sección, simplemente añade un nuevo objeto aquí
 */

export const SECTIONS = {
  gym: {
    id: "gym",
    name: "Gym",
    icon: "🏋️",
    emoji: "💪",
    color: "from-purple-500 to-indigo-600",
    categoryLabel: "Máquina",
    fields: [
      {
        name: "weight",
        label: "Peso (kg)",
        type: "number",
        placeholder: "0.00",
        step: "0.5",
        min: "0",
      },
      {
        name: "series",
        label: "Series",
        type: "number",
        placeholder: "0",
        min: "1",
      },
      {
        name: "reps",
        label: "Repeticiones",
        type: "number",
        placeholder: "0",
        min: "1",
      },
    ],
    graphConfig: {
      primaryMetric: "weight",
      primaryLabel: "Peso (kg)",
      secondaryMetric: "volume", // weight * series * reps
      secondaryLabel: "Volumen total",
    },
  },

  piscina: {
    id: "piscina",
    name: "Piscina",
    icon: "🏊",
    emoji: "🏊‍♂️",
    color: "from-blue-500 to-cyan-600",
    categoryLabel: "Actividad Piscina",
    fields: [
      {
        name: "laps",
        label: "Número de largos",
        type: "number",
        placeholder: "0",
        min: "1",
      },
    ],
    graphConfig: {
      primaryMetric: "laps",
      primaryLabel: "Largos",
      secondaryMetric: "laps",
      secondaryLabel: "Total de largos",
    },
  },

  spa: {
    id: "spa",
    name: "Spa",
    icon: "💆",
    emoji: "🧖",
    color: "from-pink-500 to-rose-600",
    categoryLabel: "Actividad Spa",
    fields: [
      {
        name: "duration",
        label: "Duración (minutos)",
        type: "number",
        placeholder: "0",
        min: "1",
      },
    ],
    graphConfig: {
      primaryMetric: "duration",
      primaryLabel: "Duración (min)",
      secondaryMetric: "duration",
      secondaryLabel: "Total minutos",
    },
  },

  // EJEMPLO PARA FUTURAS SECCIONES:
  // clase_dirigida: {
  //   id: 'clase_dirigida',
  //   name: 'Clase Dirigida',
  //   icon: '🧘',
  //   emoji: '🤸',
  //   color: 'from-green-500 to-emerald-600',
  //   categoryLabel: 'Tipo de Clase',
  //   fields: [
  //     {
  //       name: 'className',
  //       label: 'Nombre de la clase',
  //       type: 'text',
  //       placeholder: 'Ej: Yoga, Pilates, Spinning'
  //     },
  //     {
  //       name: 'instructor',
  //       label: 'Instructor',
  //       type: 'text',
  //       placeholder: 'Nombre del instructor'
  //     },
  //     {
  //       name: 'duration',
  //       label: 'Duración (minutos)',
  //       type: 'number',
  //       placeholder: '60',
  //       min: '1'
  //     },
  //     {
  //       name: 'intensity',
  //       label: 'Intensidad',
  //       type: 'select',
  //       options: ['Baja', 'Media', 'Alta']
  //     }
  //   ],
  //   graphConfig: {
  //     primaryMetric: 'duration',
  //     primaryLabel: 'Duración (min)',
  //     secondaryMetric: 'duration',
  //     secondaryLabel: 'Total minutos'
  //   }
  // }
};

/**
 * Obtener todas las secciones como array
 */
export const getSections = () => {
  return Object.values(SECTIONS);
};

/**
 * Obtener una sección por ID
 */
export const getSection = (sectionId) => {
  return SECTIONS[sectionId];
};

/**
 * Verificar si una sección existe
 */
export const sectionExists = (sectionId) => {
  return sectionId in SECTIONS;
};

/**
 * Calcular volumen para gym (peso * series * reps)
 */
export const calculateVolume = (data, section) => {
  if (section === "gym" && data.weight && data.series && data.reps) {
    return data.weight * data.series * data.reps;
  }
  return 0;
};

/**
 * Formatear datos para mostrar
 */
export const formatActivityData = (activity) => {
  const section = getSection(activity.section);
  if (!section) return "";

  const parts = [];

  section.fields.forEach((field) => {
    const value = activity.data?.[field.name];
    if (value !== undefined && value !== null && value !== "") {
      parts.push(`${field.label}: ${value}`);
    }
  });

  return parts.join(" | ");
};
