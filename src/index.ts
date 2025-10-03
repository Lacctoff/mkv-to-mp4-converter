#!/usr/bin/env node

import { Command } from 'commander';
import { Converter } from './converter';
import { ConversionOptions } from './types';
import { validateInputFile, validateOutputFile, isMkvFile, isMp4File } from './utils/validation';

const program = new Command();

program
  .name('convert')
  .description('Convert MKV files to MP4 using ffmpeg')
  .version('1.0.0')
  .argument('<input>', 'Input MKV file path')
  .argument('<output>', 'Output MP4 file path')
  .option('--reencode', 'Force re-encoding with libx264/aac (slower but more compatible)')
  .action(async (input: string, output: string, options: { reencode?: boolean }) => {
    try {
      // Validate inputs
      if (!isMkvFile(input)) {
        console.error('❌ Error: Input file must have .mkv extension');
        process.exit(1);
      }

      if (!isMp4File(output)) {
        console.error('❌ Error: Output file must have .mp4 extension');
        process.exit(1);
      }

      validateInputFile(input);
      validateOutputFile(output);

      // Create conversion options
      const conversionOptions: ConversionOptions = {
        inputFile: input,
        outputFile: output,
        reencode: options.reencode || false
      };

      // Start conversion
      const converter = new Converter();
      await converter.convert(conversionOptions);

    } catch (error) {
      if (error instanceof Error) {
        console.error('❌ Error:', error.message);
      } else {
        console.error('❌ Error:', error);
      }
      process.exit(1);
    }
  });

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('❌ Unhandled Rejection:', reason);
  process.exit(1);
});

// Parse command line arguments
program.parse();
