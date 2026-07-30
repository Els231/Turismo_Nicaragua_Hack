// ===== EMPRENDEDOR DASHBOARD ===== //

document.addEventListener('DOMContentLoaded', function() {
  const user = Auth.getCurrentUser();
  if (!user || user.role !== 'emprendedor') {
    window.location.href = '/pages/login.html';
    return;
  }

  initializeDashboard(user);
  setupEventListeners();
  loadDashboardData();
});

function initializeDashboard(user) {
  document.getElementById('user-name').textContent = user.nombre || 'Emprendedor';
  document.getElementById('user-email').textContent = user.email;
  
  const avatar = document.querySelector('.user-avatar');
  avatar.textContent = (user.nombre || 'E').charAt(0).toUpperCase();
  
  loadDemoBusinesses();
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

  // Botones de crear
  document.getElementById('new-business-btn')?.addEventListener('click', () => openModal('business-modal'));
  document.getElementById('new-service-btn')?.addEventListener('click', () => alert('Crear servicio'));
  document.getElementById('new-post-btn')?.addEventListener('click', () => alert('Crear publicación'));

  document.getElementById('business-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    createBusiness();
  });

  document.getElementById('profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveProfile();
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

function loadDemoBusinesses() {
  const businesses = [
    {
      id: 1,
      nombre: 'Hotel Granada Boutique',
      tipo: 'Alojamiento',
      ubicacion: 'Granada',
      estado: 'activo'
    },
    {
      id: 2,
      nombre: 'Comedor Típico Nicaragüeño',
      tipo: 'Restaurante',
      ubicacion: 'San Juan del Sur',
      estado: 'activo'
    }
  ];

  localStorage.setItem('emprendedor_businesses', JSON.stringify(businesses));
  return businesses;
}

function loadDashboardData() {
  updateStats();
  loadBusinessesList();
  loadServicesList();
  loadPendingBookings();
  loadConfirmedBookings();
  loadCompletedBookings();
  loadTransactions();
  loadPosts();
}

function updateStats() {
  const businesses = JSON.parse(localStorage.getItem('emprendedor_businesses') || '[]');
  document.getElementById('stat-businesses').textContent = businesses.length;
  document.getElementById('stat-services').textContent = '5';
  document.getElementById('stat-bookings').textContent = '12';
  document.getElementById('stat-revenue').textContent = '$3,450';
}

function loadBusinessesList() {
  const businesses = JSON.parse(localStorage.getItem('emprendedor_businesses') || '[]');
  const container = document.getElementById('businesses-list');

  if (businesses.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes negocios creados</p></div>';
    return;
  }

  container.innerHTML = businesses.map(b => `
    <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: start;">
        <div>
          <h3 style="margin: 0 0 8px;">${b.nombre}</h3>
          <p style="margin: 4px 0; color: var(--text-secondary); font-size: 14px;">${b.tipo} • ${b.ubicacion}</p>
          <div style="display: flex; gap: 15px; margin-top: 12px; font-size: 13px;">
            <div>📅 <strong>15</strong> reservas</div>
            <div>💰 <strong>$1,450</strong> ingresos</div>
            <div>⭐ <strong>4.8</strong> puntuación</div>
          </div>
        </div>
        <div style="display: flex; gap: 8px; flex-direction: column;">
          <button class="btn btn-secondary" onclick="editBusiness(${b.id})">Editar</button>
          <button class="btn btn-secondary" onclick="viewBusiness(${b.id})">Ver</button>
        </div>
      </div>
    </div>
  `).join('');
}

function loadServicesList() {
  const container = document.getElementById('services-list');

  const services = [
    { id: 1, nombre: 'Habitación Doble', precio: 85, disponible: 5 },
    { id: 2, nombre: 'Habitación Sencilla', precio: 60, disponible: 3 },
    { id: 3, nombre: 'Tour Gastronómico', precio: 45, disponible: 10 }
  ];

  container.innerHTML = services.map(s => `
    <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 12px; padding: 15px;">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h4 style="margin: 0;">${s.nombre}</h4>
          <p style="margin: 4px 0; color: var(--text-secondary); font-size: 13px;">$${s.precio} • ${s.disponible} disponibles</p>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px;">Editar</button>
          <button class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px;">Eliminar</button>
        </div>
      </div>
    </div>
  `).join('');
}

function loadPendingBookings() {
  const container = document.getElementById('pending-bookings');
  
  const bookings = [
    { id: 1, huésped: 'Carlos López', servicio: 'Habitación Doble', fecha: '2024-08-15', monto: 85 }
  ];

  if (bookings.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes reservas pendientes</p></div>';
  } else {
    container.innerHTML = bookings.map(b => createBookingCard(b, 'pending')).join('');
  }
}

function loadConfirmedBookings() {
  const container = document.getElementById('confirmed-bookings');
  
  const bookings = [
    { id: 2, huésped: 'María González', servicio: 'Habitación Doble', fecha: '2024-08-18', monto: 170 },
    { id: 3, huésped: 'Juan Pérez', servicio: 'Tour Gastronómico', fecha: '2024-08-20', monto: 90 }
  ];

  if (bookings.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes reservas confirmadas</p></div>';
  } else {
    container.innerHTML = bookings.map(b => createBookingCard(b, 'confirmed')).join('');
  }
}

function loadCompletedBookings() {
  const container = document.getElementById('completed-bookings');
  
  const bookings = [];

  if (bookings.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes reservas completadas</p></div>';
  } else {
    container.innerHTML = bookings.map(b => createBookingCard(b, 'completed')).join('');
  }
}

function createBookingCard(booking, status) {
  const statusText = status === 'pending' ? 'Pendiente' : status === 'confirmed' ? 'Confirmada' : 'Completada';
  
  return `
    <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 12px; padding: 15px; margin-bottom: 12px;">
      <div style="display: flex; justify-content: space-between; align-items: start;">
        <div>
          <h4 style="margin: 0;">${booking.huésped}</h4>
          <p style="margin: 4px 0; color: var(--text-secondary); font-size: 13px;">${booking.servicio}</p>
          <div style="display: flex; gap: 15px; margin-top: 8px; font-size: 12px; color: var(--text-secondary);">
            <span>📅 ${new Date(booking.fecha).toLocaleDateString('es-ES')}</span>
            <span>💰 $${booking.monto}</span>
          </div>
        </div>
        <div>
          <span class="booking-status ${status === 'pending' ? 'pending' : 'confirmed'}">${statusText}</span>
          ${status === 'pending' ? `
            <div style="display: flex; gap: 8px; margin-top: 10px;">
              <button class="btn btn-primary" style="font-size: 11px; padding: 6px 12px;">Confirmar</button>
              <button class="btn btn-secondary" style="font-size: 11px; padding: 6px 12px;">Rechazar</button>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function loadTransactions() {
  const container = document.getElementById('transactions-list');
  
  const transactions = [
    { fecha: '2024-08-20', concepto: 'Reserva - Habitación', monto: 85, estado: 'pending' },
    { fecha: '2024-08-18', concepto: 'Reserva - Tour', monto: 45, estado: 'paid' },
    { fecha: '2024-08-15', concepto: 'Reserva - Habitación', monto: 170, estado: 'paid' }
  ];

  container.innerHTML = transactions.map(t => `
    <tr style="border-bottom: 1px solid var(--border-color);">
      <td style="padding: 12px;">${t.fecha}</td>
      <td style="padding: 12px;">${t.concepto}</td>
      <td style="padding: 12px; font-weight: 600; color: var(--color-primary);">$${t.monto}</td>
      <td style="padding: 12px;">
        <span class="booking-status ${t.estado === 'paid' ? 'confirmed' : 'pending'}">
          ${t.estado === 'paid' ? 'Pagado' : 'Pendiente'}
        </span>
      </td>
    </tr>
  `).join('');
}

function loadPosts() {
  const container = document.getElementById('posts-list');
  
  const posts = [];

  if (posts.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes publicaciones</p><p style="font-size: 12px;">Crea contenido para atraer más clientes</p></div>';
  } else {
    container.innerHTML = posts.map(p => `
      <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 12px; padding: 15px;">
        <h4>${p.titulo}</h4>
        <p style="color: var(--text-secondary); font-size: 13px;">${p.contenido}</p>
      </div>
    `).join('');
  }
}

// ===== FUNCIONES DE INTERACCIÓN ===== //

function openModal(modalId) {
  document.getElementById(modalId).style.display = 'flex';
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

function createBusiness() {
  const form = new FormData(document.getElementById('business-form'));
  
  const business = {
    id: Date.now(),
    nombre: form.get('nombre'),
    tipo: form.get('tipo'),
    ubicacion: form.get('ubicacion'),
    estado: 'activo'
  };

  const businesses = JSON.parse(localStorage.getItem('emprendedor_businesses') || '[]');
  businesses.push(business);
  localStorage.setItem('emprendedor_businesses', JSON.stringify(businesses));

  alert('Negocio creado exitosamente');
  closeModal('business-modal');
  loadBusinessesList();
  document.getElementById('business-form').reset();
}

function editBusiness(businessId) {
  alert(`Editar negocio ${businessId}`);
}

function viewBusiness(businessId) {
  alert(`Ver negocio ${businessId}`);
}

function saveProfile() {
  const profile = {
    nombre: document.getElementById('profile-name').value,
    email: document.getElementById('profile-email').value,
    telefono: document.getElementById('profile-phone').value,
    website: document.getElementById('profile-website').value,
    ruc: document.getElementById('profile-ruc').value,
    legalName: document.getElementById('profile-legal-name').value
  };

  localStorage.setItem('emprendedor_profile', JSON.stringify(profile));
  alert('Perfil actualizado exitosamente');
}

// Cargar perfil
document.addEventListener('DOMContentLoaded', () => {
  const profile = JSON.parse(localStorage.getItem('emprendedor_profile') || '{}');
  if (profile.nombre) {
    document.getElementById('profile-name').value = profile.nombre;
    document.getElementById('profile-email').value = profile.email || '';
    document.getElementById('profile-phone').value = profile.telefono || '';
    document.getElementById('profile-website').value = profile.website || '';
    document.getElementById('profile-ruc').value = profile.ruc || '';
    document.getElementById('profile-legal-name').value = profile.legalName || '';
  }
});
