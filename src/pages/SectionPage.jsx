// src/pages/SectionPage.jsx
import { useState } from "react";
import Layout from "../components/Layout";
import ActivityForm from "../components/ActivityForm";
import ActivityHistory from "../components/ActivityHistory";

const SectionPage = ({ section }) => {
  // ✅ Estado para forzar recarga del historial
  const [refreshKey, setRefreshKey] = useState(0);

  // ✅ Función para forzar actualización
  const handleActivityCreated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <ActivityForm
          section={section}
          onActivityCreated={handleActivityCreated}
        />
        <ActivityHistory key={refreshKey} section={section} />
      </div>
    </Layout>
  );
};

export default SectionPage;
