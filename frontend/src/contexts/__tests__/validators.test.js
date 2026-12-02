// utils/__tests__/validators.test.js
import { validateSearchInput, validateTahun, validateMode } from '../validators';

describe('Validators', () => {
  describe('validateSearchInput', () => {
    test('should return error for empty input', () => {
      const result = validateSearchInput('', 'vendor');
      expect(result).toContain('Nama vendor tidak boleh kosong');
    });

    test('should return error for input too short', () => {
      const result = validateSearchInput('ab', 'vendor');
      expect(result).toContain('Minimal 3 karakter');
    });

    test('should return error for input too long', () => {
      const longInput = 'a'.repeat(101);
      const result = validateSearchInput(longInput, 'vendor');
      expect(result).toContain('Maksimal 100 karakter');
    });

    test('should pass for valid input', () => {
      const result = validateSearchInput('Adhi Karya', 'vendor');
      expect(result).toHaveLength(0);
    });
  });

  describe('validateTahun', () => {
    test('should return error for invalid tahun', () => {
      const result = validateTahun('2022');
      expect(result).toContain('Tahun harus antara 2023-2026');
    });

    test('should pass for valid tahun', () => {
      const result = validateTahun('2025');
      expect(result).toHaveLength(0);
    });

    test('should pass for 2026', () => {
      const result = validateTahun('2026');
      expect(result).toHaveLength(0);
    });
  });

  describe('validateMode', () => {
    test('should return error for invalid mode', () => {
      const result = validateMode('invalid_mode');
      expect(result).toContain('Mode pencarian tidak valid');
    });

    test('should pass for valid mode', () => {
      const result = validateMode('pupr');
      expect(result).toHaveLength(0);
    });
  });
});