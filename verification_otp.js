document.addEventListener("DOMContentLoaded", () => {
    const submitBtn = document.getElementById("submitBtn");
    const otpInput = document.getElementById("otp");
    const otpStatus = document.getElementById("otpStatus");
    const timerDisplay = document.getElementById("timer");
    const resendText = document.getElementById("resendText");
    const thankyouModal = document.getElementById("thankyouModal");
    const closeModal = document.getElementById("closeModal");
    const logoutBtn = document.getElementById("logoutBtn");

    const mobile = sessionStorage.getItem("pendingMobile") || "+91-XXXXXXXXXX";
    const purpose = sessionStorage.getItem("otpPurpose") || "vote";
    document.getElementById("displayMobile").innerText = mobile;

    let countdown = 30;
    let timerInterval = null;

    // Timer Logic
    function startTimer() {
        clearInterval(timerInterval);
        countdown = 30;
        resendText.classList.add("disabled-link");
        
        timerInterval = setInterval(() => {
            countdown--;
            timerDisplay.innerText = `00:${countdown < 10 ? '0' + countdown : countdown}`;
            if (countdown <= 0) {
                clearInterval(timerInterval);
                resendText.classList.remove("disabled-link");
                resendText.innerText = "Resend OTP";
            }
        }, 1000);
    }
    startTimer();

    // Logout Logic
    logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (confirm("Are you sure you want to logout?")) {
            sessionStorage.clear();
            window.location.href = "login.html";
        }
    });

    // Input Validation
    otpInput.addEventListener("input", () => {
        otpInput.value = otpInput.value.replace(/\D/g, "").slice(0, 6);
        submitBtn.disabled = otpInput.value.length !== 6;
    });

    // Final Process (Redirection)
    const finalizeProcess = () => {
        thankyouModal.style.display = "none";
        sessionStorage.clear();
        window.location.href = "signup.html"; 
    };

    // Form Submit
    document.getElementById("otpForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        otpStatus.innerHTML = "<span style='color: blue;'>Verifying OTP...</span>";
        submitBtn.disabled = true;

        try {
            const response = await fetch("http://127.0.0.1:5000/api/verify-otp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ mobile, otp: otpInput.value, purpose })
            });
            const data = await response.json();

            if (response.ok) {
                otpStatus.innerHTML = "<span style='color: green;'>Verified! ✅</span>";
                setTimeout(() => { thankyouModal.style.display = "block"; }, 800);
            } else {
                otpStatus.innerHTML = `<span style='color: red;'>${data.message || "Invalid OTP"}</span>`;
                submitBtn.disabled = false;
            }
        } catch (err) {
            otpStatus.innerHTML = "<span style='color: red;'>Connection Error</span>";
            submitBtn.disabled = false;
        }
    });

    if(closeModal) closeModal.addEventListener("click", finalizeProcess);
    window.addEventListener("click", (e) => { if (e.target === thankyouModal) finalizeProcess(); });
});