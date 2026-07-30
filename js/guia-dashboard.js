// ===== GUÍA TURÍSTICO DASHBOARD ===== //

document.addEventListener('DOMContentLoaded', function() {
  const user = Auth.getCurrentUser();
  if (!user || user.role !== 'guia') {
    window.location.href = '/pages/login.html';
    return;
  }

  initializeDashboard(user);
  setupEventListeners();
  loadDashboardData();
});

function initializeDashboard(user) {
  document.getElementById('user-name').textContent = user.nombre || 'Guía Turístico';
  document.getElementById('user-email').textContent = user.email;
  
  const avatar = document.querySelector('.user-avatar');
  avatar.textContent = (user.nombre || 'G').charAt(0).toUpperCase();
  
  loadDemoTours();
}

function setupEventListeners() {
  // Navegación sidebar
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

  // Nuevo Tour
  document.getElementById('new-tour-btn')?.addEventListener('click', openTourModal);
  document.getElementById('new-tour-form')?.addEventListener('submit', createNewTour);

  // Disponibilidad
  document.getElementById('availability-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveAvailability();
  });

  // Perfil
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

function loadDemoTours() {
  const tours = [
    {
      id: 1,
      nombre: 'Tour Granada Colonial',
      descripcion: 'Explora la hermosa ciudad colonial de Granada',
      precio: 45,
      duracion: 4,
      maxPersonas: 10,
      estado: 'activo'
    },
    {
      id: 2,
      nombre: 'Laguna de Apoyo',
      descripcion: 'Baño en laguna natural con vista a volcanes',
      precio: 35,
      duracion: 3,
      maxPersonas: 8,
      estado: 'activo'
    },
    {
      id: 3,
      nombre: 'Tour de Café',
      descripcion: 'Visita a cafetal local con degustación',
      precio: 50,
      duracion: 5,
      maxPersonas: 12,
      estado: 'activo'
    }
  ];
  
  localStorage.setItem('guia_tours', JSON.stringify(tours));
  return tours;
}

function loadDashboardData() {
  updateStats();
  loadUpcomingTours();
  loadRecentReviews();
  loadActiveTours();
  loadPendingBookings();
  loadConfirmedBookings();
  loadTransactions();
  loadReviews();
}

function updateStats() {
  // Demo data
  document.getElementById('stat-tours').textContent = '3';
  document.getElementById('stat-reservas').textContent = '12';
  document.getElementById('stat-ingresos').textContent = '$1,850';
  document.getElementById('stat-rating').textContent = '4.8';
}

function loadUpcomingTours() {
  const tours = JSON.parse(localStorage.getItem('guia_tours') || '[]');
  const container = document.getElementById('upcoming-tours');
  
  if (tours.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes tours próximos</p></div>';
    return;
  }

  container.innerHTML = tours.slice(0, 2).map(tour => `
    <div class="booking-card">
      <div class="booking-image" style="background: linear-gradient(135deg, #6EBE8A 0%, #2E6F4F 100%);"></div>
      <div class="booking-content">
        <h3>${tour.nombre}</h3>
        <div class="booking-detail">📅 Próximo: 15 de Agosto</div>
        <div class="booking-detail">👥 3 de ${tour.maxPersonas} personas confirmadas</div>
        <div class="booking-detail">💰 $${tour.precio} por persona</div>
        <div class="booking-actions">
          <button class="btn btn-secondary" onclick="editTour(${tour.id})">Editar</button>
          <button class="btn btn-secondary" onclick="viewReservations(${tour.id})">Ver Reservas</button>
        </div>
      </div>
    </div>
  `).join('');
}

function loadRecentReviews() {
  const container = document.getElementById('recent-reviews');
  
  const reviews = [
    { usuario: 'Maria González', rating: 5, comentario: 'Excelente tour, muy informativo y divertido', fecha: 'Hace 2 días' },
    { usuario: 'Juan Pérez', rating: 5, comentario: 'Guía muy atento y profesional', fecha: 'Hace 5 días' },
    { usuario: 'Ana López', rating: 4, comentario: 'Muy bueno, solo un poco cansado', fecha: 'Hace 1 semana' }
  ];

  container.innerHTML = reviews.map(review => `
    <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 8px; padding: 15px;">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
        <h4 style="margin: 0;">${review.usuario}</h4>
        <span style="color: #ffc107;">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</span>
      </div>
      <p style="margin: 0; color: var(--text-secondary); font-size: 13px;">${review.comentario}</p>
      <small style="color: var(--text-secondary);">${review.fecha}</small>
    </div>
  `).join('');
}

