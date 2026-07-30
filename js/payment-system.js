// ===== SISTEMA DE PAGOS CENTRALIZADO ===== //

class PaymentSystem {
  constructor() {
    this.payments = JSON.parse(localStorage.getItem('payments') || '[]');
    this.transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
  }

  /**
   * Inicia un proceso de pago
   * @param {Object} reservation - Datos de la reserva a pagar
   * @param {Function} onSuccess - Callback cuando el pago es exitoso
   */
  processPayment(reservation, onSuccess = null) {
    this.showPaymentModal(reservation, onSuccess);
  }

  /**
   * Muestra el modal de pago
   */
  showPaymentModal(reservation, onSuccess) {
    const modal = document.createElement('div');
    modal.id = 'payment-modal';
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
      <div style="background: white; border-radius: 12px; padding: 30px; max-width: 500px; width: 90%; box-shadow: 0 10px 40px rgba(0,0,0,0.2);">
        <h2 style="margin-top: 0; margin-bottom: 8px;">Confirmar Pago</h2>
        <p style="color: var(--text-secondary); margin-bottom: 25px;">Elige tu método de pago preferido</p>

        <!-- RESUMEN DE PAGO -->
        <div style="background: var(--bg-secondary); border-radius: 8px; padding: 15px; margin-bottom: 25px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px;">
            <span>Destino:</span>
            <strong>${reservation.destino}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px;">
            <span>Personas:</span>
            <strong>${reservation.personas}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px;">
            <span>Fechas:</span>
            <strong>${reservation.fecha_inicio} a ${reservation.fecha_fin}</strong>
          </div>
          <hr style="border: none; border-top: 1px solid var(--border-color); margin: 10px 0;">
          <div style="display: flex; justify-content: space-between;">
            <span style="font-weight: 600;">Total a Pagar:</span>
            <strong style="color: var(--color-primary); font-size: 18px;">$${reservation.precio_total.toFixed(2)}</strong>
          </div>
        </div>

        <!-- MÉTODOS DE PAGO -->
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 20px;">
          <!-- TARJETA DE CRÉDITO -->
          <button onclick="selectPaymentMethod('card', ${JSON.stringify(reservation).replace(/"/g, '&quot;')}, this)" style="
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 15px;
            border: 2px solid var(--border-color);
            border-radius: 8px;
            background: white;
            cursor: pointer;
            transition: all 0.2s ease;
          " onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--border-color)'">
            <div style="font-size: 32px;">💳</div>
            <div style="text-align: left; flex: 1;">
              <strong>Tarjeta de Crédito/Débito</strong>
              <p style="margin: 4px 0; font-size: 12px; color: var(--text-secondary);">Visa, Mastercard, American Express</p>
            </div>
            <div style="font-size: 20px;">→</div>
          </button>

          <!-- PAYPAL -->
          <button onclick="selectPaymentMethod('paypal', ${JSON.stringify(reservation).replace(/"/g, '&quot;')}, this)" style="
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 15px;
            border: 2px solid var(--border-color);
            border-radius: 8px;
            background: white;
            cursor: pointer;
            transition: all 0.2s ease;
          " onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--border-color)'">
            <div style="font-size: 32px;">🌐</div>
            <div style="text-align: left; flex: 1;">
              <strong>PayPal</strong>
              <p style="margin: 4px 0; font-size: 12px; color: var(--text-secondary);">Pago seguro con tu cuenta PayPal</p>
            </div>
            <div style="font-size: 20px;">→</div>
          </button>

          <!-- TRANSFERENCIA BANCARIA -->
          <button onclick="selectPaymentMethod('transfer', ${JSON.stringify(reservation).replace(/"/g, '&quot;')}, this)" style="
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 15px;
            border: 2px solid var(--border-color);
            border-radius: 8px;
            background: white;
            cursor: pointer;
            transition: all 0.2s ease;
          " onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--border-color)'">
            <div style="font-size: 32px;">🏦</div>
            <div style="text-align: left; flex: 1;">
              <strong>Transferencia Bancaria</strong>
              <p style="margin: 4px 0; font-size: 12px; color: var(--text-secondary);">Directa a nuestra cuenta</p>
            </div>
            <div style="font-size: 20px;">→</div>
          </button>

          <!-- EFECTIVO EN MOSTRADOR -->
          <button onclick="selectPaymentMethod('cash', ${JSON.stringify(reservation).replace(/"/g, '&quot;')}, this)" style="
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 15px;
            border: 2px solid var(--border-color);
            border-radius: 8px;
            background: white;
            cursor: pointer;
            transition: all 0.2s ease;
          " onmouseover="this.style.borderColor='var(--color-primary)'" onmouseout="this.style.borderColor='var(--border-color)'">
            <div style="font-size: 32px;">💵</div>
            <div style="text-align: left; flex: 1;">
              <strong>Pagar en Mostrador</strong>
              <p style="margin: 4px 0; font-size: 12px; color: var(--text-secondary);">Efectivo o cheque en ubicación</p>
            </div>
            <div style="font-size: 20px;">→</div>
          </button>
        </div>

        <!-- BOTÓN CANCELAR -->
        <button class="btn btn-secondary" onclick="document.getElementById('payment-modal').remove()" style="width: 100%;">Cancelar</button>
      </div>
    `;

    document.body.appendChild(modal);
  }

  /**
   * Procesa un pago con tarjeta
   */
  processCardPayment(reservation, onSuccess) {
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
      <div style="background: white; border-radius: 12px; padding: 30px; max-width: 450px; width: 90%; box-shadow: 0 10px 40px rgba(0,0,0,0.2);">
        <h2 style="margin-top: 0;">Detalles de la Tarjeta</h2>
        
        <form id="card-form" style="display: flex; flex-direction: column; gap: 15px;">
          <div>
            <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">Número de Tarjeta</label>
            <input type="text" placeholder="1234 5678 9012 3456" maxlength="19" style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;" required>
          </div>

          <div>
            <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">Titular de la Tarjeta</label>
            <input type="text" placeholder="Nombre Completo" style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;" required>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div>
              <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">Vencimiento</label>
              <input type="text" placeholder="MM/YY" maxlength="5" style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;" required>
            </div>
            <div>
              <label style="display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px;">CVV</label>
              <input type="text" placeholder="123" maxlength="4" style="width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: 6px;" required>
            </div>
          </div>

          <div style="background: var(--bg-secondary); border-radius: 8px; padding: 12px; font-size: 13px;">
            <strong>Total: $${reservation.precio_total.toFixed(2)}</strong>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <button type="button" class="btn btn-secondary" onclick="document.getElementById('payment-modal').remove()">Cancelar</button>
            <button type="submit" class="btn btn-primary">Pagar</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById('payment-modal').replaceWith(modal);

    const form = modal.querySelector('#card-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.completePayment(reservation, 'card', onSuccess);
    });
  }

  /**
   * Completa un pago
   */
  completePayment(reservation, method, onSuccess) {
    const payment = {
      id: 'PAY-' + Date.now(),
      reservation_id: reservation.id,
      monto: reservation.precio_total,
      metodo: method,
      estado: 'completed',
      fecha: new Date().toISOString()
    };

    this.payments.push(payment);
    
    const transaction = {
      id: 'TRX-' + Date.now(),
      payment_id: payment.id,
      tipo: 'income',
      monto: reservation.precio_total,
      descripcion: `Pago de reserva ${reservation.id}`,
      estado: 'completed',
      fecha: new Date().toISOString()
    };

    this.transactions.push(transaction);

    localStorage.setItem('payments', JSON.stringify(this.payments));
    localStorage.setItem('transactions', JSON.stringify(this.transactions));

    if (document.getElementById('payment-modal')) {
      document.getElementById('payment-modal').remove();
    }

    this.showPaymentSuccess(reservation, method, onSuccess);
  }

  /**
   * Muestra modal de éxito
   */
  showPaymentSuccess(reservation, method, onSuccess) {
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
        <h2 style="margin: 0 0 10px; color: var(--color-primary);">¡Pago Exitoso!</h2>
        <p style="color: var(--text-secondary); margin-bottom: 20px;">Tu pago ha sido procesado correctamente</p>
        
        <div style="background: var(--bg-secondary); border-radius: 8px; padding: 15px; text-align: left; margin-bottom: 20px; font-size: 13px;">
          <div style="margin-bottom: 8px;"><strong>ID de Pago:</strong> PAY-${Date.now()}</div>
          <div style="margin-bottom: 8px;"><strong>Monto:</strong> $${reservation.precio_total.toFixed(2)}</div>
          <div><strong>Método:</strong> ${method === 'card' ? 'Tarjeta de Crédito' : method === 'paypal' ? 'PayPal' : method === 'transfer' ? 'Transferencia Bancaria' : 'Efectivo'}</div>
        </div>

        <button class="btn btn-primary" onclick="this.closest('div').parentElement.remove();" style="width: 100%;">Continuar</button>
      </div>
    `;

    document.body.appendChild(modal);

    if (onSuccess) {
      onSuccess();
    }
  }

  /**
   * Obtiene el historial de pagos
   */
  getPaymentHistory(userEmail = null) {
    return this.payments;
  }

  /**
   * Obtiene estadísticas de pagos
   */
  getPaymentStats() {
    return {
      totalPayments: this.payments.length,
      completedPayments: this.payments.filter(p => p.estado === 'completed').length,
      pendingPayments: this.payments.filter(p => p.estado === 'pending').length,
      totalAmount: this.payments
        .filter(p => p.estado === 'completed')
        .reduce((sum, p) => sum + p.monto, 0)
    };
  }

  /**
   * Reembolsa un pago
   */
  refundPayment(paymentId, reason) {
    const payment = this.payments.find(p => p.id === paymentId);
    if (payment) {
      payment.estado = 'refunded';
      
      const refund = {
        id: 'REF-' + Date.now(),
        payment_id: paymentId,
        tipo: 'refund',
        monto: -payment.monto,
        descripcion: `Reembolso: ${reason}`,
        estado: 'completed',
        fecha: new Date().toISOString()
      };

      this.transactions.push(refund);
      localStorage.setItem('payments', JSON.stringify(this.payments));
      localStorage.setItem('transactions', JSON.stringify(this.transactions));
      
      return true;
    }
    return false;
  }
}

// Instancia global
const paymentSystem = new PaymentSystem();

// Función auxiliar para seleccionar método de pago
function selectPaymentMethod(method, reservation, btn) {
  if (method === 'card') {
    paymentSystem.processCardPayment(reservation);
  } else {
    paymentSystem.completePayment(reservation, method);
  }
}
