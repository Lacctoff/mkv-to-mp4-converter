export interface ConversionOptions {
  inputFile: string;
  outputFile: string;
  reencode: boolean;
}

export interface ProgressInfo {
  percent: number;
  time: string;
  frame: number;
  fps: number;
  bitrate: string;
}

export interface FFProbeResult {
  duration: number;
  format: string;
  streams: Array<{
    codec_name: string;
    codec_type: string;
  }>;
}
