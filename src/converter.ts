import { spawn, ChildProcess } from 'child_process';
import { rename, unlink } from 'fs/promises';
import { existsSync } from 'fs';
import { ConversionOptions } from './types';
import { getVideoDuration } from './utils/ffprobe';
import { parseProgressLine, formatDuration } from './utils/progress';
import { getTempOutputFile } from './utils/validation';
import path from 'path';


// Absolute paths to ffmpeg and ffprobe
const ffmpegPath = "C:\\Users\\hp\\Downloads\\ffmpeg-master-latest-win64-gpl-shared\\bin\\ffmpeg.exe";
const ffprobePath = "C:\\Users\\hp\\Downloads\\ffmpeg-master-latest-win64-gpl-shared\\bin\\ffprobe.exe";

export class Converter {
  private ffmpegProcess: ChildProcess | null = null;
  private isInterrupted = false;

  constructor() {
    // Handle Ctrl+C gracefully
    process.on('SIGINT', () => {
      this.interrupt();
    });
  }

  /**
   * Convert MKV to MP4
   */
  async convert(options: ConversionOptions): Promise<void> {
    const { inputFile, outputFile, reencode } = options;
    
    console.log(`Converting ${inputFile} to ${outputFile}...`);
    console.log(`Mode: ${reencode ? 'Re-encoding' : 'Fast remux'}`);
    
    try {
      // Get video duration for progress tracking
      const duration = await getVideoDuration(inputFile);
      console.log(`Duration: ${formatDuration(duration)}`);
      
      // Use temporary file to avoid corruption on interruption
      const tempOutputFile = getTempOutputFile(outputFile);
      
      // Build ffmpeg command
      const args = this.buildFFmpegArgs(inputFile, tempOutputFile, reencode);
      
      // Start conversion
      await this.runFFmpeg(args, duration);
      
      // Rename temp file to final output
      if (!this.isInterrupted) {
        await rename(tempOutputFile, outputFile);
        console.log('\n✅ Conversion completed successfully!');
      }
    } catch (error) {
      const message = (error instanceof Error && error.message) ? error.message : String(error);
      console.error('\n❌ Conversion failed:', message);

      // Clean up temp file if it exists
      const tempOutputFile = getTempOutputFile(outputFile);
      if (existsSync(tempOutputFile)) {
        try {
          await unlink(tempOutputFile);
        } catch (cleanupError) {
          // Ignore cleanup errors
        }
      }
      
      throw error;
    }
  }

  /**
   * Build ffmpeg command arguments
   */
  private buildFFmpegArgs(inputFile: string, outputFile: string, reencode: boolean): string[] {
    const args = ['-i', inputFile];
    
    if (reencode) {
      // Re-encoding mode with libx264 and AAC
      args.push(
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', '20',
        '-c:a', 'aac',
        '-b:a', '192k',
        '-movflags', '+faststart'
      );
    } else {
      // Fast remux mode
      args.push('-c', 'copy');
    }
    
    args.push('-y', outputFile); // -y to overwrite output file
    
    return args;
  }

  /**
   * Run ffmpeg with progress tracking
   */
  private async runFFmpeg(args: string[], duration: number): Promise<void> {
    return new Promise((resolve, reject) => {
      this.ffmpegProcess = spawn(ffmpegPath, args);
      
      if (!this.ffmpegProcess) {
        reject(new Error('Failed to start ffmpeg process'));
        return;
      }

      let lastProgress: any = null;
      const startTime = Date.now();

      // Handle stdout (progress info)
      this.ffmpegProcess.stdout?.on('data', (data) => {
        const lines = data.toString().split('\n');
        for (const line of lines) {
          const progress = parseProgressLine(line, duration);
          if (progress) {
            lastProgress = progress;
            this.displayProgress(progress, startTime);
          }
        }
      });

      // Handle stderr (ffmpeg output)
      this.ffmpegProcess.stderr?.on('data', (data) => {
        const output = data.toString();
        
        // Check for error messages
        if (output.includes('Invalid data found when processing input') ||
            output.includes('Could not find codec parameters') ||
            output.includes('Unsupported codec')) {
          reject(new Error('Remux failed: Incompatible codecs. Try using --reencode flag.'));
          return;
        }
        
        // Parse progress from stderr (ffmpeg outputs progress to stderr)
        const lines = output.split('\n');
        for (const line of lines) {
          const progress = parseProgressLine(line, duration);
          if (progress) {
            lastProgress = progress;
            this.displayProgress(progress, startTime);
          }
        }
      });

      this.ffmpegProcess.on('close', (code) => {
        if (this.isInterrupted) {
          reject(new Error('Conversion interrupted by user'));
          return;
        }
        
        if (code === 0) {
          // Show final progress
          if (lastProgress) {
            this.displayProgress({ ...lastProgress, percent: 100 }, startTime);
          }
          resolve();
        } else {
          reject(new Error(`ffmpeg exited with code ${code}`));
        }
      });

      this.ffmpegProcess.on('error', (err) => {
        if (err.message.includes('ENOENT')) {
          reject(new Error('ffmpeg not found. Please install ffmpeg and ensure it\'s in your PATH.'));
        } else {
          reject(new Error(`ffmpeg error: ${err.message}`));
        }
      });
    });
  }

  /**
   * Display progress information
   */
  private displayProgress(progress: any, startTime: number): void {
    const elapsed = (Date.now() - startTime) / 1000;
    const percent = Math.round(progress.percent);
    
    // Clear line and show progress
    process.stdout.write('\r\x1b[K');
    process.stdout.write(
      `Progress: ${percent}% | Time: ${progress.time} | Frame: ${progress.frame} | FPS: ${progress.fps.toFixed(1)} | Elapsed: ${elapsed.toFixed(1)}s`
    );
  }

  /**
   * Interrupt the conversion process
   */
  private interrupt(): void {
    if (this.ffmpegProcess && !this.ffmpegProcess.killed) {
      console.log('\n\n🛑 Interrupting conversion...');
      this.isInterrupted = true;
      this.ffmpegProcess.kill('SIGTERM');
      
      // Force kill after 5 seconds if still running
      setTimeout(() => {
        if (this.ffmpegProcess && !this.ffmpegProcess.killed) {
          this.ffmpegProcess.kill('SIGKILL');
        }
      }, 5000);
    }
  }
}
