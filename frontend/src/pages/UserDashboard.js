import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import FileUploadModal from '../components/FileUploadModal';
import { FiFileText, FiCheckCircle, FiAlertCircle, FiClock, FiUploadCloud } from 'react-icons/fi';
import { dashboardService, uploadService } from '../services/apiService';
import toast from 'react-hot-toast';

const UserDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRequirement, setSelectedRequirement] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await dashboardService.getUserDashboard();
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getRequirementStatus = (requirement) => {
    if (requirement.uploads?.some((upload) => upload.status === 'approved')) return 'approved';
    if (requirement.uploads?.some((upload) => upload.status === 'submitted')) return 'submitted';
    if (requirement.uploads?.some((upload) => upload.status === 'rejected')) return 'rejected';
    return 'Not Submitted';
  };

  const handleUpload = async (file) => {
    if (!selectedRequirement) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('requirementId', selectedRequirement.id);

      await uploadService.uploadFile(formData);
      toast.success('File uploaded successfully');
      setSelectedRequirement(null);
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />

        <main className="flex-1 overflow-auto p-6">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">My Dashboard</h2>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                icon={FiFileText}
                label="Total Requirements"
                value={dashboardData?.stats?.totalRequirements || 0}
                color="blue"
              />
              <StatCard
                icon={FiCheckCircle}
                label="Completed"
                value={dashboardData?.stats?.approvedCount || 0}
                color="green"
              />
              <StatCard
                icon={FiAlertCircle}
                label="Rejected"
                value={dashboardData?.stats?.rejectedCount || 0}
                color="red"
              />
              <StatCard
                icon={FiClock}
                label="Pending"
                value={dashboardData?.stats?.pendingCount || 0}
                color="yellow"
              />
            </div>

            {/* Assigned Requirements */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">My Requirements</h3>
              <div className="space-y-3">
                {dashboardData?.requirements?.length > 0 ? (
                  dashboardData.requirements.map((requirement) => {
                    const status = getRequirementStatus(requirement);

                    return (
                      <div
                        key={requirement.id}
                        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border border-gray-200 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{requirement.title}</p>
                          <p className="text-sm text-gray-600 mt-1">{requirement.description}</p>
                          <div className="flex flex-wrap items-center gap-3 mt-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(status)}`}>
                              {status}
                            </span>
                            <span className="text-sm text-gray-600">
                              Due: {new Date(requirement.deadline).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => setSelectedRequirement(requirement)}
                          disabled={status === 'approved' || status === 'submitted'}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <FiUploadCloud size={18} />
                          <span>
                            {status === 'approved'
                              ? 'Approved'
                              : status === 'submitted'
                              ? 'Pending Approval'
                              : 'Upload'}
                          </span>
                        </button>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-gray-600">No requirements assigned</p>
                )}
              </div>
            </div>

            {/* Completion Progress */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Overall Completion</h3>
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Progress</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {dashboardData?.stats?.completionPercentage || 0}%
                  </span>
                </div>
                <ProgressBar percentage={dashboardData?.stats?.completionPercentage || 0} />
              </div>
            </div>

            {/* Upcoming Deadlines */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Upcoming Deadlines</h3>
              <div className="space-y-3">
                {dashboardData?.upcomingDeadlines?.length > 0 ? (
                  dashboardData.upcomingDeadlines.map((requirement) => (
                    <div
                      key={requirement.id}
                      className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{requirement.title}</p>
                        <p className="text-sm text-gray-600">
                          Due: {new Date(requirement.deadline).toLocaleDateString()}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        requirement.priority === 'urgent'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {requirement.priority}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">No upcoming deadlines</p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      <FileUploadModal
        isOpen={Boolean(selectedRequirement)}
        onClose={() => setSelectedRequirement(null)}
        onUpload={handleUpload}
        loading={uploading}
      />
    </div>
  );
};

export default UserDashboard;
