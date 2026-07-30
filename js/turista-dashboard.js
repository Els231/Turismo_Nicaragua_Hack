// ===== TURISTA DASHBOARD ===== //

// Check authentication
document.addEventListener('DOMContentLoaded', function() {
  const user = Auth.getCurrentUser();
  if (!user || user.role !== 'turista') {
    window.location.href = '/pages/login.html';
    return;
  }

  initializeDashboard(user);
  setupEventListeners();
  loadDashboardData();
});

function initializeDashboard(user) {
  // Actualizar info del usuario
  document.getElementById('user-name').textContent = user.nombre || 'Turista';
  document.getElementById('user-email').textContent = user.email;
  
  // Actualizar avatar
  const avatar = document.querySelector('.user-avatar');
  avatar.textContent = (user.nombre || 'T').charAt(0).toUpperCase();
  
  // Demo: Cargar datos iniciales
  loadDemoDestinations();
}

function setupEventListeners() {
  // NAVEGACIÓN SIDEBAR
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const section = item.dataset.section;
      switchSection(section);
      
      // Actualizar clase active
      document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
    });
  });

  // TABS
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      switchTab(tab);
      
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // LOGOUT
  document.getElementById('logout-btn').addEventListener('click', logout);
  document.getElementById('profile-logout').addEventListener('click', logout);

  // PROFILE MENU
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

  // BÚSQUEDA
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase();
      filterDestinations(query);
    });
  }

  // FILTROS
  document.getElementById('filter-department')?.addEventListener('change', applyFilters);
  document.getElementById('filter-category')?.addEventListener('change', applyFilters);
  document.getElementById('filter-price')?.addEventListener('change', applyFilters);

  // FORMULARIO PERFIL
  document.getElementById('profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    saveProfile();
  });

  // MENSAJES
  document.getElementById('back-to-list')?.addEventListener('click', () => {
    document.getElementById('messages-list').style.display = 'block';
    document.getElementById('message-detail').style.display = 'none';
  });

  document.getElementById('send-reply-btn')?.addEventListener('click', sendReply);
}

function switchSection(sectionId) {
  // Ocultar todas las secciones
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  
  // Mostrar la sección seleccionada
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
  // Cargar estadísticas
  updateStats();
  
  // Cargar destinos recomendados
  loadRecommendedDestinations();
  
  // Cargar próximas reservas
  loadUpcomingBookings();
  
  // Cargar favoritos
  loadFavorites();
  
  // Cargar mensajes
  loadMessages();
}

function updateStats() {
  // DEMO: Simulando datos
  const stats = {
    reservas: 2,
    favoritos: 5,
    puntuacion: 4.8,
    mensajes: 3
  };

  document.getElementById('stat-reservas').textContent = stats.reservas;
  document.getElementById('stat-favoritos').textContent = stats.favoritos;
  document.getElementById('stat-puntuacion').textContent = stats.puntuacion;
  document.getElementById('stat-mensajes').textContent = stats.mensajes;
}

function loadDemoDestinations() {
  // DEMO: Datos de ejemplo para destinos
  const demoDestinations = [
    {
      id: 1,
      nombre: 'Granada Colonial',
      categoria: 'Cultural',
      descripcion: 'Explora la histórica ciudad de Granada',
      precio: 45,
      rating: 4.8,
      imagen: 'linear-gradient(135deg, #6EBE8A 0%, #2E6F4F 100%)',
      favorito: false
    },
    {
      id: 2,
      nombre: 'Islas del Maíz',
      categoria: 'Playa',
      descripcion: 'Playas paradisíacas con arrecifes coralinos',
      precio: 120,
      rating: 4.9,
      imagen: 'linear-gradient(135deg, #A9E4E7 0%, #6EBE8A 100%)',
      favorito: true
    },
    {
      id: 3,
      nombre: 'Laguna de Apoyo',
      categoria: 'Naturaleza',
      descripcion: 'Laguna natural perfecta para nadar y relajarse',
      precio: 35,
      rating: 4.7,
      imagen: 'linear-gradient(135deg, #2E6F4F 0%, #A9E4E7 100%)',
      favorito: false
    },
    {
      id: 4,
      nombre: 'San Juan del Sur',
      categoria: 'Aventura',
      descripcion: 'Aventuras y actividades emocionantes en la playa',
      precio: 85,
      rating: 4.6,
      imagen: 'linear-gradient(135deg, #F4F1E8 0%, #6EBE8A 100%)',
      favorito: false
    }
  ];

  // Guardar en localStorage para usar en múltiples secciones
  localStorage.setItem('demo_destinations', JSON.stringify(demoDestinations));
  
  return demoDestinations;
}

