export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function validatePassword(password) {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.';
  }
  return '';
}

export function validateItemReport(values, type = 'lost') {
  const errors = {};
  if (!values.name?.trim() || values.name.trim().length < 3) {
    errors.name = 'Please enter a descriptive item name (at least 3 characters).';
  }
  if (!values.category) {
    errors.category = 'Please select an item category.';
  }
  if (!values.description?.trim() || values.description.trim().length < 10) {
    errors.description = 'Please provide at least 10 characters describing the item.';
  }
  if (!values.color?.trim()) {
    errors.color = 'Please specify the primary colour.';
  }
  if (!values.dateTime || Number.isNaN(new Date(values.dateTime).getTime())) {
    errors.dateTime = `Please select the ${type === 'lost' ? 'lost' : 'found'} date and time.`;
  }
  if (!values.location?.trim() || values.location.trim().length < 3) {
    errors.location = `Please enter the general ${type === 'lost' ? 'lost' : 'found'} location.`;
  }
  if (type === 'lost' && (!values.distinguishingFeatures?.trim() || values.distinguishingFeatures.trim().length < 4)) {
    errors.distinguishingFeatures = 'Please note any distinguishing features to assist matching.';
  }
  if (type === 'found') {
    if (!values.condition) {
      errors.condition = 'Please select the item condition.';
    }
    if (!values.privateDetails?.trim() || values.privateDetails.trim().length < 4) {
      errors.privateDetails = 'Please enter private verification details (at least 4 characters, never shown publicly).';
    }
  }
  return errors;
}
