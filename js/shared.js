const path = window.location.pathname;
const inPages = path.includes("/pages/");

// Check subfolder: if "/admin/" then "admin", else if "/doctor/" then "doctor", else if "/patient/" then "patient", else ""
const folder = path.includes("/admin/") ? "admin"
  : path.includes("/doctor/") ? "doctor"
  : path.includes("/patient/") ? "patient"
  : "";

// Root path: if in a role folder then "../../", else if in /pages/ then "../", else "./" (index.html)
const base = folder ? "../../" : inPages ? "../" : "./";

// Pages path: "./pages/" from root, "../pages/" from /pages/, "../../pages/" from a role folder
const pages = base + "pages/";
const currentFile = path.split("/").pop() || "index.html";

const homeByRole = {
  patient: pages + "patient/patient_dashboard.html",
  doctor: pages + "doctor/profile.html",
  admin: pages + "admin/doctors.html",
};

// Get current logged-in user from localStorage
function getCurrentUser() {
  const data = JSON.parse(localStorage.getItem("data") || "null");
  if (!data || data.currentUser == null) return null;
  return data.users.find((u) => u.id === data.currentUser) || null;
}

function logout() {
  const data = JSON.parse(localStorage.getItem("data") || "null");
  if (data) {
    data.currentUser = null;
    localStorage.setItem("data", JSON.stringify(data));
  }
  window.location.href = pages + "login.html";
}

// Navigation links for each role
function getMenu(role) {
  const home = { label: "Home", url: base + "index.html" };

  if (role === "patient") {
    return [
      home,
      { label: "Profile", url: pages + "patient/profile.html" },
      { label: "Dashboard", url: pages + "patient/patient_dashboard.html" },
      { label: "My Appointments", url: pages + "patient/myappointments.html" },
      { label: "Book", url: pages + "patient/bookappointment.html" },
    ];
  }
  if (role === "doctor") {
    return [
      home,
      { label: "My Profile", url: pages + "doctor/profile.html" },
    ];
  }
  if (role === "admin") {
    return [
      home,
      { label: "Profile", url: pages + "admin/profile.html" },
      { label: "Doctors", url: pages + "admin/doctors.html" },
      { label: "Specialties", url: pages + "admin/specialties.html" },
      { label: "Appointments", url: pages + "admin/appointments.html" },
      { label: "Patients", url: pages + "admin/patients.html" },
    ];
  }
  return [home];
}

// Protect role pages and redirect logged-in users away from auth pages
const user = getCurrentUser();

if (folder && !user) {
  window.location.replace(pages + "login.html");
} else if (folder && user.role !== folder) {
  window.location.replace(homeByRole[user.role]);
} else if (user && (currentFile === "login.html" || currentFile === "sign-up.html")) {
  window.location.replace(homeByRole[user.role]);
} else if (!document.body.hasAttribute("data-layout")) {
  // Build navbar and footer (skipped for pages with their own layout, e.g. the doctor dashboard)
  const linksHTML = getMenu(user ? user.role : "guest")
    .map((item) => {
      const isActive = item.url.endsWith("/" + currentFile) ? "active" : "";
      return `<a href="${item.url}" class="${isActive}">${item.label}</a>`;
    })
    .join("");

  const actionsHTML = user
    ? `<span class="nav-user">${user.name} · ${user.role}</span>
       <button id="logout-btn" class="btn-login" type="button">Logout</button>`
    : `<a href="${pages}login.html" class="btn-login">Login</a>
       <a href="${pages}sign-up.html" class="btn-signup">Sign up</a>`;

  document.body.insertAdjacentHTML("afterbegin", `
    <header class="navbar">
      <div class="logo">Healthier Clinics</div>
      <nav class="nav-links">${linksHTML}</nav>
      <div class="nav-actions">${actionsHTML}</div>
    </header>
  `);

  document.body.insertAdjacentHTML("beforeend", `
    <footer class="footer">
      <p>© 2026 Healthier Clinics. All rights reserved.</p>
    </footer>
  `);

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.onclick = logout;
}