import React from 'react';
import { FiMenu, FiBell, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../hooks/useAuth';

const Header = ({ onMenuToggle, notifications = 0 }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-4">
          <button
            onClick={onMenuToggle}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <FiMenu size={24} />
          </button>
          <div className="hidden sm:block">
            <h1 className="text-2xl font-bold text-gray-900">
              File Management System
            </h1>
          </div>
        </div>

        <div className="flex items-center space-x-6">
          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition">
            <FiBell size={24} />
            {notifications > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {notifications}
              </span>
            )}
          </button>

          <div className="flex items-center space-x-3 border-l border-gray-200 pl-6">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-900">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
              title="Logout"
            >
              <FiLogOut size={20} className="text-red-500" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
