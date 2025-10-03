# MKV to MP4 Converter

A cross-platform Node.js CLI tool that converts MKV files to MP4 using the native ffmpeg binary.

## Prerequisites

This tool requires **ffmpeg** and **ffprobe** to be installed on your system.

### Installing FFmpeg

#### Windows
1. Download ffmpeg from [https://ffmpeg.org/download.html](https://ffmpeg.org/download.html)
2. Extract the files and add the `bin` directory to your PATH
3. Or use a package manager:
   ```bash
   # Using Chocolatey
   choco install ffmpeg
   
   # Using Scoop
   scoop install ffmpeg
   ```

#### macOS
```bash
# Using Homebrew
brew install ffmpeg

# Using MacPorts
sudo port install ffmpeg
```

#### Linux
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install ffmpeg

# CentOS/RHEL/Fedora
sudo yum install ffmpeg
# or
sudo dnf install ffmpeg

# Arch Linux
sudo pacman -S ffmpeg
```

## Installation

```bash
# Clone the repository
git clone <repository-url>
cd mkv-to-mp4-converter

# Install dependencies
npm install

# Build the project
npm run build
```

## Usage

### Basic Usage
```bash
# Convert MKV to MP4 (fast remux)
node bin/convert.js input.mkv output.mp4

# Convert with re-encoding (if remux fails)
node bin/convert.js input.mkv output.mp4 --reencode
```

### Command Line Options
- `input.mkv` - Path to the input MKV file
- `output.mp4` - Path to the output MP4 file
- `--reencode` - Force re-encoding with libx264/aac (slower but more compatible)

## Features

- **Fast Remux**: First attempts fast conversion using `-c copy` (no re-encoding)
- **Fallback Re-encoding**: If remux fails, suggests using `--reencode` flag
- **Progress Tracking**: Shows real-time conversion progress with percentage and time
- **Graceful Interruption**: Handles Ctrl+C to stop conversion safely
- **Robust Error Handling**: Clear error messages and suggestions
- **Cross-platform**: Works on Windows, macOS, and Linux

## Conversion Modes

### Fast Remux (Default)
- Uses `-c copy` to copy streams without re-encoding
- Very fast, preserves original quality
- May fail if codecs are incompatible

### Re-encoding Mode (`--reencode`)
- Uses libx264 video codec and AAC audio codec
- Settings: `-preset medium -crf 20 -b:a 192k`
- Slower but ensures compatibility
- Adds `-movflags +faststart` for web optimization

## Troubleshooting

### Common Issues

#### "ffmpeg not found"
- Ensure ffmpeg is installed and in your PATH
- Try running `ffmpeg -version` to verify installation

#### "Input file does not exist"
- Check the file path is correct
- Use absolute paths if relative paths don't work

#### "Remux failed, try with --reencode"
- The input file has codecs that can't be copied directly
- Use the `--reencode` flag to force re-encoding

#### "Insufficient disk space"
- Ensure you have enough free space (typically 1.5x the input file size)
- Check available space with `df -h` (Linux/macOS) or `dir` (Windows)

#### "Permission denied"
- Ensure you have write permissions to the output directory
- Try running with elevated privileges if necessary

### Codec Issues
- Some MKV files may contain codecs not supported in MP4
- Use `--reencode` to convert to standard MP4-compatible codecs
- For best compatibility, re-encoding uses H.264 video and AAC audio

## Development

### Running Tests
```bash
npm test
```

### Linting
```bash
npm run lint
npm run lint:fix
```

### Building
```bash
npm run build
```

## License

This project is licensed under the MIT License.

### FFmpeg License Notice

This tool uses FFmpeg, which is licensed under the GNU Lesser General Public License (LGPL) or GNU General Public License (GPL) depending on how it was compiled. Please ensure your use of FFmpeg complies with its license terms.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## Author

**Oluwatofunmi Lasisi**  
Email: lasisitofunmi@gmail.com