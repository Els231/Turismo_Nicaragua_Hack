/* ========================================
   CLIENTE API CENTRALIZADO
   ======================================== */

const API_BASE_URL = 'http://localhost:8000/api';
const TIMEOUT = 30000;

/**
 * Realizar petición HTTP genérica
 */
async function apiCall(endpoint, options = {}) {
  const {
    method = 'GET',
    body = null,
    headers = {},
    timeout = TIMEOUT,
    requiresAuth = true
  } = options;

  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  };

  // Agregar token de autenticación si es requerido
  if (requiresAuth && window.Auth?.isAuthenticated?.()) {
    const authData = window.Auth.getAuthData();
    config.headers['Authorization'] = `Bearer ${authData.token}`;
  }

  // Agregar body si existe
  if (body) {
    config.body = JSON.stringify(body);
  }

  // Crear promesa con timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  config.signal = controller.signal;

  try {
    const response = await fetch(url, config);
    clearTimeout(timeoutId);

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Manejo de errores específicos
      if (response.status === 401) {
        window.Auth?.logout?.();
        throw new Error('Sesión expirada. Por favor inicia sesión nuevamente.');
      }
      throw new Error(data.message || `Error ${response.status}: ${response.statusText}`);
    }

    return { success: true, data };
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (error.name === 'AbortError') {
      return {
        success: false,
        error: 'La solicitud tardó demasiado tiempo. Intenta nuevamente.'
      };
    }

    console.error('[API] Error:', error.message);
    return { success: false, error: error.message };
  }
}

/**
 * GET
 */
function get(endpoint, options = {}) {
  return apiCall(endpoint, { ...options, method: 'GET' });
}

/**
 * POST
 */
function post(endpoint, body, options = {}) {
  return apiCall(endpoint, { ...options, method: 'POST', body });
}

/**
 * PUT
 */
function put(endpoint, body, options = {}) {
  return apiCall(endpoint, { ...options, method: 'PUT', body });
}

/**
 * PATCH
 */
function patch(endpoint, body, options = {}) {
  return apiCall(endpoint, { ...options, method: 'PATCH', body });
}

/**
 * DELETE
 */
function deleteRequest(endpoint, options = {}) {
  return apiCall(endpoint, { ...options, method: 'DELETE' });
}

/* ========================================
   ENDPOINTS ESPECÍFICOS
   ======================================== */

// Autenticación
const authAPI = {
  login: (email, password, role) =>
    post('/auth/login', { email, password, role }, { requiresAuth: false }),
  register: (userData) =>
    post('/auth/register', userData, { requiresAuth: false }),
  logout: () =>
    post('/auth/logout', {}),
  resetPassword: (email) =>
    post('/auth/reset-password', { email }, { requiresAuth: false })
};

// Destinos
const destinosAPI = {
  list: (filters = {}) =>
    get('/destinos', { params: new URLSearchParams(filters).toString() }),
  getById: (id) =>
    get(`/destinos/${id}`),
  create: (data) =>
    post('/destinos', data),
  update: (id, data) =>
    put(`/destinos/${id}`, data),
  delete: (id) =>
    deleteRequest(`/destinos/${id}`)
};

// Negocios
const negociosAPI = {
  list: (filters = {}) =>
    get('/negocios', { params: new URLSearchParams(filters).toString() }),
  getById: (id) =>
    get(`/negocios/${id}`),
  create: (data) =>
    post('/negocios', data),
  update: (id, data) =>
    put(`/negocios/${id}`, data),
  delete: (id) =>
    deleteRequest(`/negocios/${id}`)
};

// Servicios
const serviciosAPI = {
  list: (negocioId, filters = {}) =>
    get(`/negocios/${negocioId}/servicios`, { params: new URLSearchParams(filters).toString() }),
  getById: (negocioId, servicioId) =>
    get(`/negocios/${negocioId}/servicios/${servicioId}`),
  create: (negocioId, data) =>
    post(`/negocios/${negocioId}/servicios`, data),
  update: (negocioId, servicioId, data) =>
    put(`/negocios/${negocioId}/servicios/${servicioId}`, data),
  delete: (negocioId, servicioId) =>
    deleteRequest(`/negocios/${negocioId}/servicios/${servicioId}`)
};

// Reservas
const reservasAPI = {
  list: (filters = {}) =>
    get('/reservas', { params: new URLSearchParams(filters).toString() }),
  getById: (id) =>
    get(`/reservas/${id}`),
  create: (data) =>
    post('/reservas', data),
  update: (id, data) =>
    put(`/reservas/${id}`, data),
  cancel: (id) =>
    patch(`/reservas/${id}/cancel`, {}),
  delete: (id) =>
    deleteRequest(`/reservas/${id}`)
};

// Pagos
const pagosAPI = {
  list: (filters = {}) =>
    get('/pagos', { params: new URLSearchParams(filters).toString() }),
  getById: (id) =>
    get(`/pagos/${id}`),
  create: (data) =>
    post('/pagos', data),
  verify: (id) =>
    patch(`/pagos/${id}/verify`, {})
};

// Usuarios
const usuariosAPI = {
  getProfile: () =>
    get('/usuarios/profile'),
  updateProfile: (data) =>
    put('/usuarios/profile', data),
  list: (filters = {}) =>
    get('/usuarios', { params: new URLSearchParams(filters).toString() }),
  getById: (id) =>
    get(`/usuarios/${id}`),
  create: (data) =>
    post('/usuarios', data),
  update: (id, data) =>
    put(`/usuarios/${id}`, data),
  delete: (id) =>
    deleteRequest(`/usuarios/${id}`),
  changeRole: (id, role) =>
    patch(`/usuarios/${id}/role`, { role })
};

// Mensajes
const mensajesAPI = {
  list: (filters = {}) =>
    get('/mensajes', { params: new URLSearchParams(filters).toString() }),
  send: (data) =>
    post('/mensajes', data),
  markAsRead: (id) =>
    patch(`/mensajes/${id}/read`, {})
};

// Comentarios y Calificaciones
const comentariosAPI = {
  create: (data) =>
    post('/comentarios', data),
  list: (entityType, entityId) =>
    get(`/comentarios?type=${entityType}&entity_id=${entityId}`),
  delete: (id) =>
    deleteRequest(`/comentarios/${id}`)
};

// Favoritos
const favoritosAPI = {
  list: () =>
    get('/favoritos'),
  add: (entityType, entityId) =>
    post('/favoritos', { type: entityType, entity_id: entityId }),
  remove: (id) =>
    deleteRequest(`/favoritos/${id}`)
};

// Reportes
const reportesAPI = {
  usuarios: (filters = {}) =>
    get('/reportes/usuarios', { params: new URLSearchParams(filters).toString() }),
  reservas: (filters = {}) =>
    get('/reportes/reservas', { params: new URLSearchParams(filters).toString() }),
  ingresos: (filters = {}) =>
    get('/reportes/ingresos', { params: new URLSearchParams(filters).toString() })
};

// Exportar todas las APIs
window.API = {
  get,
  post,
  put,
  patch,
  delete: deleteRequest,
  auth: authAPI,
  destinos: destinosAPI,
  negocios: negociosAPI,
  servicios: serviciosAPI,
  reservas: reservasAPI,
  pagos: pagosAPI,
  usuarios: usuariosAPI,
  mensajes: mensajesAPI,
  comentarios: comentariosAPI,
  favoritos: favoritosAPI,
  reportes: reportesAPI
};
