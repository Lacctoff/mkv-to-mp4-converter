import { spawn } from 'child_process';
import { FFProbeResult } from '../types';

// Absolute path to ffprobe.exe
const ffprobePath = "C:\\Users\\hp\\Downloads\\ffmpeg-master-latest-win64-gpl-shared\\bin\\ffprobe.exe";

/**
 * Get video duration using ffprobe
 */
export async function getVideoDuration(inputFile: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const ffprobe = spawn(ffprobePath, [
      '-v', 'quiet',
      '-show_entries', 'format=duration',
      '-of', 'csv=p=0',
      inputFile
    ]);

    let output = '';
    let error = '';

    ffprobe.stdout.on('data', (data) => {
      output += data.toString();
    });

    ffprobe.stderr.on('data', (data) => {
      error += data.toString();
    });

    ffprobe.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`ffprobe failed: ${error}`));
        return;
      }

      const duration = parseFloat(output.trim());
      if (isNaN(duration)) {
        reject(new Error('Could not parse video duration'));
        return;
      }

      resolve(duration);
    });

    ffprobe.on('error', (err) => {
      reject(new Error(`ffprobe not found: ${err.message}`));
    });
  });
}

/**
 * Get detailed video information using ffprobe
 */
export async function getVideoInfo(inputFile: string): Promise<FFProbeResult> {
  return new Promise((resolve, reject) => {
    const ffprobe = spawn(ffprobePath, [
      '-v', 'quiet',
      '-print_format', 'json',
      '-show_format',
      '-show_streams',
      inputFile
    ]);

    let output = '';
    let error = '';

    ffprobe.stdout.on('data', (data) => {
      output += data.toString();
    });

    ffprobe.stderr.on('data', (data) => {
      error += data.toString();
    });

    ffprobe.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`ffprobe failed: ${error}`));
        return;
      }

      try {
        const info = JSON.parse(output);
        resolve(info);
      } catch (err) {
        reject(new Error('Could not parse ffprobe output'));
      }
    });

    ffprobe.on('error', (err) => {
      reject(new Error(`ffprobe not found: ${err.message}`));
    });
  });
}
