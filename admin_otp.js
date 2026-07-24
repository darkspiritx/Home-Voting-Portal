document.addEventListener("DOMContentLoaded", () => {
    const adminOtp = document.getElementById("adminOtp");
    const verifyBtn = document.getElementById("verifyAdminBtn");
    const authStatus = document.getElementById("authStatus");
    const timerDisplay = document.getElementById("timerDisplay");
    const resendLink = document.getElementById("resendLink");

    let countdown = 30;
    let timerInterval = null;

    // --- Timer Function ---
    function startTimer() {
        clearInterval(timerInterval);
        countdown = 30;
        resendLink.style.display = "none";
        timerDisplay.style.display = "inline";

        timerInterval = setInterval(() => {
            countdown--;
            let sec = countdown < 10 ? "0" + countdown : countdown;
            timerDisplay.innerText = "00:" + sec;

            if (countdown <= 0) {
                clearInterval(timerInterval);
                timerDisplay.style.display = "none";
                resendLink.style.display = "inline";
            }
        }, 1000);
    }

    startTimer(); // Page load par timer shuru

    // --- Resend Link Logic ---
    resendLink.addEventListener("click", () => {
        authStatus.innerText = "New OTP sent to admin device...";
        authStatus.style.color = "blue";
        // Yahan aap apna resend API call kar sakte hain
        startTimer();
    });

    // --- Input Validation ---
    adminOtp.addEventListener("input", () => {
        adminOtp.value = adminOtp.value.replace(/\D/g, ""); // Sirf numbers allow karein
        verifyBtn.disabled = adminOtp.value.length !== 6;
    });

    // --- Verify OTP Logic ---
    verifyBtn.addEventListener("click", async () => {
        const otp = adminOtp.value;
        authStatus.innerText = "Authenticating...";
        authStatus.style.color = "black";
        verifyBtn.disabled = true;

        try {
            // Maan lijiye aapka admin endpoint alag hai
            const response = await fetch("http://127.0.0.1:5000/api/verify-admin-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ otp: otp })
            });

            const data = await response.json();

            if (response.ok) {
                authStatus.innerHTML = "<span style='color:green;'>Access Granted! Redirecting...</span>";
                setTimeout(() => {
                    window.location.href = "admin_dashboard.html";
                }, 1000);
            } else {
                authStatus.innerHTML = `<span style='color:red;'>Access Denied: ${data.message}</span>`;
                verifyBtn.disabled = false;
            }
        } catch (err) {
            authStatus.innerHTML = "<span style='color:red;'>Server Connection Failed</span>";
            verifyBtn.disabled = false;
        }
    });
});