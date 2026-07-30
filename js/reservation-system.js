// ===== SISTEMA DE RESERVAS CENTRALIZADO ===== //

class ReservationSystem {
  constructor() {
    this.reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
    this.selectedDestination = null;
  }

  /**
   * Inicia un flujo de reserva
   * @param {Object} destination - Datos del destino/servicio a reservar
   * @param {Function} onComplete - Callback cuando se completa la reserva
   */
  startReservation(destination, onComplete = null) {
    this.selectedDestination = destination;
    this.onComplete = onComplete;
    this.showReservationModal(destination);
  }

  /**
   * Muestra el modal de reserva
   */
  showReservationModal(destination) {
    const modal = document.createElement('div');
    modal.id = 'reservation-modal';
    modal.style.cssText = `
      display: flex;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      z-index: 2000;
      align-items: center;
      justify-content: center;
      animation: fadeIn 0.3s ease;
    `;

    modal.innerHTML = `
      <div style="background: white; border-radius: 12px; padding: 30px; max-width: 600px; width: 90%; max-height: 90vh; overflow-y: auto; box-shadow: 0 10px 40px rgba(0,0,0,0.2);">
        <button style="position: absolute; top: 15px; right: 15px; background: none; border: none; font-size: 24px; cursor: pointer;" onclick="document.getElementById('reservation-modal').remove()">✕</button>
        
        <h2 style="margin-top: 0; margin-bottom: 8px;">Reservar: ${destination.nombre}</h2>
        <p style="color: var(--text-secondary); margin-bottom: 25px;">Completa los datos para confirmar tu reserva</p>

        <form id="reservation-form" style="display: flex; flex-direction: column; gap: 15px;">
          <!-- Información de Contacto -->
          <div>
            <h4 style="margin: 0 0 12px; font-size: 14px; color: var(--text-primary);">Información de Contacto</h4>
            
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
              <div>
                <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">Nombre Completo</label>
                <input type="text" name="nombre" class="form-input" required style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;">
              </div>
              <div>
                <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">Email</label>
                <input type="email" name="email" class="form-input" required style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;">
              </div>
            </div>

            <div style="margin-top: 12px;">
              <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">Teléfono</label>
              <input type="tel" name="telefono" class="form-input" required style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;">
            </div>
          </div>

          <hr style="border: none; border-top: 1px solid var(--border-color); margin: 15px 0;">

          <!-- Detalles de Reserva -->
          <div>
            <h4 style="margin: 0 0 12px; font-size: 14px; color: var(--text-primary);">Detalles de la Reserva</h4>
            
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;">
              <div>
                <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">Fecha de Inicio</label>
                <input type="date" name="fecha_inicio" required style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;">
              </div>
              <div>
                <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">Fecha de Fin</label>
                <input type="date" name="fecha_fin" required style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;">
              </div>
            </div>

            <div style="margin-top: 12px;">
              <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">Número de Personas</label>
              <input type="number" name="personas" min="1" value="1" required style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;">
            </div>
          </div>

          <hr style="border: none; border-top: 1px solid var(--border-color); margin: 15px 0;">

          <!-- Resumen de Precios -->
          <div style="background: var(--bg-secondary); border-radius: 8px; padding: 15px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
              <span>Precio por noche/persona</span>
              <strong>$${destination.precio}</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
              <span>Personas</span>
              <strong id="precio-personas">1</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
              <span>Noches</span>
              <strong id="precio-noches">1</strong>
            </div>
            <hr style="border: none; border-top: 1px solid var(--border-color); margin: 10px 0;">
            <div style="display: flex; justify-content: space-between;">
              <span style="font-weight: 600;">Total</span>
              <strong id="precio-total" style="color: var(--color-primary); font-size: 16px;">$${destination.precio}</strong>
            </div>
          </div>

          <!-- Términos y Condiciones -->
          <label style="display: flex; align-items: center; gap: 10px; font-size: 13px;">
            <input type="checkbox" name="terminos" required>
            <span>Acepto los términos y condiciones</span>
          </label>

          <!-- Botones -->
          <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 20px;">
            <button type="button" class="btn btn-secondary" onclick="document.getElementById('reservation-modal').remove()" style="width: 100%;">Cancelar</button>
            <button type="submit" class="btn btn-primary" style="width: 100%;">Confirmar Reserva</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(modal);

    // Eventos
    const form = modal.querySelector('#reservation-form');
    const inputPersonas = form.querySelector('input[name="personas"]');
    const inputFechaInicio = form.querySelector('input[name="fecha_inicio"]');
    const inputFechaFin = form.querySelector('input[name="fecha_fin"]');

    const updatePrice = () => {
      const personas = parseInt(inputPersonas.value) || 1;
      const inicio = new Date(inputFechaInicio.value);
      const fin = new Date(inputFechaFin.value);
      const noches = Math.max(1, Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24)));

      const total = destination.precio * personas * noches;

      document.getElementById('precio-personas').textContent = personas;
      document.getElementById('precio-noches').textContent = noches;
      document.getElementById('precio-total').textContent = `$${total.toFixed(2)}`;
    };

    inputPersonas.addEventListener('change', updatePrice);
    inputFechaInicio.addEventListener('change', updatePrice);
    inputFechaFin.addEventListener('change', updatePrice);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.confirmReservation(form, destination);
    });
  }

  /**
   * Confirma la reserva
   */
  confirmReservation(form, destination) {
    const formData = new FormData(form);
    
    const reservation = {
      id: 'RES-' + Date.now(),
      destino: destination.nombre,
      destino_id: destination.id,
      cliente_nombre: formData.get('nombre'),
      cliente_email: formData.get('email'),
      cliente_telefono: formData.get('telefono'),
      fecha_inicio: formData.get('fecha_inicio'),
      fecha_fin: formData.get('fecha_fin'),
      personas: parseInt(formData.get('personas')),
      precio_total: this.calculatePrice(destination, formData),
      estado: 'pending',
      fecha_reserva: new Date().toISOString(),
      notas: ''
    };

    this.reservations.push(reservation);
    localStorage.setItem('reservations', JSON.stringify(this.reservations));

    document.getElementById('reservation-modal').remove();

    // Mostrar confirmación
    this.showConfirmation(reservation);

    // Callback
    if (this.onComplete) {
      this.onComplete(reservation);
    }
  }

  /**
   * Calcula el precio total
   */
  calculatePrice(destination, formData) {
    const personas = parseInt(formData.get('personas')) || 1;
    const inicio = new Date(formData.get('fecha_inicio'));
    const fin = new Date(formData.get('fecha_fin'));
    const noches = Math.max(1, Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24)));

    return destination.precio * personas * noches;
  }

  /**
   * Muestra modal de confirmación
   */
  showConfirmation(reservation) {
    const modal = document.createElement('div');
    modal.style.cssText = `
      display: flex;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      z-index: 2000;
      align-items: center;
      justify-content: center;
    `;

    modal.innerHTML = `
      <div style="background: white; border-radius: 12px; padding: 40px; text-align: center; max-width: 400px; box-shadow: 0 10px 40px rgba(0,0,0,0.2);">
        <div style="font-size: 48px; margin-bottom: 15px;">✓</div>
        <h2 style="margin: 0 0 10px; color: var(--color-primary);">¡Reserva Confirmada!</h2>
        <p style="color: var(--text-secondary); margin-bottom: 20px;">Tu reserva ha sido registrada exitosamente</p>
        
        <div style="background: var(--bg-secondary); border-radius: 8px; padding: 15px; text-align: left; margin-bottom: 20px; font-size: 13px;">
          <div style="margin-bottom: 8px;"><strong>Número de Reserva:</strong> ${reservation.id}</div>
          <div style="margin-bottom: 8px;"><strong>Destino:</strong> ${reservation.destino}</div>
          <div style="margin-bottom: 8px;"><strong>Fechas:</strong> ${reservation.fecha_inicio} a ${reservation.fecha_fin}</div>
          <div style="margin-bottom: 8px;"><strong>Personas:</strong> ${reservation.personas}</div>
          <div><strong>Total:</strong> $${reservation.precio_total.toFixed(2)}</div>
        </div>

        <p style="color: var(--text-secondary); font-size: 12px; margin-bottom: 20px;">Te hemos enviado un email de confirmación a ${reservation.cliente_email}</p>

        <button class="btn btn-primary" onclick="this.closest('div').parentElement.remove(); location.reload();" style="width: 100%;">Continuar</button>
      </div>
    `;

    document.body.appendChild(modal);
  }

  /**
   * Obtiene las reservas del usuario actual
   */
  getUserReservations(userEmail) {
    return this.reservations.filter(r => r.cliente_email === userEmail);
  }

  /**
   * Obtiene las reservas por estado
   */
  getReservationsByStatus(status) {
    return this.reservations.filter(r => r.estado === status);
  }

  /**
   * Cancela una reserva
   */
  cancelReservation(reservationId) {
    const reservation = this.reservations.find(r => r.id === reservationId);
    if (reservation) {
      reservation.estado = 'cancelled';
      localStorage.setItem('reservations', JSON.stringify(this.reservations));
      return true;
    }
    return false;
  }

  /**
   * Actualiza el estado de una reserva
   */
  updateReservationStatus(reservationId, newStatus) {
    const reservation = this.reservations.find(r => r.id === reservationId);
    if (reservation) {
      reservation.estado = newStatus;
      localStorage.setItem('reservations', JSON.stringify(this.reservations));
      return true;
    }
    return false;
  }

  /**
   * Obtiene todas las reservas
   */
  getAllReservations() {
    return this.reservations;
  }

  /**
   * Calcula ingresos por período
   */
  calculateRevenue(startDate, endDate) {
    const filteredReservations = this.reservations.filter(r => {
      const reservaDate = new Date(r.fecha_reserva);
      return reservaDate >= new Date(startDate) && reservaDate <= new Date(endDate) && r.estado !== 'cancelled';
    });

    return filteredReservations.reduce((sum, r) => sum + r.precio_total, 0);
  }

  /**
   * Obtiene estadísticas
   */
  getStatistics() {
    return {
      totalReservations: this.reservations.length,
      pendingReservations: this.reservations.filter(r => r.estado === 'pending').length,
      confirmedReservations: this.reservations.filter(r => r.estado === 'confirmed').length,
      completedReservations: this.reservations.filter(r => r.estado === 'completed').length,
      cancelledReservations: this.reservations.filter(r => r.estado === 'cancelled').length,
      totalRevenue: this.reservations
        .filter(r => r.estado !== 'cancelled')
        .reduce((sum, r) => sum + r.precio_total, 0)
    };
  }
}

// Instancia global
const reservationSystem = new ReservationSystem();
