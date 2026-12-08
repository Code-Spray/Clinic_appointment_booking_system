const db = JSON.parse(localStorage.getItem("data"));
const form = document.querySelector("form");
const errorBox = document.getElementById("form-error");

function validate(v) {
  if (v.name === "") {
    return "Please enter your full name";
  }

  if (v.email === "" || !v.email.includes("@") || !v.email.includes(".") || v.email.includes(" ")) {
    return "Please enter a valid email";
  }

  if (v.phone.length !== 11 || isNaN(v.phone)) {
    return "Phone must be a valid Egyptian number (11 digits)";
  }

  if (
    !v.phone.startsWith("010") &&
    !v.phone.startsWith("011") &&
    !v.phone.startsWith("012") &&
    !v.phone.startsWith("015")
  ) {
    return "Phone must be a valid Egyptian number (11 digits)";
  }

  if (v.dob === "") {
    return "Please choose your date of birth";
  }

  if (v.gender === "") {
    return "Please select your gender";
  }

  if (v.password.length < 6) {
    return "Password must be at least 6 characters";
  }

  if (v.password !== v.confirm) {
    return "Passwords do not match";
  }

  if (v.terms === false) {
    return "You must agree to the terms";
  }

  for (let i = 0; i < db.users.length; i++) {
    if (db.users[i].email === v.email) {
      return "This email is already registered";
    }
  }

  return "";
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  errorBox.textContent = "";

  const values = {
    name: document.getElementById("fullname").value.trim(),
    email: document.getElementById("email").value.trim().toLowerCase(),
    phone: document.getElementById("phone").value.trim(),
    dob: document.getElementById("dob").value,
    gender: document.getElementById("gender").value,
    password: document.getElementById("password").value,
    confirm: document.getElementById("confirm_password").value,
    terms: document.getElementById("terms").checked
  };

  const error = validate(values);
  if (error) {
    errorBox.textContent = error;
    return;
  }

  db.meta.lastUserId++;
  db.users.push({
    id: db.meta.lastUserId,
    name: values.name,
    email: values.email,
    password: values.password,
    phone: values.phone,
    role: "patient",
    gender: values.gender,
    birthDate: values.dob,
    avatar: "",
    address: "",
    createdAt: new Date().toISOString().slice(0, 10),
    patientInfo: { bloodType: "", medicalHistory: [], allergies: [] }
  });

  localStorage.setItem("data", JSON.stringify(db));
  window.location.href = "login.html";
});