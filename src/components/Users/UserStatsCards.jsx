import React from "react";
import {
    FaUsers,
    FaUserCheck,
    FaUserTimes,
    FaBuilding,
    FaUserShield,
    FaUserPlus
} from "react-icons/fa";

function UserStatsCards({ stats = {}, isLoading = false }) {
    const cards = [
        {
            title: "Total Accounts",
            value: stats.total_users ?? 0,
            icon: <FaUsers />,
            colorClass: "stat-blue",
            subtitle: "All system accounts",
        },
        {
            title: "Active Users",
            value: stats.active_users ?? 0,
            icon: <FaUserCheck />,
            colorClass: "stat-green",
            subtitle: `${stats.total_users ? Math.round(((stats.active_users || 0) / stats.total_users) * 100) : 0}% of total`,
        },
        {
            title: "Inactive / Suspended",
            value: (stats.inactive_users || 0) + (stats.suspended_users || 0),
            icon: <FaUserTimes />,
            colorClass: "stat-amber",
            subtitle: `${stats.inactive_users || 0} inactive, ${stats.suspended_users || 0} suspended`,
        },
        {
            title: "Departments",
            value: stats.departments_count ?? 0,
            icon: <FaBuilding />,
            colorClass: "stat-purple",
            subtitle: "Across organization",
        },
        {
            title: "Administrators",
            value: stats.admins_count ?? 0,
            icon: <FaUserShield />,
            colorClass: "stat-indigo",
            subtitle: "Full access rights",
        },
        {
            title: "New Joiners",
            value: stats.new_joiners_this_month ?? 0,
            icon: <FaUserPlus />,
            colorClass: "stat-teal",
            subtitle: "Joined this month",
        },
    ];

    return (
        <div className="stats-grid">
            {cards.map((card, index) => (
                <div key={index} className={`stat-card ${card.colorClass}`}>
                    <div className="stat-card-top">
                        <div className="stat-icon-container">{card.icon}</div>
                        <span className="stat-subtitle">{card.subtitle}</span>
                    </div>
                    <div className="stat-card-body">
                        <div className="stat-value">
                            {isLoading ? <span className="stat-skeleton" /> : card.value}
                        </div>
                        <h4 className="stat-title">{card.title}</h4>
                    </div>
                </div>
            ))}
        </div>
    );
}

export default UserStatsCards;
