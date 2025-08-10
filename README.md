# Photo Mosaic Creator

Create beautiful photo mosaics by reconstructing a target image using hundreds of smaller helper photos. Each piece of the target image is replaced with the most color-similar photo from your collection, creating a stunning mosaic effect.

## Features

- 🎨 **High-Resolution Mosaics**: Create detailed mosaics with up to 160,000+ individual pieces
- 📱 **iPad Optimized**: Responsive web app designed for iPad Safari with touch controls
- 🖼️ **Smart Grid Sizing**: Automatically matches grid dimensions to your target photo's aspect ratio
- 🎯 **Advanced Color Matching**: Uses Euclidean distance algorithm to find the best matching helper photos
- ✨ **Edge Softening**: Advanced blending with configurable edge blur for seamless piece integration
- 👀 **Comparison Views**: Side-by-side, stacked, or mosaic-only viewing modes
- ⚡ **Optimized Performance**: Handles hundreds of photos with batch processing and progress tracking
- 💾 **Easy Downloads**: Save both the generated mosaic and original image

## How to Use

1. **Start the Server**:
   ```bash
   python3 -m http.server 8000
   ```

2. **Open in Safari**: Navigate to `http://localhost:8000` (or your local IP address on iPad)

3. **Create Your Mosaic**:
   - Select a target photo (the image you want to recreate)
   - Choose hundreds of helper photos (the building blocks for your mosaic)
   - Adjust grid density (50-400 pieces per side)
   - Configure blending settings for optimal appearance
   - Generate and compare with the original

## Technical Details

- **Grid Control**: 50-400 pieces per side, automatically sized to match target photo aspect ratio
- **Color Analysis**: Each helper photo's average color is pre-calculated for fast matching
- **Blending Modes**: Multi-layer blending with overlay and soft-light composition
- **Edge Processing**: Radial gradient masking for natural piece boundaries
- **Memory Efficient**: Batch processing prevents browser memory issues with large photo collections

## Requirements

- Modern web browser with Canvas API support (Safari on iPad recommended)
- Python 3 for local server
- Collection of photos for best mosaic results

## Browser Compatibility

Optimized for iPad Safari, but works on all modern browsers supporting:
- Canvas API
- File API
- Drag and drop
- ES6 JavaScript features