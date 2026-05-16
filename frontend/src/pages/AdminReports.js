import React, { useEffect, useState } from 'react';
import PageShell from '../components/PageShell';
import StatCard from '../components/StatCard';
import { FiAlertCircle, FiCheckCircle, FiClock, FiFileText } from 'react-icons/fi';
import { dashboardService } from '../services/apiService';
import toast from 'react-hot-toast';

const AdminReports = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await dashboardService.getAdminDashboard();
        setReport(response.data.data);
      } catch (error) {
        toast.error('Failed to load report');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, []);

  const stats = report?.stats || {};

  return (
    <PageShell title="Status Report">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={FiFileText} label="Total Uploads" value={stats.totalUploads || 0} color="blue" />
        <StatCard icon={FiCheckCircle} label="Approved" value={stats.approvedUploads || 0} color="green" />
        <StatCard icon={FiAlertCircle} label="Rejected" value={stats.rejectedUploads || 0} color="red" />
        <StatCard icon={FiClock} label="Pending" value={stats.pendingUploads || 0} color="yellow" />
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Uploads</h3>
        <div className="space-y-3">
          {!loading && report?.recentUploads?.length > 0 ? (
            report.recentUploads.map((upload) => (
              <div key={upload.id} className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{upload.original_file_name}</p>
                  <p className="text-sm text-gray-600">
                    {upload.user?.first_name} {upload.user?.last_name} - {upload.requirement?.title}
                  </p>
                </div>
                <span className="text-sm capitalize text-gray-700">{upload.status}</span>
              </div>
            ))
          ) : (
            <p className="text-gray-600">{loading ? 'Loading report...' : 'No recent uploads'}</p>
          )}
        </div>
      </div>
    </PageShell>
  );
};

export default AdminReports;
