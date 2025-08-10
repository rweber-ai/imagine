# Claude Development Notes

## Project: Photo Mosaic Creator Web App

### Development Context
This is a web-based photo mosaic application that creates artistic mosaics by replacing pieces of a target image with color-matched photos from a user's collection.

### How to Run/Test
```bash
# Start local web server
python3 -m http.server 8000

# Access on iPad Safari
http://[YOUR-IP]:8000
```

### Key Architecture Decisions

#### Web App vs Native iOS
- **Decision**: Switched from iOS Swift app to web app
- **Reason**: Better iPad accessibility without App Store, easier testing, cross-platform compatibility
- **Files**: Removed all Swift files (ContentView.swift, PhotoMosaicApp.swift, etc.)

#### Performance Optimizations
- **Batch Processing**: Helper photos loaded in groups of 20 to prevent UI blocking
- **No Preview Grid**: Removed helper photo previews for performance with hundreds of photos
- **Async Operations**: All heavy processing uses async/await with progress updates

#### Grid Sizing Strategy
- **Aspect-Ratio Aware**: Grid dimensions match target photo proportions
- **High Density**: 50-400 pieces per side (vs original 5-50)
- **Dynamic Calculation**: `gridDensity` becomes actual `gridWidth × gridHeight`

### Current Features
- ✅ Drag & drop photo selection
- ✅ Batch loading of hundreds of helper photos
- ✅ Advanced color matching (Euclidean distance)
- ✅ Multi-layer blending (overlay + soft-light)
- ✅ Edge softening with radial gradients
- ✅ Three comparison view modes
- ✅ Progress tracking with real-time updates
- ✅ Download capabilities for both images

### Code Organization

#### `index.html`
- Responsive iPad-optimized UI
- Three comparison view containers
- Touch-friendly controls and sliders

#### `script.js`
- **PhotoMosaicApp class**: Main application controller
- **Image Processing**: Canvas-based mosaic generation
- **Color Analysis**: Average color calculation for matching
- **Blending Engine**: Advanced edge softening and color blending

#### `styles.css`
- Mobile-first responsive design
- iPad-specific media queries
- Comparison view layouts (side-by-side, stacked, mosaic-only)

### Performance Notes
- **Memory Management**: Batch processing prevents browser crashes
- **Canvas Optimization**: Reuses contexts, limits max image size
- **UI Responsiveness**: Progress updates every 10 pieces during generation

### Future Enhancement Ideas
- [ ] Web Workers for background processing
- [ ] More sophisticated color matching (LAB color space)
- [ ] Custom piece shapes (hexagonal, triangular)
- [ ] Photo filters/effects before matching
- [ ] Zoom/pan controls for detailed viewing
- [ ] Save/load project configurations

### Testing Notes
- **Primary Target**: iPad Safari (iOS 16+)
- **Performance**: Tested with 300+ helper photos, 200×200 grids
- **Browser Support**: Requires Canvas API, File API, ES6 features
- **Memory**: Works well up to ~400×400 grids on iPad

### Common Commands
```bash
# Test/development server
python3 -m http.server 8000

# Check git status
git status

# Common git workflow
git add .
git commit -m "description"
```

### Development Tips for Future Sessions
1. **Always test on iPad Safari** - the primary target platform
2. **Consider memory usage** - large grids can crash browsers
3. **Progress indicators are crucial** - operations can take 30+ seconds
4. **Batch operations** - prevent UI blocking with large photo sets
5. **Canvas size limits** - keep output images reasonable (max 1200px)