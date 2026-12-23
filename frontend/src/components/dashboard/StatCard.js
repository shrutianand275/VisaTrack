import React from "react";

const StatCard = ({ title, value, description, icon: Icon, color }) => {
  return (
    <div className={`stat-card stat-${color}`}>
      <div className="stat-card-top">
        <div className={`stat-icon ${color}`}>
          <Icon size={23} strokeWidth={2} />
        </div>

        <span className="stat-label">{title}</span>
      </div>

      <div className="stat-value">{value}</div>

      <p className="stat-description">{description}</p>
    </div>
  );
};

export default StatCard;