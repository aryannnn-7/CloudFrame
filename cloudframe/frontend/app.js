/**
 * CloudFrame - Frontend Logic
 * Handles S3 pre-signed URL upload and polling for processed results.
 */

// --- CONFIGURATION ---
// Update these values after deploying your AWS infrastructure
const API_BASE_URL = 'https://iw0sesvtj6.execute-api.us-east-1.amazonaws.com/Prod';
const OUTPUT_BASE_URL = 'https://cloudframe-processed-outputs.s3.us-east-1.amazonaws.com';
const POLL_INTERVAL = 2000; // 2 seconds

// --- DOM ELEMENTS ---
const dropZone = document.getElementById('dropZone');
const imageInput = document.getElementById('imageInput');
const uploadBtn = document.getElementById('uploadBtn');
const statusBar = document.getElementById('statusBar');
const resultsSection = document.getElementById('resultsSection');
const processedPreview = document.getElementById('processedPreview');
const resizedLink = document.getElementById('resizedLink');
const thumbnailLink = document.getElementById('thumbnailLink');
const metadataDisplay = document.getElementById('metadataDisplay');
const resetBtn = document.getElementById('resetBtn');

let selectedFile = null;

// --- INITIALIZATION ---
dropZone.addEventListener('click', () => imageInput.click());

imageInput.addEventListener('change', (e) => {
    handleFileSelect(e.target.files[0]);
});

// Drag and drop handlers
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    handleFileSelect(e.dataTransfer.files[0]);
});

uploadBtn.addEventListener('click', startUploadProcess);
resetBtn.addEventListener('click', resetUI);

// --- FUNCTIONS ---

function handleFileSelect(file) {
    if (!file) return;

    // Validation
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
        updateStatus('Error', 'Invalid file type. Please select a JPG, PNG, or WEBP image.');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        updateStatus('Error', 'File too large. Maximum size is 10MB.');
        return;
    }

    selectedFile = file;
    uploadBtn.disabled = false;
    updateStatus('Idle', `Ready to upload: ${file.name}`);
}

async function startUploadProcess() {
    if (!selectedFile) return;

    try {
        uploadBtn.disabled = true;
        updateStatus('Uploading', 'Requesting pre-signed URL...');

        // 1. Get Pre-signed URL
        // Example: GET /presign?filename=image.jpg&type=image/jpeg
        const presignRes = await fetch(`${API_BASE_URL}/presign?filename=${encodeURIComponent(selectedFile.name)}&type=${encodeURIComponent(selectedFile.type)}`);
        
        if (!presignRes.ok) throw new Error('Failed to get pre-signed URL');
        
        const { url } = await presignRes.json();

        // 2. Upload directly to S3
        updateStatus('Uploading', 'Uploading to S3... please wait.');
        const uploadRes = await fetch(url, {
            method: 'PUT',
            headers: { 'Content-Type': selectedFile.type },
            body: selectedFile
        });

        if (!uploadRes.ok) throw new Error('S3 upload failed');

        // 3. Poll for processed result
        updateStatus('Processing', 'Lambda is processing your image...');
        pollForResults(selectedFile.name);

    } catch (error) {
        console.error(error);
        updateStatus('Error', `Upload failed: ${error.message}`);
        uploadBtn.disabled = false;
    }
}

async function pollForResults(originalFilename) {
    const baseName = originalFilename.split('.').slice(0, -1).join('.');
    
    // Learners Lab URL Format: https://<bucket>.s3.<region>.amazonaws.com/<key>
    const thumbnailUrl = `${OUTPUT_BASE_URL}/${baseName}-200.webp`;
    const resizedUrl = `${OUTPUT_BASE_URL}/${baseName}-800.webp`;
    const metadataUrl = `${OUTPUT_BASE_URL}/${baseName}-metadata.json`;

    const poll = async () => {
        try {
            // Check if the 800px version exists yet via a HEAD request to S3
            const res = await fetch(resizedUrl, { method: 'HEAD' });
            
            if (res.ok) {
                // Done! Fetch metadata and show results
                const metaRes = await fetch(metadataUrl);
                const metadata = await metaRes.json();
                
                showResults(resizedUrl, thumbnailUrl, metadata);
            } else {
                // Not ready, try again
                setTimeout(poll, POLL_INTERVAL);
            }
        } catch (e) {
            // Network error during poll, retry anyway
            setTimeout(poll, POLL_INTERVAL);
        }
    };

    poll();
}

function showResults(resizedUrl, thumbnailUrl, metadata) {
    updateStatus('Success', 'Done! Your processed image is ready.');
    
    processedPreview.src = resizedUrl;
    resizedLink.href = resizedUrl;
    thumbnailLink.href = thumbnailUrl;
    metadataDisplay.textContent = JSON.stringify(metadata, null, 2);
    
    resultsSection.classList.remove('hidden');
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function updateStatus(state, message) {
    statusBar.className = `status-bar ${state.toLowerCase()}`;
    
    let stateMessage = '';
    switch(state) {
        case 'Idle': stateMessage = message || 'Select an image to get started.'; break;
        case 'Uploading': stateMessage = message || 'Uploading to S3... please wait.'; break;
        case 'Processing': stateMessage = message || 'Lambda is processing your image.'; break;
        case 'Success': stateMessage = 'Success! Done! Your processed image is ready.'; break;
        case 'Error': stateMessage = `Error: ${message || 'Upload failed. Check file type and size.'}`; break;
    }
    
    statusBar.textContent = stateMessage;
}

function resetUI() {
    selectedFile = null;
    imageInput.value = '';
    uploadBtn.disabled = true;
    updateStatus('Idle');
    resultsSection.classList.add('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
