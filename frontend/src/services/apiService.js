import apiClient from './api';

export const authService = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  loginWithSupabase: (accessToken) => apiClient.post('/auth/supabase', { accessToken }),
  changePassword: (data) => apiClient.put('/auth/change-password', data),
  resetPassword: (data) => apiClient.post('/auth/reset-password', data)
};

export const requirementService = {
  getAllRequirements: (params) => apiClient.get('/requirements', { params }),
  getUserRequirements: () => apiClient.get('/requirements/my-requirements'),
  getRequirementDetails: (id) => apiClient.get(`/requirements/${id}`),
  createRequirement: (data) => apiClient.post('/requirements', data),
  createUserRequirement: (userId, data) => apiClient.post('/requirements', {
    ...data,
    assigned_to: userId
  }),
  updateRequirement: (id, data) => apiClient.put(`/requirements/${id}`, data),
  deleteRequirement: (id) => apiClient.delete(`/requirements/${id}`),
  getRequirementStats: () => apiClient.get('/requirements/stats/all')
};

export const uploadService = {
  uploadFile: (formData) => apiClient.post('/uploads/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getAllUploads: () => apiClient.get('/uploads/all'),
  getUserUploads: () => apiClient.get('/uploads/my-uploads'),
  getRequirementUploads: (id) => apiClient.get(`/uploads/requirement/${id}`),
  approveUpload: (id, data) => apiClient.put(`/uploads/${id}/approve`, data),
  rejectUpload: (id, data) => apiClient.put(`/uploads/${id}/reject`, data),
  downloadFile: (id) => apiClient.get(`/uploads/download/${id}`, { responseType: 'blob' }),
  deleteUpload: (id) => apiClient.delete(`/uploads/${id}`),
  getUploadStats: () => apiClient.get('/uploads/stats/all'),
  getUploadHistory: (id) => apiClient.get(`/uploads/history/${id}`)
};

export const dashboardService = {
  getAdminDashboard: () => apiClient.get('/dashboard/admin'),
  getUserDashboard: () => apiClient.get('/dashboard/user'),
  getUserCompletionStatus: () => apiClient.get('/dashboard/completion/all')
};
