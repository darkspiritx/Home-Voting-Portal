document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const mobile = document.getElementById("mobile").value.trim();

        const res = await fetch("http://127.0.0.1:5000/api/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mobile: mobile })
        });

        if (res.ok) {
            sessionStorage.setItem("pendingMobile", mobile);
            sessionStorage.setItem("otpPurpose", "login"); 
            alert("Login OK! Redirecting...");
            window.location.href = "otp.html"; // Is bar ye 100% chalega
        } else {
            const err = await res.json();
            alert(err.message || "Login failed");
        }
    });
});