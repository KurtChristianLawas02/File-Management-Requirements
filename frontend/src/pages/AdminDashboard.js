import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiEdit2,
  FiEye,
  FiFileText,
  FiPlus,
  FiSave,
  FiTrash2,
  FiUserPlus,
  FiUsers,
  FiX
} from 'react-icons/fi';
import { authService, dashboardService, requirementService, uploadService } from '../services/apiService';
import toast from 'react-hot-toast';

const getDefaultDeadline = () => {
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 7);
  return deadline.toISOString().slice(0, 10);
};

const getEmptyRequirementForm = () => ({
  title: '',
  description: '',
  priority: 'required',
  deadline: getDefaultDeadline(),
  assigned_to: '',
  allowed_file_types: 'pdf,docx,jpg,jpeg,png,doc',
  max_file_size_mb: 10,
  is_multi_file: false
});

const getEmptyUserForm = () => ({
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  confirm_password: '',
  phone: '',
  department: ''
});

const formatDate = (value, includeTime = false) => {
  if (!value) return 'Not set';

  return new Date(value).toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    ...(includeTime
      ? {
          hour: '2-digit',
          minute: '2-digit'
        }
      : {})
  });
};

const formatFileTypes = (fileTypes) => {
  if (Array.isArray(fileTypes)) return fileTypes.join(', ');
  return fileTypes || 'Not set';
};

const getPriorityClass = (priority) => {
  switch (priority) {
    case 'urgent':
      return 'bg-red-100 text-red-800';
    case 'optional':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-blue-100 text-blue-800';
  }
};

