import React, { useEffect, useState } from 'react';
import PageShell from '../components/PageShell';
import { dashboardService, requirementService } from '../services/apiService';
import toast from 'react-hot-toast';

const getDefaultDeadline = () => {
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 7);
  return deadline.toISOString().slice(0, 10);
};

const parseRequirementTitles = (value) => {
  const quotedTitles = [...value.matchAll(/"([^"]+)"|'([^']+)'/g)]
    .map((match) => (match[1] || match[2]).trim())
    .filter(Boolean);

  if (quotedTitles.length > 0) {
    return quotedTitles;
  }

  return value
    .split(/[\n,]+/)
    .map((title) => title.trim())
    .filter(Boolean);
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    titles: '',
    description: '',
    priority: 'required',
    deadline: getDefaultDeadline(),
    allowed_file_types: 'pdf,docx,jpg,jpeg,png,doc'
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await dashboardService.getUserCompletionStatus();
      setUsers(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openAddRequirement = (user) => {
    setSelectedUser(user);
    setFormData({
      titles: '',
      description: '',
      priority: 'required',
      deadline: getDefaultDeadline(),
      allowed_file_types: 'pdf,docx,jpg,jpeg,png,doc'
    });
  };

  const closeAddRequirement = () => {
    setSelectedUser(null);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const titles = parseRequirementTitles(formData.titles);

    if (!selectedUser || titles.length === 0) {
      toast.error('Add at least one requirement');
      return;
    }

    try {
      setSaving(true);

      for (const title of titles) {
        await requirementService.createUserRequirement(selectedUser.userId, {
          title,
          description: formData.description.trim() || `${title} document requirement`,
          priority: formData.priority,
          deadline: `${formData.deadline}T23:59:59`,
          allowed_file_types: formData.allowed_file_types,
          max_file_size: 10485760,
          is_multi_file: false
        });
      }

      toast.success('Requirement assigned');
      closeAddRequirement();
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign requirement');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageShell title="Users">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Email</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Requirements</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Completed</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {!loading && users.length > 0 ? (
              users.map((user) => (
                <tr key={user.userId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{user.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{user.totalRequirements}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{user.completedCount}</td>
                  <td className="px-6 py-4 text-sm capitalize text-gray-900">
                    {user.status} ({user.completionPercentage}%)
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => openAddRequirement(user)}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition"
                    >
                      Add Requirement
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-600">
                  {loading ? 'Loading users...' : 'No users found'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-lg w-full mx-4">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">
                Add Requirement for {selectedUser.name}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Requirement Name
                </label>
                <textarea
                  name="titles"
                  value={formData.titles}
                  onChange={handleChange}
                  placeholder="SSS, NBI Clearance"
                  rows="3"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="required">Required</option>
                    <option value="urgent">Urgent</option>
                    <option value="optional">Optional</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deadline
                  </label>
                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Allowed File Types
                </label>
                <input
                  type="text"
                  name="allowed_file_types"
                  value={formData.allowed_file_types}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={closeAddRequirement}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Requirement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PageShell>
  );
};

export default AdminUsers;
