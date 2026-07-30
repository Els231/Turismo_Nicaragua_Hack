/* ========================================
   LÓGICA LOGIN
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  setupFormValidation();
  setupSubmitHandler();
});

/**
 * Configurar validación de formulario
 */
function setupFormValidation() {
  const form = document.getElementById('loginForm');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');

  emailInput.addEventListener('blur', () => {
    validateEmail();
  });

  passwordInput.addEventListener('blur', () => {
    validatePassword();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateForm()) {
      handleLogin();
    }
  });
}

/**
 * Validar email
 */
function validateEmail() {
  const email = document.getElementById('email').value;
  const emailError = document.getElementById('emailError');
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email) {
    showError(emailError, 'El correo es requerido');
    return false;
  }

  if (!regex.test(email)) {
    showError(emailError, 'Ingresa un correo válido');
    return false;
  }

  hideError(emailError);
  return true;
}

/**
 * Validar contraseña
 */
function validatePassword() {
  const password = document.getElementById('password').value;
  const passwordError = document.getElementById('passwordError');

  if (!password) {
    showError(passwordError, 'La contraseña es requerida');
    return false;
  }

  if (password.length < 6) {
    showError(passwordError, 'La contraseña debe tener al menos 6 caracteres');
    return false;
  }

  hideError(passwordError);
  return true;
}

/**
 * Validar formulario completo
 */
function validateForm() {
  return validateEmail() && validatePassword();
}

/**
 * Mostrar error
 */
function showError(element, message) {
  element.textContent = message;
  element.classList.add('show');
}

/**
 * Ocultar error
 */
function hideError(element) {
  element.textContent = '';
  element.classList.remove('show');
}

/**
 * Manejar login
 */
async function handleLogin() {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const role = document.querySelector('input[name="role"]:checked').value;
  const submitBtn = document.getElementById('submitBtn');
  const spinner = document.getElementById('spinner');
  const alertDiv = document.getElementById('alert');

  // Mostrar loading
  submitBtn.disabled = true;
  spinner.style.display = 'inline-block';

  try {
    // Llamar a la función de login desde auth.js
    const result = await Auth.login(email, password, role);

    if (result.success) {
      // Mostrar mensaje de éxito
      showAlert(alertDiv, `¡Bienvenido ${result.user.name}!`, 'success');

      // Redirigir al dashboard después de 1 segundo
      setTimeout(() => {
        Auth.redirectToDashboard();
      }, 1000);
    } else {
      showAlert(alertDiv, result.error || 'Error en el inicio de sesión', 'error');
    }
  } catch (error) {
    console.error('[LOGIN] Error:', error);
    showAlert(alertDiv, 'Ocurrió un error. Intenta nuevamente.', 'error');
  } finally {
    // Ocultar loading
    submitBtn.disabled = false;
    spinner.style.display = 'none';
  }
}

/**
 * Mostrar alerta
 */
function showAlert(container, message, type) {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;
  
  container.innerHTML = '';
  container.appendChild(alert);

  // Auto-desaparecer después de 5 segundos si es error
  if (type === 'error') {
    setTimeout(() => {
      alert.remove();
    }, 5000);
  }
}
