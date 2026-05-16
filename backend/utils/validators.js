const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  // Minimum 8 characters, at least one uppercase, one lowercase, one digit
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

const validatePhoneNumber = (phone) => {
  const phoneRegex = /^\+?[\d\s\-()]{10,}$/;
  return phoneRegex.test(phone);
};

const validateRequirement = (data) => {
  const errors = [];

  if (!data.title || data.title.trim().length === 0) {
    errors.push('Title is required');
  }

  if (!data.description || data.description.trim().length === 0) {
    errors.push('Description is required');
  }

  if (!data.deadline) {
    errors.push('Deadline is required');
  } else if (new Date(data.deadline) <= new Date()) {
    errors.push('Deadline must be in the future');
  }

  if (!data.allowed_file_types || data.allowed_file_types.length === 0) {
    errors.push('Allowed file types are required');
  }

  if (!data.priority || !['required', 'optional', 'urgent'].includes(data.priority)) {
    errors.push('Valid priority is required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  validateEmail,
  validatePassword,
  validatePhoneNumber,
  validateRequirement
};
