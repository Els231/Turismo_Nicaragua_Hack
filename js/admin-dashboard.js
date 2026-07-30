// ===== ADMIN DASHBOARD ===== //

document.addEventListener('DOMContentLoaded', function() {
  const user = Auth.getCurrentUser();
  if (!user || user.role !== 'admin') {
    window.location.href = '/pages/login.html';
    return;
  }

  initializeDashboard(user);
  setupEventListeners();
  loadDashboardData();
});

function initializeDashboard(user) {
  document.getElementById('user-name').textContent = 'Administrador';
  document.getElementById('user-email').textContent = user.email;
}

function setupEventListeners() {
  // Navegación
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const section = item.dataset.section;
      switchSection(section);
      
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      switchTab(tab);
      
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Logout
  document.getElementById('logout-btn').addEventListener('click', logout);
  document.getElementById('profile-logout').addEventListener('click', logout);

  // Profile menu
  const profileMenuBtn = document.getElementById('profile-menu-btn');
  const profileMenu = document.getElementById('profile-menu');
  
  profileMenuBtn.addEventListener('click', () => {
    profileMenu.style.display = profileMenu.style.display === 'none' ? 'block' : 'none';
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.profile-menu') && !e.target.closest('#profile-menu-btn')) {
      profileMenu.style.display = 'none';
    }
  });
}

function switchSection(sectionId) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const section = document.getElementById(sectionId);
  if (section) {
    section.classList.add('active');
  }
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  const tab = document.getElementById(tabId);
  if (tab) {
    tab.classList.add('active');
  }
}

function logout() {
  Auth.logout();
  window.location.href = '/pages/login.html';
}

// ===== CARGA DE DATOS ===== //

function loadDashboardData() {
  updateStats();
  loadUsers();
  loadPendingBusinesses();
  loadBookings();
  loadPayments();
  loadComments();
  loadAuditLog();
}

function updateStats() {
  document.getElementById('stat-users').textContent = '1,245';
  document.getElementById('stat-businesses').textContent = '87';
  document.getElementById('stat-bookings').textContent = '3,250';
  document.getElementById('stat-revenue').textContent = '$48,750';
}

function loadUsers() {
  const container = document.getElementById('users-table');
  
  const users = [
    { id: 1, nombre: 'Carlos López', email: 'carlos@mail.com', rol: 'Turista', estado: 'activo' },
    { id: 2, nombre: 'María García', email: 'maria@mail.com', rol: 'Guía', estado: 'activo' },
    { id: 3, nombre: 'Juan López S.A.', email: 'juan@empresa.com', rol: 'Emprendedor', estado: 'suspendido' },
    { id: 4, nombre: 'Ana Rodríguez', email: 'ana@mail.com', rol: 'Turista', estado: 'activo' }
  ];

  container.innerHTML = users.map(u => `
    <tr style="border-bottom: 1px solid var(--border-color);">
      <td style="padding: 12px;"><strong>${u.nombre}</strong></td>
      <td style="padding: 12px;">${u.email}</td>
      <td style="padding: 12px;"><span style="background: rgba(110,190,138,0.1); padding: 4px 8px; border-radius: 4px; font-size: 12px;">${u.rol}</span></td>
      <td style="padding: 12px;">
        <span style="padding: 4px 8px; border-radius: 4px; font-size: 12px; background: ${u.estado === 'activo' ? 'rgba(76,175,80,0.1); color: #4caf50' : 'rgba(244,67,54,0.1); color: #f44336'};">
          ${u.estado === 'activo' ? '✓ Activo' : '⚠️ Suspendido'}
        </span>
      </td>
      <td style="padding: 12px; text-align: center;">
        <button style="background: none; border: none; cursor: pointer; color: var(--color-primary);" onclick="editUser(${u.id})">✎</button>
        <button style="background: none; border: none; cursor: pointer; color: #f44336;" onclick="suspendUser(${u.id})">🚫</button>
      </td>
    </tr>
  `).join('');
}

