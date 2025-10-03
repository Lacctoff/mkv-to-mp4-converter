# Use Ubuntu as base image
FROM ubuntu:22.04

# Install system dependencies
RUN apt-get update && apt-get install -y \
    ffmpeg \
    nodejs \
    npm \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install Node.js dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Create a non-root user
RUN useradd -m -u 1000 worker && chown -R worker:worker /app
USER worker

# Create directories for input/output files
RUN mkdir -p /app/input /app/output

# Expose port (for potential web interface in future)
EXPOSE 3000

# Default command - placeholder worker
CMD ["node", "-e", "console.log('MKV to MP4 Converter Worker Ready'); console.log('Usage: docker run -v /path/to/input:/app/input -v /path/to/output:/app/output mkv-to-mp4-converter node bin/convert.js /app/input/input.mkv /app/output/output.mp4'); setInterval(() => {}, 1000);"]
