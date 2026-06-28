
/* =====================
LOGOUT
===================== */
async function logout() {

    await fetch("/logout", { method: "POST" });

    /* RESET UI */
    document.getElementById("dashboard").style.display = "none";
    document.getElementById("loginBox").style.display = "block";

    document.getElementById("frame").src = "";
}
/* =====================
LOGIN
===================== */
async function login() {
    showLoader()
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const res = await fetch("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.error) {
        document.getElementById("msg").innerText = data.error;
        hideLoader()
        return;
    }

    /* SUCCESS → SWITCH UI */
    document.getElementById("loginBox").style.display = "none";
    document.getElementById("dashboard").style.display = "flex";
    hideLoader()
    /* LOAD ADMIN PANEL INSIDE IFRAME */
    document.getElementById("frame").src = "t9nq6aLubvV36TMZsZC73RJA80Ni.html";

}


function showLoader() {
    document.getElementById("fullscreenLoader").classList.remove("hidden");
    document.body.style.overflow = "hidden";
}

function hideLoader() {
    document.getElementById("fullscreenLoader").classList.add("hidden");
    document.body.style.overflow = "auto";
}