import React from 'react';
import PageShell from '../components/PageShell';
import { useAuth } from '../hooks/useAuth';

const Settings = () => {
  const { user } = useAuth();

  return (
    <PageShell title="Settings">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Account</h3>
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-gray-500">Name</dt>
            <dd className="text-sm font-medium text-gray-900">
              {user?.first_name} {user?.last_name}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Email</dt>
            <dd className="text-sm font-medium text-gray-900">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Role</dt>
            <dd className="text-sm font-medium text-gray-900 capitalize">{user?.role}</dd>
          </div>
          <div>
            <dt className="text-sm text-gray-500">Department</dt>
            <dd className="text-sm font-medium text-gray-900">{user?.department || 'Not set'}</dd>
          </div>
        </dl>
      </div>
    </PageShell>
  );
};

export default Settings;
