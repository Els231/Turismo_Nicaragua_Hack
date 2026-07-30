/* ========================================
   SISTEMA DE AUTENTICACIÓN Y PERMISOS
   ======================================== */

const AUTH_STORAGE_KEY = 'pinolero_auth';
const ROLES = {
  TURISTA: 'turista',
  GUIA: 'guia',
  EMPRENDEDOR: 'emprendedor',
  ADMINISTRADOR: 'administrador'
};

const ROLE_PERMISSIONS = {
  [ROLES.TURISTA]: ['search', 'view_destinations', 'make_reservations', 'view_profile', 'manage_messages'],
  [ROLES.GUIA]: ['manage_profile', 'manage_availability', 'manage_events', 'view_reservations', 'view_income'],
  [ROLES.EMPRENDEDOR]: ['manage_business', 'manage_services', 'manage_reservations', 'manage_publications', 'view_income'],
  [ROLES.ADMINISTRADOR]: ['manage_users', 'manage_territory', 'manage_all_business', 'manage_all_services', 'manage_all_reservations', 'view_reports']
};

const ROLE_DASHBOARDS = {
  [ROLES.TURISTA]: '/pages/turista/dashboard.html',
  [ROLES.GUIA]: '/pages/guia/dashboard.html',
  [ROLES.EMPRENDEDOR]: '/pages/emprendedor/dashboard.html',
  [ROLES.ADMINISTRADOR]: '/pages/admin/dashboard.html'
};

/**
 * Obtener datos de autenticación del usuario actual
 */
function getAuthData() {
  const data = localStorage.getItem(AUTH_STORAGE_KEY);
  return data ? JSON.parse(data) : null;
}

/**
 * Guardar datos de autenticación
 */
function setAuthData(authData) {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
}

/**
 * Limpiar datos de autenticación (logout)
 */
function clearAuthData() {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

/**
 * Verificar si el usuario está autenticado
 */
function isAuthenticated() {
  const auth = getAuthData();
  return auth !== null && auth.token !== undefined;
}

/**
 * Obtener rol del usuario actual
 */
function getUserRole() {
  const auth = getAuthData();
  return auth?.role || null;
}

/**
 * Obtener ID del usuario actual
 */
function getUserId() {
  const auth = getAuthData();
  return auth?.id || null;
}

/**
 * Obtener información del usuario actual
 */
function getCurrentUser() {
  return getAuthData();
}

/**
 * Verificar si el usuario tiene un permiso específico
 */
function hasPermission(permission) {
  const role = getUserRole();
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) || false;
}

/**
 * Verificar si el usuario tiene un rol específico
 */
function hasRole(role) {
  return getUserRole() === role;
}

/**
 * Verificar si el usuario tiene al menos uno de los roles especificados
 */
function hasAnyRole(...roles) {
  const userRole = getUserRole();
  return roles.includes(userRole);
}

/**
 * Ejecutar login
 */
