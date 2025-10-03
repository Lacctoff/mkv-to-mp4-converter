import { ProgressInfo } from '../types';

/**
 * Parse ffmpeg progress output from stderr
 */
export function parseProgressLine(line: string, totalDuration: number): ProgressInfo | null {
  // ffmpeg progress format: key=value
  const progress: Partial<ProgressInfo> = {};
  
  const lines = line.split('\n');
  for (const progressLine of lines) {
    const match = progressLine.match(/^(\w+)=(.+)$/);
    if (match) {
      const [, key, value] = match;
      
      switch (key) {
        case 'out_time_ms':
          if (totalDuration > 0) {
            const currentTime = parseInt(value) / 1000000; // Convert microseconds to seconds
            progress.percent = Math.min((currentTime / totalDuration) * 100, 100);
            progress.time = formatTime(currentTime);
          }
          break;
        case 'frame':
          progress.frame = parseInt(value) || 0;
          break;
        case 'fps':
          progress.fps = parseFloat(value) || 0;
          break;
        case 'bitrate':
          progress.bitrate = value;
          break;
      }
    }
  }

  // Only return progress if we have meaningful data
  if (progress.percent !== undefined || progress.frame !== undefined) {
    return {
      percent: progress.percent || 0,
      time: progress.time || '00:00:00',
      frame: progress.frame || 0,
      fps: progress.fps || 0,
      bitrate: progress.bitrate || '0kbits/s'
    };
  }

  return null;
}

/**
 * Format seconds into HH:MM:SS format
 */
export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Format duration into readable format
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds.toFixed(1)}s`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    return `${hours}h ${minutes}m ${remainingSeconds.toFixed(1)}s`;
  }
}
