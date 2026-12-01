
const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const pesanError = document.getElementById("pesanError");

    if (username === "admin" && password === "admin123") {
        sessionStorage.setItem("ohmymart_login", "true");
        window.location.href = "admin.html";
    } else {
        pesanError.textContent = "Username atau password salah!";
    }
});