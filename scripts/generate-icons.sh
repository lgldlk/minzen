#!/bin/bash

# Icon Generation Script
# Converts logo.png to all required icon formats for Tauri app

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

info() {
    echo -e "${BLUE}ℹ ${NC}$1"
}

success() {
    echo -e "${GREEN}✓${NC} $1"
}

warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

error() {
    echo -e "${RED}✗${NC} $1"
}

# Check if ImageMagick is installed
if ! command -v convert &> /dev/null; then
    error "ImageMagick not installed. Please install it first:"
    echo "  macOS: brew install imagemagick"
    echo "  Linux: sudo apt install imagemagick"
    exit 1
fi

# Source and destination
SOURCE_LOGO="public/logo.png"
ICON_DIR="src-tauri/icons"

if [ ! -f "$SOURCE_LOGO" ]; then
    error "Source logo not found: $SOURCE_LOGO"
    exit 1
fi

info "=========================================="
info "  Minzen - Icon Generation"
info "=========================================="
echo ""

# Create icon directory if it doesn't exist
mkdir -p "$ICON_DIR"

# Get source image info
SOURCE_SIZE=$(identify -format "%wx%h" "$SOURCE_LOGO")
info "Source image: $SOURCE_LOGO ($SOURCE_SIZE)"
echo ""

# Function to generate PNG icon with RGBA format
generate_png() {
    local size=$1
    local output=$2
    info "Generating ${size}x${size} PNG..."
    # Ensure RGBA format with alpha channel for Tauri
    convert "$SOURCE_LOGO" \
        -resize "${size}x${size}" \
        -background none \
        -gravity center \
        -extent "${size}x${size}" \
        -define png:color-type=6 \
        -depth 8 \
        "$output"
    success "Created: $output"
}

# Generate PNG icons
info "Generating PNG icons..."
generate_png 32 "$ICON_DIR/32x32.png"
generate_png 128 "$ICON_DIR/128x128.png"
generate_png 256 "$ICON_DIR/128x128@2x.png"  # Retina version
generate_png 512 "$ICON_DIR/icon.png"

# Generate Windows ICO icons
generate_png 16 "$ICON_DIR/icon-16.png"
generate_png 24 "$ICON_DIR/icon-24.png"
generate_png 32 "$ICON_DIR/icon-32.png"
generate_png 48 "$ICON_DIR/icon-48.png"
generate_png 64 "$ICON_DIR/icon-64.png"
generate_png 128 "$ICON_DIR/icon-128.png"
generate_png 256 "$ICON_DIR/icon-256.png"

echo ""
info "Generating Windows ICO file..."
convert "$ICON_DIR/icon-16.png" \
        "$ICON_DIR/icon-24.png" \
        "$ICON_DIR/icon-32.png" \
        "$ICON_DIR/icon-48.png" \
        "$ICON_DIR/icon-64.png" \
        "$ICON_DIR/icon-128.png" \
        "$ICON_DIR/icon-256.png" \
        "$ICON_DIR/icon.ico"
success "Created: $ICON_DIR/icon.ico"

# Clean up temporary PNG files
rm "$ICON_DIR/icon-"{16,24,32,48,64,128,256}.png

# Generate macOS ICNS
if command -v iconutil &> /dev/null || command -v sips &> /dev/null; then
    echo ""
    info "Generating macOS ICNS file..."

    # Create iconset directory
    ICONSET_DIR="$ICON_DIR/icon.iconset"
    mkdir -p "$ICONSET_DIR"

    # Generate all required sizes for macOS
    generate_png 16 "$ICONSET_DIR/icon_16x16.png"
    generate_png 32 "$ICONSET_DIR/icon_16x16@2x.png"
    generate_png 32 "$ICONSET_DIR/icon_32x32.png"
    generate_png 64 "$ICONSET_DIR/icon_32x32@2x.png"
    generate_png 128 "$ICONSET_DIR/icon_128x128.png"
    generate_png 256 "$ICONSET_DIR/icon_128x128@2x.png"
    generate_png 256 "$ICONSET_DIR/icon_256x256.png"
    generate_png 512 "$ICONSET_DIR/icon_256x256@2x.png"
    generate_png 512 "$ICONSET_DIR/icon_512x512.png"
    generate_png 1024 "$ICONSET_DIR/icon_512x512@2x.png"

    # Convert to ICNS
    if command -v iconutil &> /dev/null; then
        iconutil -c icns "$ICONSET_DIR" -o "$ICON_DIR/icon.icns"
    else
        # Fallback to sips on older macOS
        sips -s format icns "$ICONSET_DIR/icon_512x512@2x.png" --out "$ICON_DIR/icon.icns" 2>/dev/null || {
            warning "Could not create ICNS file automatically"
            warning "Please use 'iconutil -c icns $ICONSET_DIR -o $ICON_DIR/icon.icns' manually"
        }
    fi

    # Clean up iconset directory
    rm -rf "$ICONSET_DIR"

    if [ -f "$ICON_DIR/icon.icns" ]; then
        success "Created: $ICON_DIR/icon.icns"
    fi
else
    warning "iconutil/sips not available, skipping ICNS generation"
    warning "ICNS file needed for macOS builds"
fi

# Generate Windows Store icons
echo ""
info "Generating Windows Store icons..."
generate_png 30 "$ICON_DIR/Square30x30Logo.png"
generate_png 44 "$ICON_DIR/Square44x44Logo.png"
generate_png 71 "$ICON_DIR/Square71x71Logo.png"
generate_png 89 "$ICON_DIR/Square89x89Logo.png"
generate_png 107 "$ICON_DIR/Square107x107Logo.png"
generate_png 142 "$ICON_DIR/Square142x142Logo.png"
generate_png 150 "$ICON_DIR/Square150x150Logo.png"
generate_png 284 "$ICON_DIR/Square284x284Logo.png"
generate_png 310 "$ICON_DIR/Square310x310Logo.png"
generate_png 50 "$ICON_DIR/StoreLogo.png"

# Generate PWA icons for public directory
echo ""
info "Generating PWA icons for public directory..."
generate_png 192 "public/icon-192x192.png"
generate_png 512 "public/icon-512x512.png"

# Generate favicon
generate_png 32 "public/favicon.ico"

echo ""
success "=========================================="
success "  Icon generation complete!"
success "=========================================="
echo ""
info "Generated files:"
echo "  - PNG icons: 32x32, 128x128, 128x128@2x, 512x512"
echo "  - Windows ICO: icon.ico"
echo "  - macOS ICNS: icon.icns"
echo "  - Windows Store: Square*Logo.png, StoreLogo.png"
echo "  - PWA icons: icon-192x192.png, icon-512x512.png"
echo "  - Favicon: favicon.ico"
echo ""
info "Icons location: $ICON_DIR"
info "PWA icons location: public/"
echo ""
