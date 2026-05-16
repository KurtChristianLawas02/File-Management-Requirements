import React from 'react';

const StatCard = ({ icon: Icon, label, value, color = 'blue', trend }) => {
  const colorClasses = {
    blue: {
      border: 'border-blue-500',
      iconBg: 'bg-blue-100',
      iconText: 'text-blue-600'
    },
    green: {
      border: 'border-green-500',
      iconBg: 'bg-green-100',
      iconText: 'text-green-600'
    },
    red: {
      border: 'border-red-500',
      iconBg: 'bg-red-100',
      iconText: 'text-red-600'
    },
    yellow: {
      border: 'border-yellow-500',
      iconBg: 'bg-yellow-100',
      iconText: 'text-yellow-600'
    }
  };
  const classes = colorClasses[color] || colorClasses.blue;

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${classes.border}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          {trend && (
            <p className={`text-sm mt-2 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? '+' : ''}{trend}% from last week
            </p>
          )}
        </div>
        <div className={`p-4 rounded-full ${classes.iconBg}`}>
          <Icon size={24} className={classes.iconText} />
        </div>
      </div>
    </div>
  );
};

export default StatCard;
