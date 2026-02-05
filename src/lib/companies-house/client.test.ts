import { describe, it, expect } from 'vitest';
import { padCompanyNumber } from './client';

describe('Companies House Client', () => {
  describe('padCompanyNumber', () => {
    it('should pad numeric company numbers to 8 digits', () => {
      expect(padCompanyNumber('123456')).toBe('00123456');
      expect(padCompanyNumber('1234567')).toBe('01234567');
      expect(padCompanyNumber('12345678')).toBe('12345678');
    });

    it('should handle company numbers with leading zeros', () => {
      expect(padCompanyNumber('00123456')).toBe('00123456');
      expect(padCompanyNumber('0123456')).toBe('00123456');
    });

    it('should handle Scottish company numbers (SC prefix)', () => {
      expect(padCompanyNumber('SC123456')).toBe('SC123456');
      expect(padCompanyNumber('SC12345')).toBe('SC012345');
      expect(padCompanyNumber('sc123456')).toBe('SC123456');
    });

    it('should handle Northern Ireland company numbers (NI prefix)', () => {
      expect(padCompanyNumber('NI123456')).toBe('NI123456');
      expect(padCompanyNumber('NI12345')).toBe('NI012345');
    });

    it('should handle LLP numbers (OC prefix)', () => {
      expect(padCompanyNumber('OC123456')).toBe('OC123456');
      expect(padCompanyNumber('OC12345')).toBe('OC012345');
    });

    it('should trim whitespace', () => {
      expect(padCompanyNumber(' 12345678 ')).toBe('12345678');
      expect(padCompanyNumber('  SC123456  ')).toBe('SC123456');
    });
  });
});
