/* ========================================
   LÓGICA LANDING PAGE
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  loadDestinations();
  setupEventListeners();
  updateStats();
});

/**
 * Cargar destinos destacados
 */
async function loadDestinations() {
  const carousel = document.getElementById('destinosCarousel');
  
  // Datos mock mientras el backend está en desarrollo
  const mockDestinations = [
    { id: 1, name: 'Lago de Nicaragua', emoji: '🌊', description: 'La isla de Granada con sus paisajes únicos' },
    { id: 2, name: 'Islas del Maíz', emoji: '🏝️', description: 'Paraíso tropical con playas de arena blanca' },
    { id: 3, name: 'San Juan del Sur', emoji: '🌅', description: 'Pueblo colonial con vibrante vida nocturna' },
    { id: 4, name: 'Ometepe', emoji: '⛰️', description: 'Isla volcánica con naturaleza pristina' },
    { id: 5, name: 'Masaya', emoji: '🔥', description: 'Volcán activo y mercado de artesanías' },
    { id: 6, name: 'Montelimar', emoji: '🏖️', description: 'Playas de arena negra volcánica' }
  ];
  
  carousel.innerHTML = mockDestinations.map(destination => `
    <div class="destination-card">
      <div class="destination-image">${destination.emoji}</div>
      <div class="destination-content">
        <h3>${destination.name}</h3>
        <p>${destination.description}</p>
        <button class="btn btn-primary btn-small" onclick="goToDestination(${destination.id})">
          Ver Destino
        </button>
      </div>
    </div>
  `).join('');
}

/**
 * Ir a página de destino
 */
function goToDestination(destinationId) {
  if (Auth.isAuthenticated()) {
    window.location.href = `/pages/turista/destino.html?id=${destinationId}`;
  } else {
    window.location.href = '/pages/login.html';
  }
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
  const btnExplorar = document.getElementById('btn-explorar');
  
  if (btnExplorar) {
    btnExplorar.addEventListener('click', (e) => {
      e.preventDefault();
      if (Auth.isAuthenticated()) {
        Auth.redirectToDashboard();
      } else {
        window.location.href = '/pages/login.html';
      }
    });
  }

  // Scroll suave para anclas
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href !== '#') {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  });
}

/**
 * Actualizar estadísticas
 */
async function updateStats() {
  // TODO: Conectar con API real
  const stats = {
    users: 5234,
    destinations: 145,
    guides: 89,
    businesses: 234
  };
  
  document.getElementById('stat-users').textContent = stats.users.toLocaleString();
  document.getElementById('stat-destinations').textContent = stats.destinations;
  document.getElementById('stat-guides').textContent = stats.guides;
  document.getElementById('stat-businesses').textContent = stats.businesses;
}
