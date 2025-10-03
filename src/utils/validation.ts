import { existsSync } from 'fs';
import { dirname, resolve } from 'path';

/**
 * Validate that input file exists
 */
export function validateInputFile(inputFile: string): void {
  if (!existsSync(inputFile)) {
    throw new Error(`Input file does not exist: ${inputFile}`);
  }
}

/**
 * Validate that output directory exists and is writable
 */
export function validateOutputFile(outputFile: string): void {
  const outputDir = dirname(resolve(outputFile));
  
  if (!existsSync(outputDir)) {
    throw new Error(`Output directory does not exist: ${outputDir}`);
  }
}

/**
 * Check if file has .mkv extension
 */
export function isMkvFile(filePath: string): boolean {
  return filePath.toLowerCase().endsWith('.mkv');
}

/**
 * Check if file has .mp4 extension
 */
export function isMp4File(filePath: string): boolean {
  return filePath.toLowerCase().endsWith('.mp4');
}

/**
 * Generate temporary output filename
 */
export function getTempOutputFile(outputFile: string): string {
  const dir = dirname(outputFile);
  const name = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.mp4`;
  return resolve(dir, name);
}
