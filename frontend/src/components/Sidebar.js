import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  FiHome,
  FiFile,
  FiCheckCircle,
  FiAlertCircle,
  FiSettings,
  FiUsers,
  FiChevronRight
} from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const adminMenuItems = [
    { icon: FiHome, label: 'Dashboard', path: '/admin/dashboard' },
    { icon: FiFile, label: 'Requirements', path: '/admin/requirements' },
    { icon: FiCheckCircle, label: 'Uploads', path: '/admin/uploads' },
    { icon: FiUsers, label: 'Users', path: '/admin/users' },
    { icon: FiAlertCircle, label: 'Status Report', path: '/admin/reports' }
  ];

  const userMenuItems = [
    { icon: FiHome, label: 'Dashboard', path: '/user/dashboard' },
    { icon: FiFile, label: 'My Requirements', path: '/user/requirements' },
    { icon: FiCheckCircle, label: 'My Uploads', path: '/user/uploads' },
    { icon: FiAlertCircle, label: 'Notifications', path: '/user/notifications' }
  ];

  const menuItems = user?.role === 'admin' ? adminMenuItems : userMenuItems;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-40"
          onClick={onClose}
        ></div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed md:static left-0 top-0 h-full w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white transition-transform duration-300 z-50 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-6">
          <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
            FMS
          </h2>
          <p className="text-xs text-gray-400 mt-1">File Management</p>
        </div>

        <nav className="mt-8 space-y-2 px-4">
          {menuItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition group ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`
              }
            >
              <item.icon size={20} />
              <span>{item.label}</span>
              <FiChevronRight className="ml-auto opacity-0 group-hover:opacity-100 transition" />
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-700">
          <NavLink
            to="/settings"
            onClick={onClose}
            className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-700 transition"
          >
            <FiSettings size={20} />
            <span>Settings</span>
          </NavLink>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
