import { spawn } from 'child_process';
import { existsSync, writeFileSync, unlinkSync } from 'fs';
import { Converter } from '../converter';
import { ConversionOptions } from '../types';

describe('Integration Tests', () => {
  let testInputFile: string;
  let testOutputFile: string;

  beforeAll(async () => {
    // Check if ffmpeg is available
    const ffmpegAvailable = await checkFFmpegAvailable();
    if (!ffmpegAvailable) {
      console.log('Skipping integration tests: ffmpeg not available');
      return;
    }

    // Create a small test video file using ffmpeg
    testInputFile = 'test-input.mkv';
    testOutputFile = 'test-output.mp4';
    
    await createTestVideo(testInputFile);
  });

  afterAll(async () => {
    // Clean up test files
    if (existsSync(testInputFile)) {
      unlinkSync(testInputFile);
    }
    if (existsSync(testOutputFile)) {
      unlinkSync(testOutputFile);
    }
  });

  it('should convert MKV to MP4 with fast remux', async () => {
    const ffmpegAvailable = await checkFFmpegAvailable();
    if (!ffmpegAvailable) {
      console.log('Skipping test: ffmpeg not available');
      return;
    }

    const converter = new Converter();
    const options: ConversionOptions = {
      inputFile: testInputFile,
      outputFile: testOutputFile,
      reencode: false
    };

    await converter.convert(options);

    expect(existsSync(testOutputFile)).toBe(true);
  }, 30000); // 30 second timeout

  it('should convert MKV to MP4 with re-encoding', async () => {
    const ffmpegAvailable = await checkFFmpegAvailable();
    if (!ffmpegAvailable) {
      console.log('Skipping test: ffmpeg not available');
      return;
    }

    const converter = new Converter();
    const options: ConversionOptions = {
      inputFile: testInputFile,
      outputFile: testOutputFile,
      reencode: true
    };

    await converter.convert(options);

    expect(existsSync(testOutputFile)).toBe(true);
  }, 30000); // 30 second timeout
});

async function checkFFmpegAvailable(): Promise<boolean> {
  return new Promise((resolve) => {
    const ffmpeg = spawn('ffmpeg', ['-version']);
    ffmpeg.on('error', () => resolve(false));
    ffmpeg.on('close', (code) => resolve(code === 0));
  });
}

async function createTestVideo(outputFile: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Create a 2-second test video with color bars
    const ffmpeg = spawn('ffmpeg', [
      '-f', 'lavfi',
      '-i', 'testsrc=duration=2:size=320x240:rate=1',
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-y',
      outputFile
    ]);

    ffmpeg.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Failed to create test video: ffmpeg exited with code ${code}`));
      }
    });

    ffmpeg.on('error', (err) => {
      reject(new Error(`Failed to create test video: ${err.message}`));
    });
  });
}
