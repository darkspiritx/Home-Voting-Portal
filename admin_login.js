document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("adminLoginForm");
    const errorMsg = document.getElementById("errorMsg");

    // FIXED ADMIN CREDENTIALS
    const ADMIN_DATA = {
        mobile: "9140359763",
        email: "shihit0929@gmail.com",
        password: "admin@shihit0929"
    };

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const inputMob = document.getElementById("adminMob").value.trim();
        const inputEmail = document.getElementById("adminEmail").value.trim();
        const inputPass = document.getElementById("adminPass").value.trim();

        // Checking Credentials
        if (
            inputMob === ADMIN_DATA.mobile &&
            inputEmail === ADMIN_DATA.email &&
            inputPass === ADMIN_DATA.password
        ) {
            // Success Logic
            errorMsg.style.color = "#10b981";
            errorMsg.innerText = "Login Successful! Redirecting...";
            
            // Session storage me save karo taaki dashboard page access ho sake
            sessionStorage.setItem("adminLoggedIn", "true");

            setTimeout(() => {
                window.location.href = "admin_otp.html"; // Admin Dashboard Page
            }, 1500);
        } else {
            // Failure Logic
            errorMsg.style.color = "#ef4444";
            errorMsg.innerText = "Invalid Mobile, Email, or Password!";
            
            // Input field shake effect (optional)
            loginForm.style.animation = "shake 0.3s ease";
            setTimeout(() => { loginForm.style.animation = ""; }, 300);
        }
    });
});