document.addEventListener("DOMContentLoaded", () => {
    const mobile = sessionStorage.getItem("pendingMobile") || "Registered Mobile";
    const purpose = sessionStorage.getItem("otpPurpose");
    const displayMobile = document.getElementById("displayMobile");
    const otpInput = document.getElementById("otp");
    const timerDisplay = document.getElementById("timer");
    const resendText = document.getElementById("resendText");

    // Mobile number dikhane ke liye
    if (displayMobile) displayMobile.innerText = mobile;

    let countdown = 30;
    let timerInterval = null;

    // --- Timer Function ---
    function startTimer() {
        clearInterval(timerInterval);
        countdown = 30;
        resendText.style.color = "gray";
        resendText.style.pointerEvents = "none"; // Click disable karein
        resendText.classList.add("disabled-link");

        timerInterval = setInterval(() => {
            countdown--;
            let displaySec = countdown < 10 ? `0${countdown}` : countdown;
            timerDisplay.innerText = `00:${displaySec}`;

            if (countdown <= 0) {
                clearInterval(timerInterval);
                timerDisplay.innerText = "00:00";
                resendText.style.color = "#0052cc"; // Active color
                resendText.style.pointerEvents = "auto"; // Click allow karein
                resendText.classList.remove("disabled-link");
                resendText.innerText = "Resend OTP";
            }
        }, 1000);
    }

    startTimer(); // Load hote hi timer start

    // --- Resend OTP Logic ---
    resendText.addEventListener("click", async () => {
        if (countdown > 0) return;

        try {
            resendText.innerText = "Sending...";
            const res = await fetch("http://127.0.0.1:5000/api/resend-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ mobile: mobile, purpose: purpose })
            });

            if (res.ok) {
                alert("OTP Resent Successfully! 📩");
                startTimer();
            } else {
                alert("Failed to resend OTP. Try again.");
                resendText.innerText = "Resend OTP";
            }
        } catch (err) {
            alert("Server connection error.");
        }
    });

    // --- Verify OTP Logic ---
    document.getElementById("otpForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById("submitBtn");
        submitBtn.innerText = "Verifying...";
        submitBtn.disabled = true;

        try {
            const res = await fetch("http://127.0.0.1:5000/api/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    mobile: mobile, 
                    otp: otpInput.value.trim(), 
                    purpose: purpose 
                })
            });

            const result = await res.json();
            if (res.ok) {
                alert("Verified! ✅");
                if (purpose === "signup") {
                    window.location.href = "login.html";
                } else {
                    sessionStorage.setItem("user", JSON.stringify(result.user));
                    window.location.href = "party.html";
                }
            } else {
                alert(result.message || "Invalid OTP");
                submitBtn.innerText = "Verify & Proceed";
                submitBtn.disabled = false;
            }
        } catch (err) {
            alert("Error: Could not connect to server.");
            submitBtn.innerText = "Verify & Proceed";
            submitBtn.disabled = false;
        }
    });
});