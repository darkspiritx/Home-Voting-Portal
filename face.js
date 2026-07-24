document.addEventListener("DOMContentLoaded", () => {
    const video = document.getElementById('video');
    const border = document.getElementById('camera-border');
    const statusText = document.getElementById('status-text');
    const captureBtn = document.getElementById('captureBtn');
    
    // Processing ke liye hidden canvas
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    let stream = null;
    let isPhotoCaptured = false; // Flag to track capture

    // 1. Camera Start
    async function initCamera() {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: "user", width: 640, height: 480 } 
            });
            video.srcObject = stream;
            video.play();
            
            // Start Analyzing Frames
            requestAnimationFrame(analyzeFrame);
        } catch (err) {
            statusText.innerText = "Error: Camera Access Denied!";
            statusText.style.color = "#dc3545";
        }
    }

    // 2. Real-time Quality Analysis
    function analyzeFrame() {
        if (!video.videoWidth) {
            requestAnimationFrame(analyzeFrame);
            return;
        }

        canvas.width = 64; 
        canvas.height = 64;
        ctx.drawImage(video, 0, 0, 64, 64);
        
        const imageData = ctx.getImageData(0, 0, 64, 64).data;
        let brightness = 0;

        for (let i = 0; i < imageData.length; i += 4) {
            // Standard brightness formula
            brightness += (0.299 * imageData[i] + 0.587 * imageData[i + 1] + 0.114 * imageData[i + 2]);
        }

        const avgBrightness = brightness / (canvas.width * canvas.height);

        // --- Color & Status Logic ---
        if (avgBrightness < 50) {
            // Dark Mode
            border.style.borderColor = "#dc3545"; // Red
            border.style.boxShadow = "0 0 20px rgba(220, 53, 69, 0.6)";
            statusText.innerText = "⚠️ Photo is too dark! Need more light.";
            statusText.style.color = "#dc3545";
            captureBtn.disabled = true;
        } 
        else if (avgBrightness > 210) {
            // Too Bright
            border.style.borderColor = "#ffc107"; // Yellow/Orange
            statusText.innerText = "⚠️ Too much light! Adjust position.";
            statusText.style.color = "#ffc107";
            captureBtn.disabled = true;
        }
        else {
            // Perfect Mode
            border.style.borderColor = "#28a745"; // Green
            border.style.boxShadow = "0 0 20px rgba(40, 167, 69, 0.6)";
            statusText.innerText = "✅ Perfect! Face is visible.";
            statusText.style.color = "#28a745";
            captureBtn.disabled = false;
        }

        // Loop the analysis if photo not yet captured
        if (!isPhotoCaptured) {
            setTimeout(() => requestAnimationFrame(analyzeFrame), 100);
        }
    }

    // 3. Capture and Prevent Empty Redirect
    captureBtn.addEventListener('click', () => {
        isPhotoCaptured = true; // Stop analysis loop

        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = video.videoWidth;
        finalCanvas.height = video.videoHeight;
        finalCanvas.getContext('2d').drawImage(video, 0, 0);
        
        const base64Img = finalCanvas.toDataURL('image/jpeg', 0.8);
        
        // Data Store karein
        sessionStorage.setItem("capturedUserPic", base64Img);
        sessionStorage.setItem("isPhotoVerified", "true");

        // UI Feedback
        statusText.innerText = "Success! Saving & Redirecting...";
        captureBtn.innerText = "Please Wait...";
        captureBtn.style.background = "#28a745";

        setTimeout(() => {
            window.location.href = "signup.html"; 
        }, 1500);
    });

    initCamera();
});