function loadActiveTours() {
  const tours = JSON.parse(localStorage.getItem('guia_tours') || '[]');
  const container = document.getElementById('active-tours-list');
  
  if (tours.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes tours activos</p></div>';
    return;
  }

  container.innerHTML = `
    <div style="display: grid; gap: 15px;">
      ${tours.map(tour => `
        <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 12px; padding: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: start;">
            <div>
              <h3 style="margin: 0 0 8px;">${tour.nombre}</h3>
              <p style="margin: 0 0 12px; color: var(--text-secondary);">${tour.descripcion}</p>
              <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; font-size: 13px;">
                <div>💰 $${tour.precio}</div>
                <div>⏱ ${tour.duracion}h</div>
                <div>👥 ${tour.maxPersonas} personas</div>
                <div>✅ Activo</div>
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <button class="btn btn-secondary" onclick="editTour(${tour.id})">Editar</button>
              <button class="btn btn-secondary" onclick="pauseTour(${tour.id})">Pausar</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function loadPendingBookings() {
  const container = document.getElementById('pending-bookings');
  
  const bookings = [
    { id: 1, turista: 'Carlos López', tour: 'Tour Granada', fecha: '2024-08-15', personas: 2, estado: 'pending' }
  ];

  if (bookings.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes reservas pendientes</p></div>';
  } else {
    container.innerHTML = bookings.map(b => createReservationCard(b)).join('');
  }
}

function loadConfirmedBookings() {
  const container = document.getElementById('confirmed-bookings');
  
  const bookings = [
    { id: 2, turista: 'María González', tour: 'Laguna de Apoyo', fecha: '2024-08-18', personas: 3, estado: 'confirmed' },
    { id: 3, turista: 'Juan Pérez', tour: 'Tour de Café', fecha: '2024-08-20', personas: 2, estado: 'confirmed' }
  ];

  if (bookings.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes reservas confirmadas</p></div>';
  } else {
    container.innerHTML = bookings.map(b => createReservationCard(b)).join('');
  }
}

function createReservationCard(booking) {
  const statusText = booking.estado === 'pending' ? 'Pendiente' : 'Confirmada';
  const statusClass = booking.estado === 'pending' ? 'pending' : 'confirmed';
  
  return `
    <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 12px; padding: 15px; margin-bottom: 12px;">
      <div style="display: flex; justify-content: space-between; align-items: start;">
        <div>
          <h4 style="margin: 0;">${booking.turista}</h4>
          <p style="margin: 4px 0; font-size: 13px; color: var(--text-secondary);">${booking.tour}</p>
          <div style="display: flex; gap: 15px; margin-top: 8px; font-size: 12px; color: var(--text-secondary);">
            <span>📅 ${new Date(booking.fecha).toLocaleDateString('es-ES')}</span>
            <span>👥 ${booking.personas} personas</span>
          </div>
        </div>
        <div style="text-align: right;">
          <span class="booking-status ${statusClass}">${statusText}</span>
          <div style="display: flex; gap: 8px; margin-top: 10px;">
            ${booking.estado === 'pending' ? `
              <button class="btn btn-primary" onclick="acceptBooking(${booking.id})" style="font-size: 11px; padding: 6px 12px;">Aceptar</button>
              <button class="btn btn-secondary" onclick="rejectBooking(${booking.id})" style="font-size: 11px; padding: 6px 12px;">Rechazar</button>
            ` : `
              <button class="btn btn-secondary" onclick="viewBooking(${booking.id})" style="font-size: 11px; padding: 6px 12px;">Ver</button>
            `}
          </div>
        </div>
      </div>
    </div>
  `;
}

function loadTransactions() {
  const container = document.getElementById('transactions-table');
  
  const transactions = [
    { fecha: '2024-08-10', tour: 'Tour Granada Colonial', monto: 225, estado: 'paid' },
    { fecha: '2024-08-05', tour: 'Laguna de Apoyo', monto: 105, estado: 'paid' },
    { fecha: '2024-08-01', tour: 'Tour de Café', monto: 300, estado: 'pending' }
  ];

  container.innerHTML = transactions.map(t => `
    <tr style="border-bottom: 1px solid var(--border-color);">
      <td style="padding: 12px;">${t.fecha}</td>
      <td style="padding: 12px;">${t.tour}</td>
      <td style="padding: 12px; font-weight: 600; color: var(--color-primary);">$${t.monto}</td>
      <td style="padding: 12px;">
        <span class="booking-status ${t.estado === 'paid' ? 'confirmed' : 'pending'}">
          ${t.estado === 'paid' ? 'Pagado' : 'Pendiente'}
        </span>
      </td>
    </tr>
  `).join('');
}

function loadReviews() {
  const container = document.getElementById('reviews-container');
  
  const reviews = [
    { usuario: 'Maria González', rating: 5, comentario: 'Excelente guía, muy conocedor del lugar', tour: 'Tour Granada' },
    { usuario: 'Juan Pérez', rating: 5, comentario: 'Profesional y muy agradable', tour: 'Laguna de Apoyo' },
    { usuario: 'Ana López', rating: 4, comentario: 'Muy bueno, pero un poco rápido', tour: 'Tour de Café' }
  ];

  container.innerHTML = reviews.map(review => `
    <div style="background: var(--bg-primary); border: 1px solid var(--border-color); border-radius: 12px; padding: 15px; margin-bottom: 12px;">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
        <div>
          <h4 style="margin: 0;">${review.usuario}</h4>
          <p style="margin: 2px 0; font-size: 12px; color: var(--text-secondary);">${review.tour}</p>
        </div>
        <span style="color: #ffc107; font-weight: 600;">${'★'.repeat(review.rating)}${'☆'.repeat(5-review.rating)}</span>
      </div>
      <p style="margin: 0; color: var(--text-secondary); font-size: 13px;">${review.comentario}</p>
    </div>
  `).join('');
}

// ===== FUNCIONES DE INTERACCIÓN ===== //

function openTourModal() {
  document.getElementById('tour-modal').style.display = 'flex';
}

function closeModal() {
  document.getElementById('tour-modal').style.display = 'none';
}

function createNewTour(e) {
  e.preventDefault();
  
  const form = new FormData(document.getElementById('new-tour-form'));
  const tour = {
    id: Date.now(),
    nombre: form.get('nombre'),
    descripcion: form.get('descripcion'),
    precio: parseFloat(form.get('precio')),
    duracion: parseFloat(form.get('duracion')),
    maxPersonas: parseInt(form.get('maxPersonas')),
    estado: 'draft'
  };

  const tours = JSON.parse(localStorage.getItem('guia_tours') || '[]');
  tours.push(tour);
  localStorage.setItem('guia_tours', JSON.stringify(tours));

  alert('Tour creado exitosamente');
  closeModal();
  loadActiveTours();
  document.getElementById('new-tour-form').reset();
}

function editTour(tourId) {
  alert(`Editar tour ${tourId}`);
}

function pauseTour(tourId) {
  if (confirm('¿Deseas pausar este tour?')) {
    alert(`Tour ${tourId} pausado`);
  }
}

function viewReservations(tourId) {
  alert(`Ver reservas del tour ${tourId}`);
}

function acceptBooking(bookingId) {
  alert(`Reserva ${bookingId} aceptada`);
}

function rejectBooking(bookingId) {
  if (confirm('¿Rechazar esta reserva?')) {
    alert(`Reserva ${bookingId} rechazada`);
  }
}

function viewBooking(bookingId) {
  alert(`Ver detalles de reserva ${bookingId}`);
}

function saveAvailability() {
  alert('Disponibilidad guardada');
}

function saveProfile() {
  const profile = {
    nombre: document.getElementById('profile-name').value,
    email: document.getElementById('profile-email').value,
    telefono: document.getElementById('profile-phone').value,
    experiencia: document.getElementById('profile-experience').value
  };

  localStorage.setItem('guia_profile', JSON.stringify(profile));
  alert('Perfil actualizado');
}

// Cargar perfil existente
document.addEventListener('DOMContentLoaded', () => {
  const profile = JSON.parse(localStorage.getItem('guia_profile') || '{}');
  if (profile.nombre) {
    document.getElementById('profile-name').value = profile.nombre;
    document.getElementById('profile-email').value = profile.email || '';
    document.getElementById('profile-phone').value = profile.telefono || '';
    document.getElementById('profile-experience').value = profile.experiencia || '';
  }
});