function loadPendingBusinesses() {
  const container = document.getElementById('negocios-pendientes');
  
  const businesses = [
    { id: 1, nombre: 'Hotel Resort Granada', dueño: 'Carlos López', fecha: '2024-08-19' },
    { id: 2, nombre: 'Restaurante La Siesta', dueño: 'Juan García', fecha: '2024-08-18' },
    { id: 3, nombre: 'Tours Aventura', dueño: 'Ana Martínez', fecha: '2024-08-17' },
    { id: 4, nombre: 'Artesanías Locales', dueño: 'María López', fecha: '2024-08-15' },
    { id: 5, nombre: 'Café Orgánico', dueño: 'Pedro González', fecha: '2024-08-14' }
  ];

  container.innerHTML = businesses.map(b => `
    <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 12px; padding: 15px; margin-bottom: 12px;">
      <div style="display: flex; justify-content: space-between; align-items: start;">
        <div>
          <h4 style="margin: 0;">${b.nombre}</h4>
          <p style="margin: 4px 0; color: var(--text-secondary); font-size: 13px;">Dueño: ${b.dueño}</p>
          <p style="margin: 4px 0; color: var(--text-secondary); font-size: 12px;">Enviado: ${b.fecha}</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" style="font-size: 11px; padding: 6px 12px;" onclick="approveBusiness(${b.id})">Aprobar</button>
          <button class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px;" onclick="rejectBusiness(${b.id})">Rechazar</button>
        </div>
      </div>
    </div>
  `).join('');

  const approvedContainer = document.getElementById('negocios-aprobados');
  approvedContainer.innerHTML = '<div style="background: var(--bg-primary); border-radius: 12px; padding: 15px;"><p>87 negocios aprobados en la plataforma</p></div>';

  const rejectedContainer = document.getElementById('negocios-rechazados');
  rejectedContainer.innerHTML = '<div style="background: var(--bg-primary); border-radius: 12px; padding: 15px;"><p>12 negocios rechazados</p></div>';
}

function loadBookings() {
  const container = document.getElementById('bookings-table');
  
  const bookings = [
    { id: 1, cliente: 'Carlos López', negocio: 'Hotel Granada', fecha: '2024-08-20', monto: 850, estado: 'confirmada' },
    { id: 2, cliente: 'María García', negocio: 'Tour Laguna', fecha: '2024-08-19', monto: 450, estado: 'confirmada' },
    { id: 3, cliente: 'Juan Pérez', negocio: 'Restaurante', fecha: '2024-08-18', monto: 125, estado: 'cancelada' },
    { id: 4, cliente: 'Ana López', negocio: 'Tours Aventura', fecha: '2024-08-17', monto: 320, estado: 'completada' }
  ];

  container.innerHTML = bookings.map(b => `
    <tr style="border-bottom: 1px solid var(--border-color);">
      <td style="padding: 12px;">#${b.id}</td>
      <td style="padding: 12px;">${b.cliente}</td>
      <td style="padding: 12px;">${b.negocio}</td>
      <td style="padding: 12px;">${b.fecha}</td>
      <td style="padding: 12px; font-weight: 600; color: var(--color-primary);">$${b.monto}</td>
      <td style="padding: 12px;">
        <span class="booking-status ${b.estado === 'confirmada' ? 'confirmed' : b.estado === 'completada' ? 'confirmed' : 'pending'}">
          ${b.estado.charAt(0).toUpperCase() + b.estado.slice(1)}
        </span>
      </td>
    </tr>
  `).join('');
}

function loadPayments() {
  const container = document.getElementById('payments-table');
  
  const payments = [
    { fecha: '2024-08-20', ref: 'TRX-0001234', monto: 850, estado: 'approved' },
    { fecha: '2024-08-19', ref: 'TRX-0001233', monto: 450, estado: 'approved' },
    { fecha: '2024-08-18', ref: 'TRX-0001232', monto: 320, estado: 'pending' },
    { fecha: '2024-08-17', ref: 'TRX-0001231', monto: 275, estado: 'approved' }
  ];

  container.innerHTML = payments.map(p => `
    <tr style="border-bottom: 1px solid var(--border-color);">
      <td style="padding: 12px;">${p.fecha}</td>
      <td style="padding: 12px;"><code style="background: var(--bg-secondary); padding: 4px 8px; border-radius: 4px;">${p.ref}</code></td>
      <td style="padding: 12px; font-weight: 600; color: var(--color-primary);">$${p.monto}</td>
      <td style="padding: 12px;">
        <span style="padding: 4px 8px; border-radius: 4px; font-size: 12px; background: ${p.estado === 'approved' ? 'rgba(76,175,80,0.1); color: #4caf50' : 'rgba(255,193,7,0.1); color: #ff9800'};">
          ${p.estado === 'approved' ? '✓ Aprobado' : '⏳ Pendiente'}
        </span>
      </td>
      <td style="padding: 12px;">
        <button class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px;">Ver</button>
      </td>
    </tr>
  `).join('');
}

