const API_URL = "http://localhost:5001";

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const username =
        document.getElementById("username").value;

    const password =
        document.getElementById("password").value;

    const loginMessage =
        document.getElementById("loginMessage");

    loginMessage.textContent = "Checking...";

    try {

        const response = await fetch(
            `${API_URL}/api/admin/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    username,
                    password
                })
            }
        );

        const data = await response.json();

        if (data.success) {

            loginMessage.textContent =
                "Login successful!";

            localStorage.setItem(
                "adminToken",
                data.token
            );

            window.location.href =
                "dashboard.html";

        } else {

            loginMessage.textContent =
                data.message;

        }

    } catch (error) {

        console.error(error);

        loginMessage.textContent =
            "Unable to connect to the server.";

    }

});