class PhotoMosaicApp {
    constructor() {
        this.targetImage = null;
        this.helperImages = [];
        this.gridDensity = 100;
        this.actualGridWidth = 0;
        this.actualGridHeight = 0;
        this.blendingEnabled = true;
        this.blendAmount = 0.5;
        this.edgeBlur = 3;
        this.isProcessing = false;
        this.isLoadingHelpers = false;
        this.currentView = 'side-by-side';

        this.initializeElements();
        this.setupEventListeners();
        this.updateUI();
    }

    initializeElements() {
        // File inputs
        this.targetInput = document.getElementById('targetInput');
        this.helperInput = document.getElementById('helperInput');
        
        // Upload areas
        this.targetUpload = document.getElementById('targetUpload');
        this.helperUpload = document.getElementById('helperUpload');
        
        // Previews
        this.targetPreview = document.getElementById('targetPreview');
        this.targetPlaceholder = document.getElementById('targetPlaceholder');
        this.helperCount = document.getElementById('helperCount');
        this.helperLoading = document.getElementById('helperLoading');
        
        // Controls
        this.gridSizeSlider = document.getElementById('gridSize');
        this.gridSizeValue = document.getElementById('gridSizeValue');
        this.gridInfo = document.getElementById('gridInfo');
        this.blendingCheckbox = document.getElementById('blendingEnabled');
        this.blendAmountSlider = document.getElementById('blendAmount');
        this.blendValue = document.getElementById('blendValue');
        this.blendControls = document.getElementById('blendControls');
        this.edgeBlurSlider = document.getElementById('edgeBlur');
        this.edgeBlurValue = document.getElementById('edgeBlurValue');
        
        // Generate section
        this.generateBtn = document.getElementById('generateBtn');
        this.generateText = document.getElementById('generateText');
        this.generateSpinner = document.getElementById('generateSpinner');
        this.progressContainer = document.getElementById('progressContainer');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        
        // Result section
        this.resultSection = document.getElementById('resultSection');
        this.resultCanvas = document.getElementById('resultCanvas');
        this.originalCanvas = document.getElementById('originalCanvas');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.downloadOriginalBtn = document.getElementById('downloadOriginalBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        // View controls
        this.sideBySideBtn = document.getElementById('sideBySideBtn');
        this.stackedBtn = document.getElementById('stackedBtn');
        this.mosaicOnlyBtn = document.getElementById('mosaicOnlyBtn');
        this.sideBySideView = document.getElementById('sideBySideView');
        this.stackedView = document.getElementById('stackedView');
        this.mosaicOnlyView = document.getElementById('mosaicOnlyView');
    }

    setupEventListeners() {
        // File inputs
        this.targetInput.addEventListener('change', (e) => this.handleTargetSelection(e));
        this.helperInput.addEventListener('change', (e) => this.handleHelperSelection(e));
        
        // Upload area clicks
        this.targetUpload.addEventListener('click', () => this.targetInput.click());
        this.helperUpload.addEventListener('click', () => this.helperInput.click());
        
        // Drag and drop
        this.setupDragAndDrop(this.targetUpload, this.handleTargetDrop.bind(this));
        this.setupDragAndDrop(this.helperUpload, this.handleHelperDrop.bind(this));
        
        // Controls
        this.gridSizeSlider.addEventListener('input', (e) => this.updateGridDensity(e.target.value));
        this.blendingCheckbox.addEventListener('change', (e) => this.updateBlending(e.target.checked));
        this.blendAmountSlider.addEventListener('input', (e) => this.updateBlendAmount(e.target.value));
        this.edgeBlurSlider.addEventListener('input', (e) => this.updateEdgeBlur(e.target.value));
        
        // Buttons
        this.generateBtn.addEventListener('click', () => this.generateMosaic());
        this.downloadBtn.addEventListener('click', () => this.downloadImage());
        this.downloadOriginalBtn.addEventListener('click', () => this.downloadOriginalImage());
        this.resetBtn.addEventListener('click', () => this.reset());
        
        // View toggles
        this.sideBySideBtn.addEventListener('click', () => this.switchView('side-by-side'));
        this.stackedBtn.addEventListener('click', () => this.switchView('stacked'));
        this.mosaicOnlyBtn.addEventListener('click', () => this.switchView('mosaic-only'));
    }

    setupDragAndDrop(element, dropHandler) {
        element.addEventListener('dragover', (e) => {
            e.preventDefault();
            element.classList.add('dragover');
        });
        
        element.addEventListener('dragleave', () => {
            element.classList.remove('dragover');
        });
        
        element.addEventListener('drop', (e) => {
            e.preventDefault();
            element.classList.remove('dragover');
            dropHandler(e.dataTransfer.files);
        });
    }

    async handleTargetSelection(event) {
        const file = event.target.files[0];
        if (file) {
            this.targetImage = await this.loadImage(file);
            this.displayTargetPreview();
            this.updateUI();
        }
    }

    async handleHelperSelection(event) {
        const files = Array.from(event.target.files);
        this.isLoadingHelpers = true;
        this.updateHelperLoadingStatus(`Loading ${files.length} photos...`);
        
        // Load images in batches to avoid blocking UI
        this.helperImages = [];
        const batchSize = 20;
        for (let i = 0; i < files.length; i += batchSize) {
            const batch = files.slice(i, i + batchSize);
            const batchImages = await Promise.all(batch.map(file => this.loadImage(file)));
            this.helperImages.push(...batchImages);
            
            this.updateHelperLoadingStatus(`Loading ${this.helperImages.length}/${files.length} photos...`);
            
            // Allow UI to update between batches
            await new Promise(resolve => setTimeout(resolve, 10));
        }
        
        this.isLoadingHelpers = false;
        this.updateHelperCount();
        this.updateUI();
    }

    async handleTargetDrop(files) {
        if (files.length > 0) {
            this.targetImage = await this.loadImage(files[0]);
            this.displayTargetPreview();
            this.updateUI();
        }
    }

    async handleHelperDrop(files) {
        const fileArray = Array.from(files);
        this.isLoadingHelpers = true;
        this.updateHelperLoadingStatus(`Loading ${fileArray.length} photos...`);
        
        // Load images in batches to avoid blocking UI
        this.helperImages = [];
        const batchSize = 20;
        for (let i = 0; i < fileArray.length; i += batchSize) {
            const batch = fileArray.slice(i, i + batchSize);
            const batchImages = await Promise.all(batch.map(file => this.loadImage(file)));
            this.helperImages.push(...batchImages);
            
            this.updateHelperLoadingStatus(`Loading ${this.helperImages.length}/${fileArray.length} photos...`);
            
            // Allow UI to update between batches
            await new Promise(resolve => setTimeout(resolve, 10));
        }
        
        this.isLoadingHelpers = false;
        this.updateHelperCount();
        this.updateUI();
    }

    loadImage(file) {
        return new Promise((resolve) => {
            const img = new Image();
            const reader = new FileReader();
            
            reader.onload = (e) => {
                img.onload = () => resolve(img);
                img.src = e.target.result;
            };
            
            reader.readAsDataURL(file);
        });
    }

    displayTargetPreview() {
        this.targetPreview.src = this.targetImage.src;
        this.targetPreview.classList.remove('hidden');
        this.targetPlaceholder.classList.add('hidden');
        this.calculateActualGridSize();
    }

    updateHelperLoadingStatus(message) {
        this.helperLoading.textContent = message;
        this.updateUI();
    }

    updateHelperCount() {
        this.helperCount.textContent = `${this.helperImages.length} helper photos selected`;
        this.helperLoading.textContent = '';
    }

    updateGridDensity(value) {
        this.gridDensity = parseInt(value);
        this.gridSizeValue.textContent = this.gridDensity;
        this.calculateActualGridSize();
    }

    calculateActualGridSize() {
        if (this.targetImage) {
            const aspectRatio = this.targetImage.width / this.targetImage.height;
            
            if (aspectRatio >= 1) {
                // Landscape or square
                this.actualGridWidth = this.gridDensity;
                this.actualGridHeight = Math.round(this.gridDensity / aspectRatio);
            } else {
                // Portrait
                this.actualGridHeight = this.gridDensity;
                this.actualGridWidth = Math.round(this.gridDensity * aspectRatio);
            }
            
            const totalPieces = this.actualGridWidth * this.actualGridHeight;
            this.gridInfo.textContent = `Actual grid: ${this.actualGridWidth}×${this.actualGridHeight} (${totalPieces.toLocaleString()} pieces)`;
        } else {
            this.gridInfo.textContent = 'Actual grid: Select target photo first';
        }
    }

    updateBlending(enabled) {
        this.blendingEnabled = enabled;
        this.blendControls.style.display = enabled ? 'block' : 'none';
    }

    updateBlendAmount(value) {
        this.blendAmount = parseFloat(value);
        this.blendValue.textContent = this.blendAmount.toFixed(1);
    }

    updateEdgeBlur(value) {
        this.edgeBlur = parseInt(value);
        this.edgeBlurValue.textContent = this.edgeBlur;
    }

    switchView(viewType) {
        this.currentView = viewType;
        
        // Update button states
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        
        // Show selected view
        this.sideBySideView.classList.add('hidden');
        this.stackedView.classList.add('hidden');
        this.mosaicOnlyView.classList.add('hidden');
        
        switch(viewType) {
            case 'side-by-side':
                this.sideBySideBtn.classList.add('active');
                this.sideBySideView.classList.remove('hidden');
                break;
            case 'stacked':
                this.stackedBtn.classList.add('active');
                this.stackedView.classList.remove('hidden');
                break;
            case 'mosaic-only':
                this.mosaicOnlyBtn.classList.add('active');
                this.mosaicOnlyView.classList.remove('hidden');
                break;
        }
    }

    updateUI() {
        const canGenerate = this.targetImage && this.helperImages.length > 0 && !this.isProcessing && !this.isLoadingHelpers;
        this.generateBtn.disabled = !canGenerate;
        
        if (this.isProcessing) {
            this.generateText.textContent = 'Generating...';
        } else if (this.isLoadingHelpers) {
            this.generateText.textContent = 'Loading helper photos...';
        } else if (canGenerate) {
            this.generateText.textContent = 'Generate Mosaic';
        } else if (!this.targetImage) {
            this.generateText.textContent = 'Select target photo first';
        } else if (this.helperImages.length === 0) {
            this.generateText.textContent = 'Select helper photos';
        } else {
            this.generateText.textContent = 'Select photos to generate mosaic';
        }
    }

    async generateMosaic() {
        if (!this.targetImage || this.helperImages.length === 0 || this.isProcessing) return;
        
        this.isProcessing = true;
        this.generateSpinner.classList.remove('hidden');
        this.progressContainer.classList.remove('hidden');
        this.updateUI();
        
        try {
            const mosaicImage = await this.createMosaicImage();
            this.displayResult(mosaicImage);
        } catch (error) {
            console.error('Error generating mosaic:', error);
            alert('Error generating mosaic. Please try again.');
        }
        
        this.isProcessing = false;
        this.generateSpinner.classList.add('hidden');
        this.progressContainer.classList.add('hidden');
        this.updateUI();
    }

    async createMosaicImage() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Set canvas size
        const maxSize = 1200;
        const aspectRatio = this.targetImage.width / this.targetImage.height;
        
        if (aspectRatio > 1) {
            canvas.width = Math.min(maxSize, this.targetImage.width);
            canvas.height = canvas.width / aspectRatio;
        } else {
            canvas.height = Math.min(maxSize, this.targetImage.height);
            canvas.width = canvas.height * aspectRatio;
        }
        
        const pieceWidth = canvas.width / this.actualGridWidth;
        const pieceHeight = canvas.height / this.actualGridHeight;
        
        // Pre-calculate helper image average colors
        const helperData = await Promise.all(
            this.helperImages.map(async (img) => ({
                image: img,
                avgColor: await this.getAverageColor(img)
            }))
        );
        
        const totalPieces = this.actualGridWidth * this.actualGridHeight;
        let processedPieces = 0;
        
        // Process each grid piece
        for (let row = 0; row < this.actualGridHeight; row++) {
            for (let col = 0; col < this.actualGridWidth; col++) {
                const x = col * pieceWidth;
                const y = row * pieceHeight;
                
                // Get target piece average color
                const targetColor = await this.getTargetPieceColor(
                    this.targetImage, 
                    col / this.actualGridWidth, 
                    row / this.actualGridHeight, 
                    1 / this.actualGridWidth, 
                    1 / this.actualGridHeight
                );
                
                // Find best matching helper image
                const bestMatch = this.findBestColorMatch(targetColor, helperData);
                
                // Draw helper image piece
                ctx.drawImage(bestMatch.image, x, y, pieceWidth, pieceHeight);
                
                // Apply blending if enabled
                if (this.blendingEnabled) {
                    this.applyAdvancedBlending(ctx, x, y, pieceWidth, pieceHeight, targetColor, bestMatch.image);
                }
                
                // Update progress
                processedPieces++;
                const progress = (processedPieces / totalPieces) * 100;
                this.updateProgress(progress);
                
                // Allow UI to update
                if (processedPieces % 10 === 0) {
                    await new Promise(resolve => setTimeout(resolve, 1));
                }
            }
        }
        
        return canvas;
    }

