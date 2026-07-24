document.addEventListener("DOMContentLoaded", () => {
    const partyForm = document.getElementById("partyForm");
    const nextBtn = document.getElementById("nextBtn");

    // 1. Enable/Disable Button Logic
    // Jab koi party select hogi, tabhi 'Vote Now' button active hoga
    partyForm.addEventListener("change", () => {
        const selectedOption = document.querySelector('input[name="party"]:checked');
        if (selectedOption) {
            nextBtn.disabled = false;
        }
    });

    // 2. Handle Form Submission
    partyForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const selectedOption = document.querySelector('input[name="party"]:checked');
        if (!selectedOption) {
            alert("Please select a party first!");
            return;
        }

        const selectedParty = selectedOption.value;
        const mobile = sessionStorage.getItem("pendingMobile");

        // Session check: Agar mobile number nahi hai to login pe bhejein
        if (!mobile) {
            alert("Session expired! Please login again.");
            window.location.href = "login.html";
            return;
        }

        // Button UI change (Visual feedback)
        nextBtn.disabled = true;
        nextBtn.innerText = "Processing Your Vote...";

        try {
            // API Call: Ye backend ke /api/cast-vote endpoint ko trigger karega
            const response = await fetch("http://127.0.0.1:5000/api/cast-vote", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    mobile: mobile,
                    party: selectedParty
                })
            });

            const data = await response.json();

            if (response.ok) {
                // SUCCESS: OTP bhej diya gaya hai
                console.log("OTP sent for verification.");
                
                // Agle page (OTP verification) ke liye details save karein
                sessionStorage.setItem("votedParty", selectedParty);
                sessionStorage.setItem("otpPurpose", "vote"); 

                // Redirecting to verification page
                window.location.href = "verification.html"; 
            } else {
                // FAILURE: Backend se error message dikhayein (e.g., "Already voted")
                alert(data.msg || "Error: Could not cast vote. Please try again.");
                resetButton();
            }
        } catch (error) {
            // NETWORK ERROR: Backend off hai ya network issue hai
            console.error("Submission error:", error);
            alert("Server error: Connection failed. Make sure your backend is running.");
            resetButton();
        }
    });

    // Function to reset button state
    function resetButton() {
        nextBtn.disabled = false;
        nextBtn.innerText = "Vote Now";
    }
});