function loadRecommendedDestinations() {
  const destinations = JSON.parse(localStorage.getItem('demo_destinations') || '[]');
  const container = document.getElementById('recommended-destinations');
  
  container.innerHTML = destinations.slice(0, 3).map(dest => createDestinationCard(dest)).join('');
  
  attachDestinationCardListeners();
}

function loadSearchResults() {
  const destinations = JSON.parse(localStorage.getItem('demo_destinations') || '[]');
  const container = document.getElementById('search-results');
  
  if (destinations.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No se encontraron destinos</p></div>';
  } else {
    container.innerHTML = destinations.map(dest => createDestinationCard(dest)).join('');
  }
  
  attachDestinationCardListeners();
}

function loadFavorites() {
  const destinations = JSON.parse(localStorage.getItem('demo_destinations') || '[]');
  const favorites = destinations.filter(d => d.favorito);
  const container = document.getElementById('favorites-list');
  
  if (favorites.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes favoritos guardados</p><a href="#explorar" class="btn btn-primary">Explorar Destinos</a></div>';
  } else {
    container.innerHTML = favorites.map(dest => createDestinationCard(dest)).join('');
  }
  
  attachDestinationCardListeners();
}

function loadUpcomingBookings() {
  const container = document.getElementById('upcoming-bookings');
  
  // DEMO: Una reserva próxima
  const booking = {
    id: 1,
    destino: 'Islas del Maíz',
    fecha: '2024-08-15',
    precio: 120,
    estado: 'confirmed'
  };

  if (booking) {
    container.innerHTML = createBookingCard(booking);
  }
}

function createDestinationCard(dest) {
  const stars = '★'.repeat(Math.floor(dest.rating)) + '☆'.repeat(5 - Math.floor(dest.rating));
  
  return `
    <div class="destination-card" data-id="${dest.id}">
      <div class="destination-image" style="background: ${dest.imagen}; position: relative;">
        <button class="favorite-btn" onclick="toggleFavorite(event, ${dest.id})" title="Agregar a favoritos">
          ${dest.favorito ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="destination-content">
        <span class="destination-category">${dest.categoria}</span>
        <h3>${dest.nombre}</h3>
        <p class="destination-desc">${dest.descripcion}</p>
        <div class="destination-rating">${stars} <span style="font-size: 12px; color: #666;">${dest.rating}</span></div>
        <div class="destination-price">$${dest.precio}</div>
        <div class="destination-actions">
          <button class="btn btn-secondary" onclick="viewDestination(${dest.id})">Ver Detalles</button>
          <button class="btn btn-primary" onclick="makeReservation(${dest.id})">Reservar</button>
        </div>
      </div>
    </div>
  `;
}

function createBookingCard(booking) {
  const statusText = booking.estado === 'confirmed' ? 'Confirmada' : 'Pendiente';
  
  return `
    <div class="booking-card">
      <div class="booking-image"></div>
      <div class="booking-content">
        <h3>${booking.destino}</h3>
        <div class="booking-detail">📅 Fecha: ${new Date(booking.fecha).toLocaleDateString('es-ES')}</div>
        <div class="booking-detail">💰 Monto: $${booking.precio}</div>
        <span class="booking-status ${booking.estado}">${statusText}</span>
        <div class="booking-actions">
          <button class="btn btn-secondary" onclick="viewReservation(${booking.id})">Ver Detalles</button>
          <button class="btn btn-secondary" onclick="cancelReservation(${booking.id})">Cancelar</button>
        </div>
      </div>
    </div>
  `;
}

function attachDestinationCardListeners() {
  document.querySelectorAll('.destination-card').forEach(card => {
    card.addEventListener('click', () => {
      viewDestination(card.dataset.id);
    });
  });
}

function loadMessages() {
  const container = document.getElementById('messages-list');
  
  // DEMO: Mensajes de ejemplo
  const messages = [
    { id: 1, nombre: 'Guía Carlos', preview: 'Hola, ¿te interesa el tour?', fecha: 'Hace 2 horas' },
    { id: 2, nombre: 'Hotel Granada', preview: 'Tu reserva fue confirmada', fecha: 'Hace 1 día' }
  ];

  if (messages.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No tienes mensajes</p></div>';
  } else {
    container.innerHTML = messages.map((msg, idx) => `
      <div class="message-item ${idx === 0 ? 'active' : ''}" onclick="openMessage(${msg.id})">
        <div class="message-preview">
          <h4>${msg.nombre}</h4>
          <p>${msg.preview}</p>
        </div>
        <small style="color: var(--text-secondary); font-size: 11px;">${msg.fecha}</small>
      </div>
    `).join('');
  }
}