    async getAverageColor(img) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        let totalR = 0, totalG = 0, totalB = 0;
        const pixelCount = data.length / 4;
        
        for (let i = 0; i < data.length; i += 4) {
            totalR += data[i];
            totalG += data[i + 1];
            totalB += data[i + 2];
        }
        
        return {
            r: totalR / pixelCount,
            g: totalG / pixelCount,
            b: totalB / pixelCount
        };
    }

    async getTargetPieceColor(img, x, y, width, height) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        const pieceWidth = Math.ceil(img.width * width);
        const pieceHeight = Math.ceil(img.height * height);
        const startX = Math.floor(img.width * x);
        const startY = Math.floor(img.height * y);
        
        canvas.width = pieceWidth;
        canvas.height = pieceHeight;
        
        ctx.drawImage(
            img,
            startX, startY, pieceWidth, pieceHeight,
            0, 0, pieceWidth, pieceHeight
        );
        
        const imageData = ctx.getImageData(0, 0, pieceWidth, pieceHeight);
        const data = imageData.data;
        
        let totalR = 0, totalG = 0, totalB = 0;
        const pixelCount = data.length / 4;
        
        for (let i = 0; i < data.length; i += 4) {
            totalR += data[i];
            totalG += data[i + 1];
            totalB += data[i + 2];
        }
        
        return {
            r: totalR / pixelCount,
            g: totalG / pixelCount,
            b: totalB / pixelCount
        };
    }

    findBestColorMatch(targetColor, helperData) {
        let bestMatch = helperData[0];
        let smallestDistance = this.colorDistance(targetColor, bestMatch.avgColor);
        
        for (const helper of helperData) {
            const distance = this.colorDistance(targetColor, helper.avgColor);
            if (distance < smallestDistance) {
                smallestDistance = distance;
                bestMatch = helper;
            }
        }
        
        return bestMatch;
    }

    colorDistance(color1, color2) {
        const deltaR = color1.r - color2.r;
        const deltaG = color1.g - color2.g;
        const deltaB = color1.b - color2.b;
        
        return Math.sqrt(deltaR * deltaR + deltaG * deltaG + deltaB * deltaB);
    }

    applyAdvancedBlending(ctx, x, y, width, height, targetColor, helperImage) {
        if (this.edgeBlur > 0) {
            this.applySoftEdges(ctx, x, y, width, height);
        }
        
        // Color overlay blending
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = this.blendAmount * 0.4;
        
        const color = `rgb(${Math.round(targetColor.r)}, ${Math.round(targetColor.g)}, ${Math.round(targetColor.b)})`;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, width, height);
        
        // Additional soft light blend for better color matching
        ctx.globalCompositeOperation = 'soft-light';
        ctx.globalAlpha = this.blendAmount * 0.2;
        ctx.fillRect(x, y, width, height);
        
        ctx.restore();
    }

    applySoftEdges(ctx, x, y, width, height) {
        const blurSize = this.edgeBlur;
        if (blurSize <= 0) return;
        
        ctx.save();
        
        // Create a gradient mask for soft edges
        const gradient = ctx.createRadialGradient(
            x + width/2, y + height/2, Math.min(width, height) * 0.3,
            x + width/2, y + height/2, Math.min(width, height) * 0.6
        );
        
        gradient.addColorStop(0, `rgba(255,255,255,1)`);
        gradient.addColorStop(0.7, `rgba(255,255,255,0.8)`);
        gradient.addColorStop(1, `rgba(255,255,255,0.3)`);
        
        // Apply soft edge effect
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.1 + (blurSize * 0.05);
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, width, height);
        
        ctx.restore();
    }

    updateProgress(percentage) {
        this.progressFill.style.width = `${percentage}%`;
        this.progressText.textContent = `${Math.round(percentage)}%`;
    }

    displayResult(canvas) {
        // Set up all canvases with the mosaic result
        this.setupCanvas(this.resultCanvas, canvas);
        this.setupCanvas(document.getElementById('resultCanvasStacked'), canvas);
        this.setupCanvas(document.getElementById('resultCanvasOnly'), canvas);
        
        // Set up original image canvases
        this.setupOriginalCanvas();
        
        this.resultSection.classList.remove('hidden');
        this.resultSection.scrollIntoView({ behavior: 'smooth' });
    }

    setupCanvas(targetCanvas, sourceCanvas) {
        targetCanvas.width = sourceCanvas.width;
        targetCanvas.height = sourceCanvas.height;
        const ctx = targetCanvas.getContext('2d');
        ctx.drawImage(sourceCanvas, 0, 0);
    }

    setupOriginalCanvas() {
        const originalCanvases = [
            this.originalCanvas,
            document.getElementById('originalCanvasStacked')
        ];
        
        originalCanvases.forEach(canvas => {
            const maxSize = 1200;
            const aspectRatio = this.targetImage.width / this.targetImage.height;
            
            if (aspectRatio > 1) {
                canvas.width = Math.min(maxSize, this.targetImage.width);
                canvas.height = canvas.width / aspectRatio;
            } else {
                canvas.height = Math.min(maxSize, this.targetImage.height);
                canvas.width = canvas.height * aspectRatio;
            }
            
            const ctx = canvas.getContext('2d');
            ctx.drawImage(this.targetImage, 0, 0, canvas.width, canvas.height);
        });
    }

    downloadImage() {
        const link = document.createElement('a');
        link.download = 'photo-mosaic.png';
        link.href = this.resultCanvas.toDataURL();
        link.click();
    }

    downloadOriginalImage() {
        const link = document.createElement('a');
        link.download = 'original-image.png';
        link.href = this.originalCanvas.toDataURL();
        link.click();
    }

    reset() {
        this.targetImage = null;
        this.helperImages = [];
        this.actualGridWidth = 0;
        this.actualGridHeight = 0;
        
        this.targetInput.value = '';
        this.helperInput.value = '';
        
        this.targetPreview.classList.add('hidden');
        this.targetPlaceholder.classList.remove('hidden');
        this.helperCount.textContent = '0 helper photos selected';
        this.helperLoading.textContent = '';
        this.gridInfo.textContent = 'Actual grid: Select target photo first';
        
        this.resultSection.classList.add('hidden');
        
        this.updateUI();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PhotoMosaicApp();
});