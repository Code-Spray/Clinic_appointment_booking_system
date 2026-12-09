const isInsideAdmin = window.location.pathname.includes("/pages/admin/");
const isInsidePages = window.location.pathname.includes("/pages/");

const rootPath = isInsideAdmin ? "../../" : isInsidePages ? "../" : "./";
const pagesPath = isInsideAdmin ? "../" : isInsidePages ? "./" : "pages/";
const adminPath = isInsideAdmin ? "./" : isInsidePages ? "./admin/" : "pages/admin/";

const adminLinks = [
    { label: "Doctors", file: "doctors.html" },
    { label: "Specialties", file: "specialties.html" },
    { label: "Appointments", file: "appointments.html" },
    { label: "Patients", file: "patients.html" },
];

const currentPage = window.location.pathname.split("/").pop();
const isAdminPage = isInsideAdmin;

const adminMenuItems = adminLinks.map((link) => {
    const isActive = currentPage === link.file ? "active" : "";
    return `<a href="${adminPath}${link.file}" class="${isActive}">${link.label}</a>`;
}).join("");

document.querySelector("body").insertAdjacentHTML("afterbegin", `
    <header class="navbar">
        <div class="logo">
            Healthier Clinics
        </div>
        <nav class="nav-links">
            <a href="${rootPath}index.html">Home</a>
            <a href="${pagesPath}profile.html">Profile</a>
            <details class="nav-dropdown ${isAdminPage ? "active" : ""}">
                <summary>Admin</summary>
                <div class="dropdown-menu">
                    ${adminMenuItems}
                </div>
            </details>
        </nav>
        <div class="nav-actions">
            <a href="${pagesPath}login.html" class="btn-login">Login</a>
            <a href="${pagesPath}sign-up.html" class="btn-signup">Sign up</a>
        </div>
    </header>
`);

document.querySelector("body").insertAdjacentHTML("beforeend", `
    <footer class="footer">
        <p>© 2026 Healthier Clinics. All rights reserved.</p>
    </footer>
`);