// ===== FUNCIONES DE INTERACCIÓN ===== //

function filterDestinations(query) {
  const destinations = JSON.parse(localStorage.getItem('demo_destinations') || '[]');
  const filtered = destinations.filter(d => 
    d.nombre.toLowerCase().includes(query) || 
    d.descripcion.toLowerCase().includes(query)
  );
  
  const container = document.getElementById('search-results');
  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No se encontraron resultados</p></div>';
  } else {
    container.innerHTML = filtered.map(dest => createDestinationCard(dest)).join('');
  }
  
  attachDestinationCardListeners();
}

function applyFilters() {
  const department = document.getElementById('filter-department')?.value || '';
  const category = document.getElementById('filter-category')?.value || '';
  const price = document.getElementById('filter-price')?.value || '';
  
  loadSearchResults(); // Por ahora recargar todos
}

function toggleFavorite(event, destId) {
  event.stopPropagation();
  
  const destinations = JSON.parse(localStorage.getItem('demo_destinations') || '[]');
  const dest = destinations.find(d => d.id == destId);
  
  if (dest) {
    dest.favorito = !dest.favorito;
    localStorage.setItem('demo_destinations', JSON.stringify(destinations));
    
    // Recargar la vista
    loadSearchResults();
  }
}

function viewDestination(destId) {
  alert(`Ver detalles del destino ${destId}`);
  // TODO: Implementar modal o página de detalles
}

function makeReservation(destId) {
  alert(`Reservar destino ${destId}`);
  // TODO: Implementar flujo de reserva
}

function viewReservation(bookingId) {
  alert(`Ver reserva ${bookingId}`);
}

function cancelReservation(bookingId) {
  if (confirm('¿Estás seguro de que deseas cancelar esta reserva?')) {
    alert(`Reserva ${bookingId} cancelada`);
  }
}

function openMessage(msgId) {
  document.getElementById('messages-list').style.display = 'none';
  document.getElementById('message-detail').style.display = 'flex';
  document.getElementById('message-title').textContent = 'Conversación';
  
  // Demo: Cargar conversación
  loadMessageThread(msgId);
}

function loadMessageThread(msgId) {
  const thread = document.getElementById('messages-thread');
  thread.innerHTML = `
    <div class="message-bubble received">
      <p>Hola, ¿te interesa el tour a las Islas del Maíz?</p>
      <small style="opacity: 0.7;">Hace 2 horas</small>
    </div>
    <div class="message-bubble sent">
      <p>Sí, me interesa mucho. ¿Cuál es el precio?</p>
      <small style="opacity: 0.7;">Hace 1 hora</small>
    </div>
    <div class="message-bubble received">
      <p>El precio es de $120 por persona, incluye transporte y almuerzo</p>
      <small style="opacity: 0.7;">Hace 30 min</small>
    </div>
  `;
}

function sendReply() {
  const input = document.getElementById('reply-input');
  const message = input.value.trim();
  
  if (message) {
    const thread = document.getElementById('messages-thread');
    thread.innerHTML += `
      <div class="message-bubble sent">
        <p>${message}</p>
        <small style="opacity: 0.7;">Ahora</small>
      </div>
    `;
    input.value = '';
    thread.scrollTop = thread.scrollHeight;
  }
}

function saveProfile() {
  const profile = {
    nombre: document.getElementById('profile-name').value,
    email: document.getElementById('profile-email').value,
    telefono: document.getElementById('profile-phone').value,
    pais: document.getElementById('profile-country').value
  };
  
  // Guardar en localStorage (en producción sería una API)
  localStorage.setItem('turista_profile', JSON.stringify(profile));
  
  alert('Perfil actualizado exitosamente');
}

// Cargar perfil existente
document.addEventListener('DOMContentLoaded', () => {
  const profile = JSON.parse(localStorage.getItem('turista_profile') || '{}');
  if (profile.nombre) {
    document.getElementById('profile-name').value = profile.nombre;
    document.getElementById('profile-email').value = profile.email || '';
    document.getElementById('profile-phone').value = profile.telefono || '';
    document.getElementById('profile-country').value = profile.pais || '';
  }
});
