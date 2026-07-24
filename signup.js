document.addEventListener("DOMContentLoaded", () => {
    const signupForm = document.getElementById("signupForm");
    const captureBtn = document.getElementById("captureBtn") || document.querySelector('button[type="button"]');
    const submitBtn = document.getElementById("submitBtn");

    // ==========================================
    // 1. INPUT VALIDATION (No Symbols/Mixed Data)
    // ==========================================
    const restrictInput = (id, pattern) => {
        const el = document.getElementById(id);
        if(!el) return;
        el.addEventListener("input", (e) => {
            e.target.value = e.target.value.replace(pattern, "");
        });
    };

    // Sirf Alphabets aur Space (Full Name, Father, Mother)
    restrictInput("fullname", /[^a-zA-Z\s]/g);
    restrictInput("fathername", /[^a-zA-Z\s]/g);
    restrictInput("mothername", /[^a-zA-Z\s]/g);

    // Sirf Numbers (Aadhaar, Mobile)
    restrictInput("aadhaar", /[^0-9]/g);
    restrictInput("mobile", /[^0-9]/g);

    // ==========================================
    // 2. DATA RECOVERY
    // ==========================================
    const savedData = JSON.parse(sessionStorage.getItem("tempSignupData"));
    const photoData = sessionStorage.getItem("capturedUserPic");

    if (savedData) {
        Object.keys(savedData).forEach(key => {
            const field = document.getElementById(key);
            if(field) field.value = savedData[key];
        });
    }

    if (photoData) {
        if (submitBtn) {
            submitBtn.innerText = "REGISTER AS VOTER ✔";
            submitBtn.style.backgroundColor = "#28a745";
            console.log("✅ Photo string found in session. Ready to upload.");
        }
    }

    // ==========================================
    // 3. CAPTURE BUTTON LOGIC
    // ==========================================
    if (captureBtn) {
        captureBtn.addEventListener("click", (e) => {
            e.stopPropagation(); 
            const dataToSave = {
                fullname: document.getElementById("fullname").value.trim(),
                fathername: document.getElementById("fathername").value.trim(),
                mothername: document.getElementById("mothername").value.trim(),
                dob: document.getElementById("dob").value,
                aadhaar: document.getElementById("aadhaar").value.trim(),
                voterid: document.getElementById("voterid").value.trim(),
                mobile: document.getElementById("mobile").value.trim()
            };
            sessionStorage.setItem("tempSignupData", JSON.stringify(dataToSave));
            window.location.href = "face.html"; 
        });
    }

    // ==========================================
    // 4. FINAL SUBMIT (With Optional VoterID Check)
    // ==========================================
    signupForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!photoData) {
            alert("Mandatory: Please capture your live photo first!");
            return;
        }

        const aadhaar = document.getElementById("aadhaar").value.trim();
        const voterid = document.getElementById("voterid").value.trim();

        // Check: Aadhaar or VoterID (At least one)
        if (!aadhaar && !voterid) {
            alert("Please provide either Aadhaar Number or Voter ID.");
            return;
        }

        const mobile = document.getElementById("mobile").value.trim();
        const finalData = {
            fullname: document.getElementById("fullname").value.trim(),
            fathername: document.getElementById("fathername").value.trim(),
            mothername: document.getElementById("mothername").value.trim(),
            dob: document.getElementById("dob").value,
            aadhaar: aadhaar,
            voterid: voterid || "N/A", // Empty hone par bhi dikkt nahi hogi
            mobile: mobile,
            user_pic: photoData // Base64 string for DB
        };

        submitBtn.disabled = true;
        submitBtn.innerText = "Saving Data & Photo...";

        try {
            const res = await fetch("http://127.0.0.1:5000/api/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(finalData)
            });

            const result = await res.json();

            if (res.ok) {
                sessionStorage.setItem("pendingMobile", mobile);
                sessionStorage.setItem("otpPurpose", "signup");
                sessionStorage.removeItem("tempSignupData");
                alert("Success! Photo and Details verified. Redirecting to OTP...");
                window.location.href = "otp.html";
            } else {
                alert("Error: " + (result.message || "Signup failed"));
                submitBtn.disabled = false;
                submitBtn.innerText = "REGISTER AS VOTER";
            }
        } catch (err) {
            alert("Server Error: Check if Flask is running.");
            submitBtn.disabled = false;
        }
    });
});