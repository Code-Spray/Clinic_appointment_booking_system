const db = JSON.parse(localStorage.getItem("data"));

function save() {
  localStorage.setItem("data", JSON.stringify(db));
}

function showToast(msg, type) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "toast show " + type;
  setTimeout(function () {
    t.classList.remove("show");
  }, 3000);
}

function clearErrors() {
  document.querySelectorAll(".error").forEach(function (span) {
    span.textContent = "";
  });
}

function setError(field, msg) {
  document.querySelector('[data-error="' + field + '"]').textContent = msg;
}

function findUser(id) {
  const found = db.users.filter(function (u) {
    return u.id === id;
  });
  if (found.length === 0) return null;
  return found[0];
}

// the logged-in admin
const me = findUser(db.currentUser);

/* ---------- Personal information ---------- */

function showProfile() {
  document.getElementById("name").value = me.name;
  document.getElementById("email").value = me.email;
  document.getElementById("phone").value = me.phone;
  document.getElementById("address").value = me.address;
}

function validateProfile(d) {
  clearErrors();
  let ok = true;

  if (d.name.length < 3) {
    setError("name", "Name must be at least 3 characters.");
    ok = false;
  }

  if (d.phone.length !== 11 || isNaN(d.phone)) {
    setError("phone", "Phone must be 11 digits.");
    ok = false;
  }

  if (d.address === "") {
    setError("address", "Address is required.");
    ok = false;
  }

  return ok;
}

function saveProfile(e) {
  e.preventDefault();

  const d = {
    name: document.getElementById("name").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    address: document.getElementById("address").value.trim(),
  };

  if (!validateProfile(d)) return;

  me.name = d.name;
  me.phone = d.phone;
  me.address = d.address;

  save();
  showToast("Profile updated.", "success");
}

/* ---------- Change password ---------- */

function validatePassword(d) {
  clearErrors();
  let ok = true;

  if (d.currentPassword !== me.password) {
    setError("currentPassword", "Current password is wrong.");
    ok = false;
  }

  if (d.newPassword.length < 6) {
    setError("newPassword", "Password must be at least 6 characters.");
    ok = false;
  }

  if (d.confirmPassword !== d.newPassword) {
    setError("confirmPassword", "Passwords do not match.");
    ok = false;
  }

  return ok;
}

function changePassword(e) {
  e.preventDefault();

  const d = {
    currentPassword: document.getElementById("currentPassword").value,
    newPassword: document.getElementById("newPassword").value,
    confirmPassword: document.getElementById("confirmPassword").value,
  };

  if (!validatePassword(d)) return;

  me.password = d.newPassword;
  save();

  document.getElementById("password-form").reset();
  showToast("Password changed.", "success");
}

/* ---------- Start ---------- */

if (me !== null && me.role === "admin") {
  showProfile();
  document.getElementById("profile-form").onsubmit = saveProfile;
  document.getElementById("password-form").onsubmit = changePassword;
}