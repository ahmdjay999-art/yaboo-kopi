
function StatCard({ title, value, description }) {
  return (
    <div className="stat-card">
      <span className="stat-title">{title}</span>
      <h2>{value}</h2>
      <span className="stat-description">{description}</span>
    </div>
  );
}

export default StatCard;
