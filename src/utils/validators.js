// Validation patterns
const VALIDATION_PATTERNS = {
  vendor_name: /^[a-zA-Z0-9\s&.,\-()]{3,100}$/,
  keyword: /^[a-zA-Z0-9\s\-.,]{3,50}$/,
  tahun: /^(20[2-9][0-9])$/, // 2020-2099
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^[0-9+\-\s()]{10,20}$/
};

// Dangerous patterns to prevent injection
const DANGEROUS_PATTERNS = [
  /[\"'\\;]/g, // SQL injection
  /<[^>]*>/g, // HTML injection
  /javascript:/gi, // JS injection
  /on\w+\s*=/gi // Event handlers
];

export const validateSearchInput = (input, type = 'vendor') => {
  const errors = [];
  
  // Check if empty
  if (!input || input.trim().length === 0) {
    errors.push(`${type === 'vendor' ? 'Nama vendor' : 'Kata kunci'} tidak boleh kosong`);
    return errors;
  }
  
  const trimmedInput = input.trim();
  
  // Check minimum length
  if (trimmedInput.length < 3) {
    errors.push(`Minimal 3 karakter`);
  }
  
  // Check maximum length
  if (trimmedInput.length > 100) {
    errors.push(`Maksimal 100 karakter`);
  }
  
  // Check for dangerous patterns
  DANGEROUS_PATTERNS.forEach((pattern, index) => {
    if (pattern.test(trimmedInput)) {
      const patternNames = ['SQL injection', 'HTML injection', 'JavaScript injection', 'Event handlers'];
      errors.push(`Input mengandung karakter berbahaya (${patternNames[index]})`);
    }
  });
  
  // Check specific patterns
  if (type === 'vendor' && !VALIDATION_PATTERNS.vendor_name.test(trimmedInput)) {
    errors.push('Nama vendor hanya boleh mengandung huruf, angka, spasi, dan karakter &.,-()');
  }
  
  if (type === 'paket' && !VALIDATION_PATTERNS.keyword.test(trimmedInput)) {
    errors.push('Kata kunci hanya boleh mengandung huruf, angka, spasi, dan karakter -.,');
  }
  
  return errors;
};

export const validateTahun = (tahun) => {
  const errors = [];
  
  if (!tahun) {
    errors.push('Tahun harus diisi');
    return errors;
  }
  
  if (!VALIDATION_PATTERNS.tahun.test(tahun)) {
    errors.push('Format tahun tidak valid (contoh: 2024)');
  }
  
  const tahunNum = parseInt(tahun, 10);
  const currentYear = new Date().getFullYear();
  
  if (tahunNum < 2020) {
    errors.push('Tahun tidak boleh sebelum 2020');
  }
  
  if (tahunNum > currentYear + 1) {
    errors.push(`Tahun tidak boleh melebihi ${currentYear + 1}`);
  }
  
  return errors;
};

export const validateMode = (mode) => {
  const validModes = ['pupr', 'kementerian', 'provinsi_jawa', 'nasional'];
  
  if (!mode) {
    return ['Mode pencarian harus dipilih'];
  }
  
  if (!validModes.includes(mode)) {
    return ['Mode pencarian tidak valid'];
  }
  
  return [];
};

export const validateLimit = (limit) => {
  const errors = [];
  const limitNum = parseInt(limit, 10);
  
  if (isNaN(limitNum)) {
    errors.push('Limit harus berupa angka');
    return errors;
  }
  
  if (limitNum < 1) {
    errors.push('Limit minimal 1');
  }
  
  if (limitNum > 100) {
    errors.push('Limit maksimal 100');
  }
  
  return errors;
};

// Sanitize input
export const sanitizeInput = (input) => {
  if (!input) return '';
  
  let sanitized = input.trim();
  
  // Remove dangerous patterns
  DANGEROUS_PATTERNS.forEach(pattern => {
    sanitized = sanitized.replace(pattern, '');
  });
  
  // Remove extra whitespace
  sanitized = sanitized.replace(/\s+/g, ' ');
  
  return sanitized;
};

// Format validation errors for display
export const formatValidationErrors = (errors) => {
  if (errors.length === 0) return '';
  
  if (errors.length === 1) {
    return errors[0];
  }
  
  return errors.join(', ');
};