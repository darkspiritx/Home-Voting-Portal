document.addEventListener("DOMContentLoaded", () => {
    // 🔹 Mock Data (In reality, fetch from Flask /api/admin-stats)
    const dbData = {
        totalUsers: 1500,
        votedUsers: [
            { mobile: "98xxxxxx10", status: "Voted", verified: "Yes" },
            { mobile: "91xxxxxx45", status: "Voted", verified: "Yes" },
            { mobile: "88xxxxxx22", status: "Pending", verified: "No" },
            { mobile: "70xxxxxx88", status: "Voted", verified: "Yes" }
        ],
        partyResults: {
            BJP: 520,
            INC: 340,
            AAP: 150,
            BSP: 80,
            NOTA: 30
        }
    };

    // Update Top Cards
    document.getElementById("totalUsers").innerText = dbData.totalUsers;
    const castCount = dbData.votedUsers.filter(u => u.status === "Voted").length;
    document.getElementById("votedCount").innerText = castCount;
    document.getElementById("pendingCount").innerText = dbData.totalUsers - castCount;

    // Update Table
    const tableBody = document.getElementById("voterTableBody");
    dbData.votedUsers.forEach(user => {
        tableBody.innerHTML += `
            <tr>
                <td>${user.mobile}</td>
                <td style="color: ${user.status === 'Voted' ? 'green' : 'orange'}">${user.status}</td>
                <td>${user.verified}</td>
            </tr>
        `;
    });

    // Update Chart
    const ctx = document.getElementById('adminChart').getContext('2d');
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(dbData.partyResults),
            datasets: [{
                data: Object.values(dbData.partyResults),
                backgroundColor: ['#FF9933', '#19AAED', '#00ADEF', '#22409A', '#636e72']
            }]
        }
    });
});