// src/components/DashboardCard.jsx
const DashboardCard = ({ title, value, subtitle, icon, color }) => {
  return (
    <div
      className={`bg-gradient-to-br ${color} rounded-xl shadow-lg p-6 text-white`}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <span className="text-3xl">{icon}</span>
      </div>
      <div className="text-3xl font-bold mb-2">{value}</div>
      {subtitle && <div className="text-sm opacity-90">{subtitle}</div>}
    </div>
  );
};

export default DashboardCard;
