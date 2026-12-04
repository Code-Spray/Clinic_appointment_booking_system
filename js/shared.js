const isInsidePages = window.location.pathname.includes("/pages/");

const rootPath = isInsidePages ? "../" : "./";
const pagesPath = isInsidePages ? "./" : "pages/";

document.querySelector("body").insertAdjacentHTML("afterbegin", `
    <header class="navbar">
        <div class="logo">
            Healthier Clinics
        </div>
        <nav class="nav-links">
            <a href="${rootPath}index.html">Home</a>
            <a href="${pagesPath}profile.html">Profile</a>
        </nav>
        <div class="nav-actions">
            <a href="${pagesPath}login.html" class="btn-login">Login</a>
            <a href="${pagesPath}sign-up.html" class="btn-signup">Sign Up</a>
        </div>
    </header>
`);

document.querySelector("body").insertAdjacentHTML("beforeend", `
    <footer class="footer">
        <p>© 2026 Healthier Clinics. All rights reserved.</p>
    </footer>
    `)