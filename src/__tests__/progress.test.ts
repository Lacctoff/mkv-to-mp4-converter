import { parseProgressLine, formatTime, formatDuration } from '../utils/progress';

describe('Progress Utils', () => {
  describe('parseProgressLine', () => {
    it('should parse progress line with time information', () => {
      const line = 'out_time_ms=5000000\nframe=120\nfps=24.0\nbitrate=1000kbits/s';
      const result = parseProgressLine(line, 10); // 10 seconds total duration
      
      expect(result).toEqual({
        percent: 50, // 5 seconds out of 10 seconds
        time: '00:00:05',
        frame: 120,
        fps: 24.0,
        bitrate: '1000kbits/s'
      });
    });

    it('should handle frame-only progress', () => {
      const line = 'frame=250';
      const result = parseProgressLine(line, 0);
      
      expect(result).toEqual({
        percent: 0,
        time: '00:00:00',
        frame: 250,
        fps: 0,
        bitrate: '0kbits/s'
      });
    });

    it('should return null for invalid input', () => {
      const line = 'invalid line';
      const result = parseProgressLine(line, 10);
      
      expect(result).toBeNull();
    });

    it('should cap percent at 100', () => {
      const line = 'out_time_ms=15000000'; // 15 seconds
      const result = parseProgressLine(line, 10); // 10 seconds total
      
      expect(result?.percent).toBe(100);
    });
  });

  describe('formatTime', () => {
    it('should format seconds correctly', () => {
      expect(formatTime(0)).toBe('00:00:00');
      expect(formatTime(30)).toBe('00:00:30');
      expect(formatTime(90)).toBe('00:01:30');
      expect(formatTime(3661)).toBe('01:01:01');
    });
  });

  describe('formatDuration', () => {
    it('should format duration correctly', () => {
      expect(formatDuration(30.5)).toBe('30.5s');
      expect(formatDuration(90)).toBe('1m 30.0s');
      expect(formatDuration(3661)).toBe('1h 1m 1.0s');
    });
  });
});
