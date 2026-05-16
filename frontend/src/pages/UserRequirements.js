import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import FileUploadModal from '../components/FileUploadModal';
import { FiUploadCloud } from 'react-icons/fi';
import { requirementService, uploadService } from '../services/apiService';
import toast from 'react-hot-toast';

const UserRequirements = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedRequirement, setSelectedRequirement] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchRequirements();
  }, []);

  const fetchRequirements = async () => {
    try {
      setLoading(true);
      const response = await requirementService.getUserRequirements();
      setRequirements(response.data.data);
    } catch (error) {
      console.error('Failed to fetch requirements:', error);
      toast.error('Failed to load requirements');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadClick = (requirement) => {
    setSelectedRequirement(requirement);
    setUploadModalOpen(true);
  };

  const handleUploadFile = async (file) => {
    if (!selectedRequirement) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append('file', file);
      formData.append('requirementId', selectedRequirement.id);

      await uploadService.uploadFile(formData);
      toast.success('File uploaded successfully!');
      setUploadModalOpen(false);
      setSelectedRequirement(null);
      fetchRequirements();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Upload failed';
      toast.error(errorMessage);
    } finally {
      setUploading(false);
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
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRequirementStatus = (requirement) => {
    if (requirement.uploads?.some((upload) => upload.status === 'approved')) return 'approved';
    if (requirement.uploads?.some((upload) => upload.status === 'submitted')) return 'submitted';
    if (requirement.uploads?.some((upload) => upload.status === 'rejected')) return 'rejected';
    return null;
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
            <h2 className="text-3xl font-bold text-gray-900 mb-8">My Requirements</h2>

            <div className="space-y-4">
              {requirements.length > 0 ? (
                requirements.map((requirement) => {
                  const status = getRequirementStatus(requirement);
                  const uploadLocked = status === 'approved' || status === 'submitted';

                  return (
                    <div
                      key={requirement.id}
                      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-gray-900">{requirement.title}</h3>
                          <p className="text-gray-600 mt-2">{requirement.description}</p>

                          <div className="flex flex-wrap items-center gap-4 mt-4">
                            <div>
                              <p className="text-xs text-gray-500">Priority</p>
                              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize mt-1 ${
                                requirement.priority === 'urgent'
                                  ? 'bg-red-100 text-red-800'
                                  : requirement.priority === 'optional'
                                  ? 'bg-gray-100 text-gray-800'
                                  : 'bg-blue-100 text-blue-800'
                              }`}>
                                {requirement.priority}
                              </span>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">Deadline</p>
                              <p className="text-sm font-medium text-gray-900 mt-1">
                                {new Date(requirement.deadline).toLocaleDateString()}
                              </p>
                            </div>

                            <div>
                              <p className="text-xs text-gray-500">Status</p>
                              {status ? (
                                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${
                                  getStatusColor(status)
                                }`}>
                                  {status}
                                </span>
                              ) : (
                                <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 mt-1">
                                  Not Submitted
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => handleUploadClick(requirement)}
                          disabled={uploadLocked}
                          className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-600">No requirements found</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <FileUploadModal
        isOpen={uploadModalOpen}
        onClose={() => {
          setUploadModalOpen(false);
          setSelectedRequirement(null);
        }}
        onUpload={handleUploadFile}
        loading={uploading}
      />
    </div>
  );
};

export default UserRequirements;
