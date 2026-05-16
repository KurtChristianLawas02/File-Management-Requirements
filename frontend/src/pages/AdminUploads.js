import React, { useEffect, useState } from 'react';
import PageShell from '../components/PageShell';
import { uploadService } from '../services/apiService';
import toast from 'react-hot-toast';

const AdminUploads = () => {
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUploads = async () => {
    try {
      setLoading(true);
      const response = await uploadService.getAllUploads();
      setUploads(response.data.data || []);
    } catch (error) {
      toast.error('Failed to load uploads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUploads();
  }, []);

  const handleApprove = async (uploadId) => {
    try {
      await uploadService.approveUpload(uploadId, {});
      toast.success('Upload approved');
      fetchUploads();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve upload');
    }
  };

  const handleReject = async (uploadId) => {
    const rejectionReason = window.prompt('Enter rejection reason');
    if (!rejectionReason) return;

    try {
      await uploadService.rejectUpload(uploadId, { rejectionReason });
      toast.success('Upload rejected');
      fetchUploads();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject upload');
    }
  };

  const handleView = async (uploadId) => {
    try {
      const response = await uploadService.downloadFile(uploadId);
      const fileUrl = window.URL.createObjectURL(response.data);
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => window.URL.revokeObjectURL(fileUrl), 60000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to open file');
    }
  };

  const formatSubmissionDate = (value) => {
    if (!value) return 'Not recorded';

    return new Date(value).toLocaleString([], {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  return (
    <PageShell title="Uploads">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">User</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Requirement</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">File</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Submitted</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
              <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {!loading && uploads.length > 0 ? (
              uploads.map((upload) => (
                <tr key={upload.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {upload.user?.first_name} {upload.user?.last_name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{upload.requirement?.title}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{upload.original_file_name}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {formatSubmissionDate(upload.submission_date)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                      getStatusColor(upload.status)
                    }`}>
                      {upload.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <button
                      onClick={() => handleView(upload.id)}
                      className="text-blue-600 hover:text-blue-900 font-medium mr-4"
                    >
                      View
                    </button>
                    {upload.status === 'submitted' && (
                      <>
                        <button
                          onClick={() => handleApprove(upload.id)}
                          className="text-green-600 hover:text-green-900 font-medium mr-4"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(upload.id)}
                          className="text-red-600 hover:text-red-900 font-medium"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-600">
                  {loading ? 'Loading uploads...' : 'No uploads found'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
};

export default AdminUploads;