function loadComments() {
  const container = document.getElementById('comments-list');
  
  const comments = [
    { id: 1, usuario: 'User123', contenido: 'Comentario inapropiado sobre otro usuario', estado: 'flagged' },
    { id: 2, usuario: 'User456', contenido: 'Spam - Promoción no autorizada', estado: 'flagged' },
    { id: 3, usuario: 'User789', contenido: 'Insultos y lenguaje ofensivo', estado: 'flagged' }
  ];

  container.innerHTML = comments.map(c => `
    <div style="background: var(--bg-primary); border-left: 4px solid #f44336; border-radius: 8px; padding: 15px; margin-bottom: 12px;">
      <div style="display: flex; justify-content: space-between; align-items: start;">
        <div>
          <h4 style="margin: 0;">@${c.usuario}</h4>
          <p style="margin: 8px 0; color: var(--text-secondary);">${c.contenido}</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-primary" style="font-size: 11px; padding: 6px 12px;" onclick="approveComment(${c.id})">Aprobar</button>
          <button class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px;" onclick="deleteComment(${c.id})">Eliminar</button>
        </div>
      </div>
    </div>
  `).join('');
}

function loadAuditLog() {
  const container = document.getElementById('audit-table');
  
  const logs = [
    { fecha: '2024-08-20 14:32:15', usuario: 'admin@pinolero.com', accion: 'Aprobó negocio', entidad: 'Hotel Granada', detalles: 'ID: 123' },
    { fecha: '2024-08-20 13:15:42', usuario: 'carlos@mail.com', accion: 'Creó reserva', entidad: 'Reserva', detalles: 'RES-0001234' },
    { fecha: '2024-08-20 11:08:20', usuario: 'maria@mail.com', accion: 'Actualizó perfil', entidad: 'Usuario', detalles: 'ID: 56' },
    { fecha: '2024-08-20 09:45:30', usuario: 'admin@pinolero.com', accion: 'Suspendió usuario', entidad: 'Usuario', detalles: 'ID: 78' }
  ];

  container.innerHTML = logs.map(l => `
    <tr style="border-bottom: 1px solid var(--border-color);">
      <td style="padding: 12px; font-size: 12px;">${l.fecha}</td>
      <td style="padding: 12px;">${l.usuario}</td>
      <td style="padding: 12px;">${l.accion}</td>
      <td style="padding: 12px;">${l.entidad}</td>
      <td style="padding: 12px; font-size: 12px; color: var(--text-secondary);">${l.detalles}</td>
    </tr>
  `).join('');
}

// ===== FUNCIONES DE INTERACCIÓN ===== //

function editUser(userId) {
  alert(`Editar usuario ${userId}`);
}

function suspendUser(userId) {
  if (confirm('¿Suspender este usuario?')) {
    alert(`Usuario ${userId} suspendido`);
  }
}

function approveBusiness(businessId) {
  if (confirm('¿Aprobar este negocio?')) {
    alert(`Negocio ${businessId} aprobado`);
    loadPendingBusinesses();
  }
}

function rejectBusiness(businessId) {
  if (confirm('¿Rechazar este negocio?')) {
    alert(`Negocio ${businessId} rechazado`);
    loadPendingBusinesses();
  }
}

function approveComment(commentId) {
  alert(`Comentario ${commentId} aprobado`);
  loadComments();
}

function deleteComment(commentId) {
  if (confirm('¿Eliminar este comentario?')) {
    alert(`Comentario ${commentId} eliminado`);
    loadComments();
  }
}
