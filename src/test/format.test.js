import { describe, it, expect } from 'vitest';
import { formatBytes, formatDuration, truncate, statusColor } from '../utils/format';

describe('formatBytes', () => {
  it('formats 0 bytes', () => expect(formatBytes(0)).toBe('0 B'));
  it('formats kilobytes', () => expect(formatBytes(1024)).toBe('1.0 KB'));
  it('formats megabytes', () => expect(formatBytes(1048576)).toBe('1.0 MB'));
});

describe('formatDuration', () => {
  it('returns — for null', () => expect(formatDuration(null)).toBe('—'));
  it('formats ms', () => expect(formatDuration(250)).toBe('250ms'));
  it('formats seconds', () => expect(formatDuration(2500)).toBe('2.50s'));
});

describe('truncate', () => {
  it('passes short strings', () => expect(truncate('hello', 10)).toBe('hello'));
  it('truncates long strings', () => expect(truncate('abcdefghijk', 5)).toBe('abcde…'));
  it('handles empty string', () => expect(truncate('')).toBe(''));
});

describe('statusColor', () => {
  it('returns green for 200', () => expect(statusColor(200)).toBe('green'));
  it('returns yellow for 400', () => expect(statusColor(400)).toBe('yellow'));
  it('returns red for 500', () => expect(statusColor(500)).toBe('red'));
  it('returns muted for null', () => expect(statusColor(null)).toBe('muted'));
});