const getUploadStatusClass = (status) => {
  switch (status) {
    case 'approved':
      return 'bg-green-100 text-green-800';
    case 'rejected':
      return 'bg-red-100 text-red-800';
    case 'submitted':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [requirements, setRequirements] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalMode, setModalMode] = useState(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [selectedRequirement, setSelectedRequirement] = useState(null);
  const [formData, setFormData] = useState(getEmptyRequirementForm());
  const [userFormData, setUserFormData] = useState(getEmptyUserForm());
  const [userErrors, setUserErrors] = useState({});

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashboardResponse, requirementsResponse, usersResponse] = await Promise.all([
        dashboardService.getAdminDashboard(),
        requirementService.getAllRequirements(),
        dashboardService.getUserCompletionStatus()
      ]);

      setDashboardData(dashboardResponse.data.data);
      setRequirements(requirementsResponse.data.data || []);
      setUsers(usersResponse.data.data || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const openCreateModal = () => {
    setSelectedRequirement(null);
    setFormData(getEmptyRequirementForm());
    setModalMode('create');
  };

  const openViewModal = (requirement) => {
    setSelectedRequirement(requirement);
    setModalMode('view');
  };

  const openEditModal = (requirement) => {
    setSelectedRequirement(requirement);
    setFormData({
      title: requirement.title || '',
      description: requirement.description || '',
      priority: requirement.priority || 'required',
      deadline: requirement.deadline
        ? new Date(requirement.deadline).toISOString().slice(0, 10)
        : getDefaultDeadline(),
      assigned_to: requirement.assigned_to || requirement.assignedUser?.id || '',
      allowed_file_types: formatFileTypes(requirement.allowed_file_types),
      max_file_size_mb: Math.max(1, Math.round((requirement.max_file_size || 10485760) / 1048576)),
      is_multi_file: Boolean(requirement.is_multi_file)
    });
    setModalMode('edit');
  };

  const closeModal = () => {
    if (saving) return;
    setModalMode(null);
    setSelectedRequirement(null);
  };

  const openUserModal = () => {
    setUserFormData(getEmptyUserForm());
    setUserErrors({});
    setUserModalOpen(true);
  };

  const closeUserModal = () => {
    if (saving) return;
    setUserModalOpen(false);
    setUserErrors({});
  };

  const handleFormChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleUserFormChange = (event) => {
    const { name, value } = event.target;
    setUserFormData((current) => ({
      ...current,
      [name]: value
    }));

    if (userErrors[name] || userErrors.general) {
      setUserErrors((current) => ({
        ...current,
        [name]: '',
        general: ''
      }));
    }
  };

  const validateUserForm = () => {
    const nextErrors = {};

    if (!userFormData.first_name.trim()) nextErrors.first_name = 'First name is required';
    if (!userFormData.last_name.trim()) nextErrors.last_name = 'Last name is required';
    if (!userFormData.email.trim()) nextErrors.email = 'Email is required';
    if (!userFormData.password) nextErrors.password = 'Password is required';
    if (userFormData.password && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/.test(userFormData.password)) {
      nextErrors.password = 'Use at least 8 characters with uppercase, lowercase, and a number';
    }
    if (userFormData.password !== userFormData.confirm_password) {
      nextErrors.confirm_password = 'Passwords do not match';
    }

    return nextErrors;
  };

  const getRequirementPayload = () => ({
    title: formData.title.trim(),
    description: formData.description.trim(),
    priority: formData.priority,
    deadline: `${formData.deadline}T23:59:59`,
    assigned_to: formData.assigned_to || null,
    allowed_file_types: formData.allowed_file_types,
    max_file_size: Math.max(1, Number(formData.max_file_size_mb) || 10) * 1048576,
    is_multi_file: formData.is_multi_file
  });

  const handleRequirementSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      const payload = getRequirementPayload();

      if (modalMode === 'edit' && selectedRequirement) {
        await requirementService.updateRequirement(selectedRequirement.id, payload);
        toast.success('Requirement updated');
      } else {
        await requirementService.createRequirement(payload);
        toast.success('Requirement created');
      }

      closeModal();
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save requirement');
    } finally {
      setSaving(false);
    }
  };

  const handleUserSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = validateUserForm();
    if (Object.keys(nextErrors).length > 0) {
      setUserErrors(nextErrors);
      return;
    }

    try {
      setSaving(true);
      await authService.register({
        first_name: userFormData.first_name.trim(),
        last_name: userFormData.last_name.trim(),
        email: userFormData.email.trim(),
        password: userFormData.password,
        phone: userFormData.phone.trim(),
        department: userFormData.department.trim()
      });

      toast.success('User created in Supabase and the app');
      closeUserModal();
      fetchDashboardData();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to register user';
      toast.error(errorMessage);
      setUserErrors({ general: errorMessage });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRequirement = async (requirement) => {
    const confirmed = window.confirm(`Archive "${requirement.title}"?`);
    if (!confirmed) return;

    try {
      await requirementService.deleteRequirement(requirement.id);
      toast.success('Requirement archived');
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to archive requirement');
    }
  };

  const handleViewUpload = async (uploadId) => {
    try {
      const response = await uploadService.downloadFile(uploadId);
      const fileUrl = window.URL.createObjectURL(response.data);
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => window.URL.revokeObjectURL(fileUrl), 60000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to open file');
    }
  };

  const handleApproveUpload = async (uploadId) => {
    try {
      await uploadService.approveUpload(uploadId, {});
      toast.success('Upload approved');
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve upload');
    }
  };

  const handleRejectUpload = async (uploadId) => {
    const rejectionReason = window.prompt('Enter rejection reason');
    if (!rejectionReason) return;

    try {
      await uploadService.rejectUpload(uploadId, { rejectionReason });
      toast.success('Upload rejected');
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject upload');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const stats = dashboardData?.stats || {};
  const pendingReviews = dashboardData?.pendingReviews || [];
  const recentUploads = dashboardData?.recentUploads || [];

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Admin Dashboard</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Manage requirements, review submitted files, and track user progress.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={openUserModal}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium transition"
                >
                  <FiUserPlus size={18} />
                  Register User
                </button>
                <button
                  onClick={openCreateModal}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition"
                >
                  <FiPlus size={18} />
                  New Requirement
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
              <StatCard
                icon={FiUsers}
                label="Users"
                value={stats.totalUsers || 0}
                color="blue"
              />
              <StatCard
                icon={FiFileText}
                label="Active Requirements"
                value={stats.totalRequirements || 0}
                color="green"
              />
              <StatCard
                icon={FiClock}
                label="Pending Reviews"
                value={stats.pendingUploads || 0}
                color="yellow"
              />
              <StatCard
                icon={FiAlertCircle}
                label="Urgent Requirements"
                value={stats.urgentRequirements || 0}
                color="red"
              />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
              <section className="xl:col-span-2 bg-white rounded-lg shadow-md overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Requirement CRUD</h3>
                    <p className="text-sm text-gray-600">Create, view, edit, and archive requirements.</p>
                  </div>
                  <button
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium transition"
                  >
                    <FiPlus size={16} />
                    Add
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Requirement</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Assigned</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Deadline</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Submissions</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {requirements.length > 0 ? (
                        requirements.map((requirement) => (
                          <tr key={requirement.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <p className="text-sm font-medium text-gray-900">{requirement.title}</p>
                              <span className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium capitalize ${getPriorityClass(requirement.priority)}`}>
                                {requirement.priority}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {requirement.assignedUser
                                ? `${requirement.assignedUser.first_name} ${requirement.assignedUser.last_name}`
                                : 'All users'}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {formatDate(requirement.deadline)}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              {requirement.uploads?.length || 0}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => openViewModal(requirement)}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                  title="View requirement"
                                >
                                  <FiEye size={16} />
                                </button>
                                <button
                                  onClick={() => openEditModal(requirement)}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                  title="Edit requirement"
                                >
                                  <FiEdit2 size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteRequirement(requirement)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                  title="Archive requirement"
                                >
                                  <FiTrash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="px-6 py-8 text-center text-gray-600">
                            No active requirements found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h3 className="text-lg font-bold text-gray-900">Upload Activity</h3>
                  <p className="text-sm text-gray-600">Latest submitted files.</p>
                </div>

                <div className="divide-y divide-gray-200">
                  {recentUploads.length > 0 ? (
                    recentUploads.slice(0, 6).map((upload) => (
                      <div key={upload.id} className="p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {upload.user?.first_name} {upload.user?.last_name}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">{upload.requirement?.title}</p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getUploadStatusClass(upload.status)}`}>
                            {upload.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-3">
                          {formatDate(upload.submission_date, true)}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-sm text-gray-600">No upload activity yet</div>
                  )}
                </div>
              </section>
            </div>

            <section className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-900">Pending Reviews</h3>
                <p className="text-sm text-gray-600">View the file before approving or rejecting it.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">User</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Requirement</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">File</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Submitted</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {pendingReviews.length > 0 ? (
                      pendingReviews.map((review) => (
                        <tr key={review.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {review.user?.first_name} {review.user?.last_name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {review.requirement?.title}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {review.original_file_name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {formatDate(review.submission_date, true)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleViewUpload(review.id)}
                                className="inline-flex items-center gap-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg text-sm font-medium"
                              >
                                <FiEye size={16} />
                                View
                              </button>
                              <button
                                onClick={() => handleApproveUpload(review.id)}
                                className="inline-flex items-center gap-2 px-3 py-2 text-green-600 hover:bg-green-50 rounded-lg text-sm font-medium"
                              >
                                <FiCheckCircle size={16} />
                                Approve
                              </button>
                              <button
                                onClick={() => handleRejectUpload(review.id)}
                                className="inline-flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium"
                              >
                                <FiX size={16} />
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-8 text-center text-gray-600">
                          No pending reviews
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </main>
      </div>

      {modalMode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-full overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {modalMode === 'create' && 'Create Requirement'}
                  {modalMode === 'edit' && 'Edit Requirement'}
                  {modalMode === 'view' && 'Requirement Details'}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {modalMode === 'view'
                    ? 'Review the full requirement setup.'
                    : 'Set the document request users need to submit.'}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                title="Close"
              >
                <FiX size={20} />
              </button>
            </div>

            {modalMode === 'view' && selectedRequirement ? (
              <div className="p-6">
                <div className="space-y-5">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Title</p>
                    <p className="text-base text-gray-900 mt-1">{selectedRequirement.title}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Description</p>
                    <p className="text-sm text-gray-900 mt-1">{selectedRequirement.description}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Priority</p>
                      <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-medium capitalize ${getPriorityClass(selectedRequirement.priority)}`}>
                        {selectedRequirement.priority}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Deadline</p>
                      <p className="text-sm text-gray-900 mt-2">{formatDate(selectedRequirement.deadline)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Assigned To</p>
                      <p className="text-sm text-gray-900 mt-2">
                        {selectedRequirement.assignedUser
                          ? `${selectedRequirement.assignedUser.first_name} ${selectedRequirement.assignedUser.last_name}`
                          : 'All users'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Submissions</p>
                      <p className="text-sm text-gray-900 mt-2">
                        {selectedRequirement.uploads?.length || 0}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Allowed File Types</p>
                    <p className="text-sm text-gray-900 mt-1">
                      {formatFileTypes(selectedRequirement.allowed_file_types)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 pt-6 mt-6 border-t border-gray-200">
                  <button
                    onClick={closeModal}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => openEditModal(selectedRequirement)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    <FiEdit2 size={16} />
                    Edit Requirement
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRequirementSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Requirement Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleFormChange}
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
                    onChange={handleFormChange}
                    rows="3"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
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
                      onChange={handleFormChange}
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
                      onChange={handleFormChange}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assign To
                    </label>
                    <select
                      name="assigned_to"
                      value={formData.assigned_to}
                      onChange={handleFormChange}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All users</option>
                      {users.map((user) => (
                        <option key={user.userId} value={user.userId}>
                          {user.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Size MB
                    </label>
                    <input
                      type="number"
                      min="1"
                      name="max_file_size_mb"
                      value={formData.max_file_size_mb}
                      onChange={handleFormChange}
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
                    onChange={handleFormChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <label className="flex items-center gap-3 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    name="is_multi_file"
                    checked={formData.is_multi_file}
                    onChange={handleFormChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                  />
                  Allow multiple files for this requirement
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    <FiSave size={16} />
                    {saving ? 'Saving...' : 'Save Requirement'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {userModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-xl w-full max-h-full overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Add User</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Creates a confirmed Supabase login and the matching app account.
                </p>
              </div>
              <button
                onClick={closeUserModal}
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"
                title="Close"
              >
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleUserSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    value={userFormData.first_name}
                    onChange={handleUserFormChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {userErrors.first_name && (
                    <p className="text-sm text-red-600 mt-1">{userErrors.first_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    value={userFormData.last_name}
                    onChange={handleUserFormChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {userErrors.last_name && (
                    <p className="text-sm text-red-600 mt-1">{userErrors.last_name}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={userFormData.email}
                  onChange={handleUserFormChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {userErrors.email && (
                  <p className="text-sm text-red-600 mt-1">{userErrors.email}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={userFormData.phone}
                    onChange={handleUserFormChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    name="department"
                    value={userFormData.department}
                    onChange={handleUserFormChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={userFormData.password}
                    onChange={handleUserFormChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {userErrors.password && (
                    <p className="text-sm text-red-600 mt-1">{userErrors.password}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    name="confirm_password"
                    value={userFormData.confirm_password}
                    onChange={handleUserFormChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  {userErrors.confirm_password && (
                    <p className="text-sm text-red-600 mt-1">{userErrors.confirm_password}</p>
                  )}
                </div>
              </div>

              {userErrors.general && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">{userErrors.general}</p>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeUserModal}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                >
                  <FiUserPlus size={16} />
                  {saving ? 'Creating account...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