async function login(email, password, role) {
  try {
    // TODO: Reemplazar con llamada real a API
    // const response = await fetch('/api/auth/login', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ email, password, role })
    // });

    // Simulación para desarrollo
    const mockUsers = {
      turista: { id: 'user_1', name: 'Juan Turista', email, role: ROLES.TURISTA, token: 'mock_token_turista' },
      guia: { id: 'guide_1', name: 'María Guía', email, role: ROLES.GUIA, token: 'mock_token_guia' },
      emprendedor: { id: 'business_1', name: 'Carlos Emprendedor', email, role: ROLES.EMPRENDEDOR, token: 'mock_token_emprendedor' },
      administrador: { id: 'admin_1', name: 'Admin Sistema', email, role: ROLES.ADMINISTRADOR, token: 'mock_token_admin' }
    };

    const user = mockUsers[role];
    if (!user) throw new Error('Rol inválido');

    setAuthData(user);
    return { success: true, user };
  } catch (error) {
    console.error('[AUTH] Error en login:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Ejecutar registro
 */
async function register(userData, role) {
  try {
    // TODO: Reemplazar con llamada real a API
    // const response = await fetch('/api/auth/register', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ ...userData, role })
    // });

    // Simulación para desarrollo
    const newUser = {
      id: `user_${Date.now()}`,
      ...userData,
      role,
      token: `mock_token_${Date.now()}`
    };

    setAuthData(newUser);
    return { success: true, user: newUser };
  } catch (error) {
    console.error('[AUTH] Error en registro:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Ejecutar logout
 */
function logout() {
  clearAuthData();
  window.location.href = '/index.html';
}

/**
 * Redirigir al usuario no autenticado a login
 */
function redirectToLogin() {
  if (!isAuthenticated()) {
    window.location.href = '/pages/login.html';
  }
}

/**
 * Redirigir al usuario al dashboard de su rol
 */
function redirectToDashboard() {
  const role = getUserRole();
  if (role && ROLE_DASHBOARDS[role]) {
    window.location.href = ROLE_DASHBOARDS[role];
  }
}

/**
 * Verificar acceso a página y redirigir si es necesario
 */
function requireAuth(allowedRoles = null) {
  if (!isAuthenticated()) {
    redirectToLogin();
    return false;
  }

  if (allowedRoles && !hasAnyRole(...allowedRoles)) {
    alert('No tienes permiso para acceder a esta página');
    redirectToDashboard();
    return false;
  }

  return true;
}

/**
 * Obtener todas las rutas según rol
 */
function getRoutesByRole(role) {
  const routes = {
    [ROLES.TURISTA]: [
      { path: '/pages/turista/dashboard.html', name: 'Dashboard', icon: 'home' },
      { path: '/pages/turista/destinos.html', name: 'Destinos', icon: 'map' },
      { path: '/pages/turista/negocios.html', name: 'Negocios', icon: 'briefcase' },
      { path: '/pages/turista/reservas.html', name: 'Mis Reservas', icon: 'calendar' },
      { path: '/pages/turista/favoritos.html', name: 'Favoritos', icon: 'heart' },
      { path: '/pages/turista/mensajes.html', name: 'Mensajes', icon: 'mail' },
      { path: '/pages/turista/perfil.html', name: 'Mi Perfil', icon: 'user' }
    ],
    [ROLES.GUIA]: [
      { path: '/pages/guia/dashboard.html', name: 'Dashboard', icon: 'home' },
      { path: '/pages/guia/perfil.html', name: 'Mi Perfil', icon: 'user' },
      { path: '/pages/guia/disponibilidad.html', name: 'Disponibilidad', icon: 'calendar' },
      { path: '/pages/guia/eventos.html', name: 'Mis Eventos', icon: 'map' },
      { path: '/pages/guia/reservas.html', name: 'Reservas Asignadas', icon: 'check' },
      { path: '/pages/guia/ingresos.html', name: 'Ingresos', icon: 'dollar' }
    ],
    [ROLES.EMPRENDEDOR]: [
      { path: '/pages/emprendedor/dashboard.html', name: 'Dashboard', icon: 'home' },
      { path: '/pages/emprendedor/negocios.html', name: 'Mis Negocios', icon: 'briefcase' },
      { path: '/pages/emprendedor/servicios.html', name: 'Servicios', icon: 'settings' },
      { path: '/pages/emprendedor/horarios.html', name: 'Horarios', icon: 'clock' },
      { path: '/pages/emprendedor/reservas.html', name: 'Reservas', icon: 'check' },
      { path: '/pages/emprendedor/ingresos.html', name: 'Ingresos', icon: 'dollar' }
    ],
    [ROLES.ADMINISTRADOR]: [
      { path: '/pages/admin/dashboard.html', name: 'Dashboard', icon: 'home' },
      { path: '/pages/admin/usuarios.html', name: 'Usuarios', icon: 'users' },
      { path: '/pages/admin/territorio.html', name: 'Territorio', icon: 'map' },
      { path: '/pages/admin/negocios.html', name: 'Negocios', icon: 'briefcase' },
      { path: '/pages/admin/reservas.html', name: 'Reservas', icon: 'calendar' },
      { path: '/pages/admin/pagos.html', name: 'Pagos', icon: 'dollar' },
      { path: '/pages/admin/reportes.html', name: 'Reportes', icon: 'chart' }
    ]
  };

  return routes[role] || [];
}

// Exportar funciones
window.Auth = {
  getAuthData,
  setAuthData,
  clearAuthData,
  isAuthenticated,
  getUserRole,
  getUserId,
  getCurrentUser,
  hasPermission,
  hasRole,
  hasAnyRole,
  login,
  register,
  logout,
  redirectToLogin,
  redirectToDashboard,
  requireAuth,
  getRoutesByRole,
  ROLES,
  ROLE_PERMISSIONS
};
