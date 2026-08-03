/**
 * Input validation middleware — no extra dependencies.
 * Each validator returns Express middleware that checks req.body
 * and calls next() or returns a 400 with a descriptive error array.
 */

const validate = (fields) => (req, res, next) => {
  const errors = [];

  for (const [key, rules] of Object.entries(fields)) {
    const value = req.body[key];

    if (rules.required && (value === undefined || value === null || value === '')) {
      errors.push(`${key} is required`);
      continue;
    }

    if (value !== undefined && value !== null && value !== '') {
      if (rules.type === 'string' && typeof value !== 'string') {
        errors.push(`${key} must be a string`);
      }
      if (rules.type === 'number' && typeof value !== 'number') {
        errors.push(`${key} must be a number`);
      }
      if (rules.minLength && String(value).length < rules.minLength) {
        errors.push(`${key} must be at least ${rules.minLength} characters`);
      }
      if (rules.maxLength && String(value).length > rules.maxLength) {
        errors.push(`${key} cannot exceed ${rules.maxLength} characters`);
      }
      if (rules.min !== undefined && Number(value) < rules.min) {
        errors.push(`${key} must be at least ${rules.min}`);
      }
      if (rules.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        errors.push(`${key} must be a valid email address`);
      }
      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${key} must be one of: ${rules.enum.join(', ')}`);
      }
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  next();
};

// Pre-built validators for common schemas
const validateRegister = validate({
  name:     { required: true, type: 'string', minLength: 2, maxLength: 60 },
  email:    { required: true, email: true },
  password: { required: true, type: 'string', minLength: 8 }
});

const validateLogin = validate({
  email:    { required: true, email: true },
  password: { required: true, type: 'string' }
});

const validateCourse = validate({
  title:       { required: true, type: 'string', minLength: 3, maxLength: 100 },
  description: { required: true, type: 'string', minLength: 10, maxLength: 1000 },
  price:       { required: true, type: 'number', min: 0 },
  instructor:  { required: true, type: 'string' },
  category:    {
    required: true,
    enum: ['Web Development', 'Data Science', 'Mobile Development', 'DevOps', 'Cybersecurity', 'AI/ML', 'Database', 'Other']
  }
});

const validateEnrollment = validate({
  courseId: { required: true, type: 'string' }
});

module.exports = { validate, validateRegister, validateLogin, validateCourse, validateEnrollment };
