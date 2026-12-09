const db = JSON.parse(localStorage.getItem("data"));
const form = document.querySelector("form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const rememberBox = document.getElementById("remember");
const errorBox = document.getElementById("form-error");

const redirects = {
  patient: "patient/profile.html",
  doctor: "doctor/profile.html",
  admin: "admin/doctors.html"
};

// Prefill email if "Remember me" was used before
const savedEmail = localStorage.getItem("rememberedEmail");
if (savedEmail) {
  emailInput.value = savedEmail;
  rememberBox.checked = true;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  errorBox.textContent = "";

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  const user = db.users.find(u => u.email === email && u.password === password);

  if (!user) {
    errorBox.textContent = "Wrong email or password";
    return;
  }

  db.currentUser = user.id;
  localStorage.setItem("data", JSON.stringify(db));

  if (rememberBox.checked) {
    localStorage.setItem("rememberedEmail", email);
  } else {
    localStorage.removeItem("rememberedEmail");
  }

  window.location.href = redirects[user.role];
});