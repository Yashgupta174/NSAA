import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' }
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nsa_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally — fire a custom event so AuthContext can handle logout
// without a hard page reload that destroys React state.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    // Skip auto-logout for auth endpoints (login/signup failures are expected 401s)
    const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/signup');
    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('nsa_token');
      localStorage.removeItem('nsa_user');
      // Dispatch a custom event — App.tsx listens and resets screen to 'login'
      window.dispatchEvent(new CustomEvent('nsa:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth Endpoints ────────────────────────────────────────────────────────────
export const authAPI = {
  signup: (data: { name: string; email: string; password: string; role: string }) =>
    api.post('/auth/signup', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me')
};

// ─── Admin Endpoints ───────────────────────────────────────────────────────────
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  getLogs: () => api.get('/admin/logs'),
  approveUser: (userId: string) => api.post('/admin/approve-user', { userId }),
  rejectUser: (userId: string) => api.post('/admin/reject-user', { userId }),
  blockUser: (userId: string) => api.post('/admin/block-user', { userId }),
  unblockUser: (userId: string) => api.post('/admin/unblock-user', { userId })
};

// ─── Camera Endpoints ──────────────────────────────────────────────────────────
export const cameraAPI = {
  getCameras: () => api.get('/cameras'),
  addCamera: (data: { name: string; location: string; type: string; streamUrl?: string; assignedTo?: string[] }) =>
    api.post('/cameras', data),
  deleteCamera: (id: string) => api.delete(`/cameras/${id}`),
  assignCamera: (cameraId: string, userId: string) =>
    api.post('/cameras/assign', { cameraId, userId }),
  updateThreatLevel: (id: string, threatLevel: string) =>
    api.patch(`/cameras/${id}/threat`, { threatLevel })
};

// ─── Alert Endpoints ───────────────────────────────────────────────────────────
export const alertAPI = {
  getAlerts: (params?: { status?: string; type?: string }) =>
    api.get('/alerts', { params }),
  createAlert: (data: { type: string; message: string; cameraId?: string; cameraName?: string; severity?: string; confidence?: number }) =>
    api.post('/alerts', data),
  resolveAlert: (id: string) => api.patch(`/alerts/${id}/resolve`),
  deleteAlert: (id: string) => api.delete(`/alerts/${id}`)
};

// ─── Analysis Endpoints ───────────────────────────────────────────────────────
export const analysisAPI = {
  uploadVideo: (formData: FormData) =>
    api.post('/analysis/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAnalysis: (id: string) => api.get(`/analysis/${id}`),
  listAnalyses: () => api.get('/analysis')
};

// ─── Army Endpoints ────────────────────────────────────────────────────────────
export const armyAPI = {
  getDashboard: () => api.get('/army/dashboard'),
  getCameras: () => api.get('/army/cameras'),
  getAlerts: () => api.get('/army/alerts'),
  createAlert: (data: { type: string; message: string; cameraId?: string; zone?: string; severity?: string; confidence?: number }) =>
    api.post('/army/alert', data),
  uploadVideo: (formData: FormData) =>
    api.post('/army/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAnalysis: () => api.get('/army/analysis'),
};

// ─── Target Endpoints ──────────────────────────────────────────────────────────
export const targetAPI = {
  getTargets: () => api.get('/targets'),
  uploadTarget: (formData: FormData) =>
    api.post('/targets/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteTarget: (id: string) => api.delete(`/targets/${id}`)
};
