document.addEventListener("DOMContentLoaded", () => {
    const video = document.getElementById("video");
    const cameraBox = document.getElementById("mainCameraBox");
    const scanStatus = document.getElementById("scanStatus");
    const idNextBtn = document.getElementById("idNextBtn");
    
    let stream = null;
    let frontCaptured = false;

    // Camera control function
    async function startCamera(mode = "environment") {
        try {
            if (stream) stream.getTracks().forEach(t => t.stop());
            stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: mode, width: 640, height: 480 } 
            });
            video.srcObject = stream;
        } catch (err) {
            alert("Camera Error: Please allow access to camera.");
        }
    }

    // Step 1: Start with Back Camera
    startCamera("environment");

    // ID Capture Buttons logic
    document.getElementById("captureFrontBtn").onclick = () => {
        frontCaptured = true;
        scanStatus.innerHTML = "<span style='color:green'>Front Captured ✔</span>";
    };

    document.getElementById("captureBackBtn").onclick = () => {
        if (!frontCaptured) return alert("Capture front side first!");
        scanStatus.innerHTML += "<br><span style='color:green'>Back Captured ✔</span>";
        idNextBtn.style.display = "block";
    };

    // NEXT STEP: Morph box to circle and switch camera
    idNextBtn.onclick = async () => {
        document.getElementById("step1").style.display = "none";
        document.getElementById("livePhotoStep").style.display = "block";
        
        // CSS morphing
        cameraBox.classList.add("circle-mode");
        
        // Front camera for face
        await startCamera("user");
    };

    // Step 2: Face Capture
    document.getElementById("captureFaceBtn").onclick = () => {
        document.getElementById("photoStatus").innerHTML = "<span style='color:green'>Face Verified ✅</span>";
        document.getElementById("photoNextBtn").style.display = "block";
        video.pause();
    };

    document.getElementById("photoNextBtn").onclick = () => {
        if (stream) stream.getTracks().forEach(t => t.stop());
        document.getElementById("livePhotoStep").style.display = "none";
        cameraBox.style.display = "none"; // Hide camera for biometric
        document.getElementById("biometricStep").style.display = "block";
    };

    // Step 3: Biometric & Final Redirect
    document.getElementById("biometricBtn").onclick = () => {
        document.getElementById("bioStatus").innerHTML = "<b style='color:green'>Biometric Success ✅</b>";
        document.getElementById("voteNextBtn").style.display = "block";
    };

    document.getElementById("voteNextBtn").onclick = () => {
        sessionStorage.setItem("otpPurpose", "vote");
        console.log("Redirecting to OTP Page...");
        window.location.href = "verification_otp.html"; // Ensure this file name is exact
    };
});