const API_BASE = '/api';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('mini_plm_token');
  const headers = {
    ...options.headers
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If sending JSON body and not FormData
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get('content-type');
  let data = null;

  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg = (data && data.error) ? data.error : `HTTP Error ${response.status}: ${response.statusText}`;
    throw new Error(errorMsg);
  }

  return data;
}

export const authApi = {
  login: (credentials) => apiFetch('/auth/login', { method: 'POST', body: credentials }),
  register: (userData) => apiFetch('/auth/register', { method: 'POST', body: userData }),
  getProfile: () => apiFetch('/auth/profile'),
  updateProfile: (data) => apiFetch('/auth/profile', { method: 'PUT', body: data }),
  changePassword: (data) => apiFetch('/auth/change-password', { method: 'PUT', body: data }),
  forgotPassword: (data) => apiFetch('/auth/forgot-password', { method: 'POST', body: data }),
  getUsers: () => apiFetch('/auth/users')
};

export const productApi = {
  getProducts: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/products?${query}`);
  },
  getProductById: (id) => apiFetch(`/products/${id}`),
  createProduct: (data) => apiFetch('/products', { method: 'POST', body: data }),
  updateProduct: (id, data) => apiFetch(`/products/${id}`, { method: 'PUT', body: data }),
  deleteProduct: (id) => apiFetch(`/products/${id}`, { method: 'DELETE' })
};

export const documentApi = {
  getDocuments: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/documents?${query}`);
  },
  getDocumentById: (id) => apiFetch(`/documents/${id}`),
  uploadDocument: (formData) => apiFetch('/documents/upload', { method: 'POST', body: formData }),
  replaceVersion: (id, formData) => apiFetch(`/documents/${id}/version`, { method: 'POST', body: formData }),
  restoreVersion: (id, versionId) => apiFetch(`/documents/${id}/restore/${versionId}`, { method: 'POST' }),
  deleteDocument: (id) => apiFetch(`/documents/${id}`, { method: 'DELETE' }),
  downloadUrl: (id, versionId) => `/api/documents/${id}/download${versionId ? `?version_id=${versionId}` : ''}`
};

export const bomApi = {
  getBOM: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/bom?${query}`);
  },
  createBOMItem: (data) => apiFetch('/bom', { method: 'POST', body: data }),
  updateBOMItem: (id, data) => apiFetch(`/bom/${id}`, { method: 'PUT', body: data }),
  deleteBOMItem: (id) => apiFetch(`/bom/${id}`, { method: 'DELETE' })
};

export const ecrApi = {
  getECRs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/ecr?${query}`);
  },
  getECRById: (id) => apiFetch(`/ecr/${id}`),
  createECR: (data) => apiFetch('/ecr', { method: 'POST', body: data }),
  reviewECR: (id, data) => apiFetch(`/ecr/${id}/review`, { method: 'PUT', body: data })
};

export const dashboardApi = {
  getMetrics: () => apiFetch('/dashboard/metrics')
};

export const logApi = {
  getLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiFetch(`/logs?${query}`);
  },
  globalSearch: (q) => apiFetch(`/logs/search?q=${encodeURIComponent(q)}`)
};

export const reportApi = {
  getReportData: (type) => apiFetch(`/reports/data?type=${type}`)
};

export const notificationApi = {
  getNotifications: () => apiFetch('/notifications'),
  markRead: (id) => apiFetch(`/notifications/${id}/read`, { method: 'PUT' })
};
