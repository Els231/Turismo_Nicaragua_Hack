/* ========================================
   LÓGICA REGISTRO
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  setupRoleSelector();
  setupFormValidation();
  setupSubmitHandler();
});

/**
 * Configurar selector de roles
 */
function setupRoleSelector() {
  const roleInputs = document.querySelectorAll('input[name="role"]');
  
  roleInputs.forEach(input => {
    input.addEventListener('change', () => {
      updateRoleSpecificFields();
    });
  });

  // Inicializar campos del primer rol
  updateRoleSpecificFields();
}

/**
 * Actualizar campos específicos según rol
 */
function updateRoleSpecificFields() {
  const selectedRole = document.querySelector('input[name="role"]:checked').value;
  
  // Ocultar todos
  document.getElementById('turistaFields').style.display = 'none';
  document.getElementById('guiaFields').style.display = 'none';
  document.getElementById('emprendedorFields').style.display = 'none';

  // Mostrar campos del rol seleccionado
  const roleFieldsId = `${selectedRole}Fields`;
  const roleFields = document.getElementById(roleFieldsId);
  if (roleFields) {
    roleFields.style.display = 'block';
    
    // Limpiar validación de campos ocultos
    roleFields.querySelectorAll('input[required], select[required]').forEach(field => {
      field.classList.remove('error');
    });
  }

  // Actualizar campo requerido de términos
  const termsCheckbox = document.getElementById('terms');
  termsCheckbox.required = true;
}

/**
 * Configurar validación de formulario
 */
function setupFormValidation() {
  const form = document.getElementById('registerForm');
  
  const inputs = form.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="password"], input[type="number"], select');
  
  inputs.forEach(input => {
    input.addEventListener('blur', () => {
      validateField(input);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateForm()) {
      handleRegister();
    }
  });
}

/**
 * Validar campo individual
 */
function validateField(field) {
  const value = field.value.trim();
  const errorId = `${field.id}Error`;
  const errorElement = document.getElementById(errorId);
  
  if (!errorElement) return true;

  // Validaciones por tipo
  switch (field.id) {
    case 'name':
      if (!value) {
        showError(errorElement, 'El nombre es requerido');
        return false;
      }
      if (value.length < 3) {
        showError(errorElement, 'El nombre debe tener al menos 3 caracteres');
        return false;
      }
      break;

    case 'email':
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value) {
        showError(errorElement, 'El correo es requerido');
        return false;
      }
      if (!emailRegex.test(value)) {
        showError(errorElement, 'Ingresa un correo válido');
        return false;
      }
      break;

    case 'phone':
      if (value && value.length < 8) {
        showError(errorElement, 'Teléfono inválido');
        return false;
      }
      break;

    case 'password':
      if (!value) {
        showError(errorElement, 'La contraseña es requerida');
        return false;
      }
      if (value.length < 8) {
        showError(errorElement, 'La contraseña debe tener al menos 8 caracteres');
        return false;
      }
      // Validar si también está el campo de confirmación
      validateField(document.getElementById('confirmPassword'));
      break;

    case 'confirmPassword':
      const password = document.getElementById('password').value;
      if (value !== password) {
        showError(errorElement, 'Las contraseñas no coinciden');
        return false;
      }
      break;

    case 'terms':
      if (!field.checked) {
        showError(errorElement, 'Debes aceptar los términos y condiciones');
        return false;
      }
      break;
  }

  hideError(errorElement);
  return true;
}

/**
 * Validar formulario completo
 */
function validateForm() {
  const form = document.getElementById('registerForm');
  const fields = form.querySelectorAll('input[required], select[required]');
  let isValid = true;

  fields.forEach(field => {
    // Solo validar campos visibles
    if (field.offsetParent !== null) {
      if (!validateField(field)) {
        isValid = false;
      }
    }
  });

  // Validar términos
  if (!document.getElementById('terms').checked) {
    showError(document.getElementById('termsError'), 'Debes aceptar los términos y condiciones');
    isValid = false;
  }

  return isValid;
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
 * Manejar registro
 */
async function handleRegister() {
  const role = document.querySelector('input[name="role"]:checked').value;
  const submitBtn = document.getElementById('submitBtn');
  const spinner = document.getElementById('spinner');
  const alertDiv = document.getElementById('alert');

  // Recopilar datos básicos
  const userData = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim() || null,
    password: document.getElementById('password').value,
    role
  };

  // Agregar campos específicos por rol
  if (role === 'turista') {
    userData.country = document.getElementById('country').value.trim() || null;
    userData.interests = document.getElementById('interests').value.trim() || null;
  } else if (role === 'guia') {
    userData.languages = document.getElementById('guiaLanguages').value.trim();
    userData.experience_years = parseInt(document.getElementById('guiaExperience').value);
    userData.specialties = document.getElementById('guiaSpecialties').value.trim();
  } else if (role === 'emprendedor') {
    userData.business_name = document.getElementById('businessName').value.trim();
    userData.business_type = document.getElementById('businessType').value;
    userData.business_location = document.getElementById('businessLocation').value.trim();
  }

  // Mostrar loading
  submitBtn.disabled = true;
  spinner.style.display = 'inline-block';

  try {
    // Llamar a la función de registro desde auth.js
    const result = await Auth.register(userData, role);

    if (result.success) {
      showAlert(alertDiv, `¡Bienvenido ${result.user.name}! Redirigiendo...`, 'success');

      // Redirigir al dashboard después de 1.5 segundos
      setTimeout(() => {
        Auth.redirectToDashboard();
      }, 1500);
    } else {
      showAlert(alertDiv, result.error || 'Error al crear la cuenta', 'error');
    }
  } catch (error) {
    console.error('[REGISTRO] Error:', error);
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
