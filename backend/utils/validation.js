// Validation utilities
const validator = require('validator');

const validateEmail = (email) => {
  return validator.isEmail(email);
};

const validatePhone = (phone) => {
  return validator.isMobilePhone(phone);
};

const validatePassword = (password) => {
  return password && password.length >= 6;
};

const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return validator.escape(input.trim());
};

const validateCaseNumber = (caseNumber) => {
  return /^[A-Z0-9]+$/i.test(caseNumber);
};

module.exports = {
  validateEmail,
  validatePhone,
  validatePassword,
  sanitizeInput,
  validateCaseNumber
};