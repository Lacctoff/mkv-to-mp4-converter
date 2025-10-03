import { isMkvFile, isMp4File, getTempOutputFile } from '../utils/validation';

describe('Validation Utils', () => {
  describe('isMkvFile', () => {
    it('should return true for .mkv files', () => {
      expect(isMkvFile('test.mkv')).toBe(true);
      expect(isMkvFile('test.MKV')).toBe(true);
      expect(isMkvFile('/path/to/test.mkv')).toBe(true);
    });

    it('should return false for non-mkv files', () => {
      expect(isMkvFile('test.mp4')).toBe(false);
      expect(isMkvFile('test.avi')).toBe(false);
      expect(isMkvFile('test')).toBe(false);
    });
  });

  describe('isMp4File', () => {
    it('should return true for .mp4 files', () => {
      expect(isMp4File('test.mp4')).toBe(true);
      expect(isMp4File('test.MP4')).toBe(true);
      expect(isMp4File('/path/to/test.mp4')).toBe(true);
    });

    it('should return false for non-mp4 files', () => {
      expect(isMp4File('test.mkv')).toBe(false);
      expect(isMp4File('test.avi')).toBe(false);
      expect(isMp4File('test')).toBe(false);
    });
  });

  describe('getTempOutputFile', () => {
    it('should generate temp filename in same directory', () => {
      const tempFile = getTempOutputFile('/path/to/output.mp4');
      expect(tempFile).toMatch(/^\/path\/to\/temp-\d+-[a-z0-9]+\.mp4$/);
    });

    it('should generate unique temp filenames', () => {
      const temp1 = getTempOutputFile('output.mp4');
      const temp2 = getTempOutputFile('output.mp4');
      expect(temp1).not.toBe(temp2);
    });
  });
});
