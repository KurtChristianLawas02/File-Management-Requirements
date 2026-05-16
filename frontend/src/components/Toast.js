import React from 'react';
import { FiCheckCircle, FiAlertCircle, FiAlertTriangle, FiInfo, FiX } from 'react-icons/fi';

const Toast = ({ type, message, onClose }) => {
  const colors = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800'
  };

  const icons = {
    success: <FiCheckCircle size={20} />,
    error: <FiAlertCircle size={20} />,
    warning: <FiAlertTriangle size={20} />,
    info: <FiInfo size={20} />
  };

  return (
    <div className={`border rounded-lg p-4 flex items-center justify-between ${colors[type]}`}>
      <div className="flex items-center space-x-3">
        {icons[type]}
        <p>{message}</p>
      </div>
      <button onClick={onClose} className="hover:opacity-70">
        <FiX size={18} />
      </button>
    </div>
  );
};

export default Toast;
