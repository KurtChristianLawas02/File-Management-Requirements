import React, { useEffect, useState } from 'react';
import PageShell from '../components/PageShell';
import { requirementService } from '../services/apiService';
import toast from 'react-hot-toast';

const AdminRequirements = () => {
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequirements = async () => {
      try {
        const response = await requirementService.getAllRequirements();
        setRequirements(response.data.data || []);
      } catch (error) {
        toast.error('Failed to load requirements');
      } finally {
        setLoading(false);
      }
    };

    fetchRequirements();
  }, []);

  return (
    <PageShell title="Requirements">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Title</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Priority</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Assigned To</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Deadline</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Submissions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {!loading && requirements.length > 0 ? (
              requirements.map((requirement) => (
                <tr key={requirement.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">{requirement.title}</p>
                    <p className="text-sm text-gray-600">{requirement.description}</p>
                  </td>
                  <td className="px-6 py-4 text-sm capitalize text-gray-900">{requirement.priority}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {requirement.assignedUser
                      ? `${requirement.assignedUser.first_name} ${requirement.assignedUser.last_name}`
                      : 'All users'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {new Date(requirement.deadline).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{requirement.uploads?.length || 0}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center text-gray-600">
                  {loading ? 'Loading requirements...' : 'No requirements found'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
};

export default AdminRequirements;
