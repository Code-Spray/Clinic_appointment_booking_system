let db = JSON.parse(localStorage.getItem("data"));
let editId = null;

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

function todayStr() {
  const now = new Date();
  const month = ("0" + (now.getMonth() + 1)).slice(-2);
  const day = ("0" + now.getDate()).slice(-2);
  return now.getFullYear() + "-" + month + "-" + day;
}

function findUser(id) {
  const found = db.users.filter(function (u) {
    return u.id === id;
  });
  if (found.length === 0) return null;
  return found[0];
}

// number of appointments for a patient (optionally only active ones)
function countAppointments(id, onlyActive) {
  const list = db.appointments.filter(function (a) {
    if (a.patientId !== id) return false;
    if (onlyActive && a.status !== "pending" && a.status !== "confirmed") return false;
    return true;
  });
  return list.length;
}

/* ---------- Show list ---------- */

function render() {
  const q = document.getElementById("search").value.trim().toLowerCase();

  const patients = db.users.filter(function (p) {
    if (p.role !== "patient") return false;
    const text = (p.name + " " + p.email + " " + p.phone).toLowerCase();
    return text.indexOf(q) !== -1;
  });

  let html = "";
  patients.forEach(function (p) {
    html += `
      <tr>
        <td>${p.name}</td>
        <td>${p.email}</td>
        <td>${p.phone}</td>
        <td>${p.gender}</td>
        <td>${p.patientInfo.bloodType}</td>
        <td>${countAppointments(p.id, false)}</td>
        <td class="actions">
          <button class="btn btn-small btn-secondary" onclick="editPatient(${p.id})">Edit</button>
          <button class="btn btn-small btn-danger" onclick="deletePatient(${p.id})">Delete</button>
        </td>
      </tr>`;
  });

  document.getElementById("patients-body").innerHTML = html;
  document.getElementById("count").textContent = patients.length + " patient(s)";

  const empty = document.getElementById("empty-msg");
  if (patients.length > 0) {
    empty.classList.add("hidden");
  } else {
    empty.classList.remove("hidden");
  }
}

/* ---------- Form ---------- */

function openForm() {
  const section = document.getElementById("form-section");
  section.classList.remove("hidden");
  section.scrollIntoView({ behavior: "smooth" });
}

function closeForm() {
  document.getElementById("form-section").classList.add("hidden");
  document.getElementById("patient-form").reset();
  clearErrors();
}

function openAdd() {
  editId = null;
  document.getElementById("form-title").textContent = "Add Patient";
  document.getElementById("password").placeholder = "At least 6 characters";
  document.getElementById("patient-form").reset();
  clearErrors();
  openForm();
}

function editPatient(id) {
  const p = findUser(id);
  if (p === null) return;

  editId = id;
  document.getElementById("form-title").textContent = "Edit Patient";
  document.getElementById("password").placeholder = "Leave empty to keep current password";
  document.getElementById("name").value = p.name;
  document.getElementById("email").value = p.email;
  document.getElementById("phone").value = p.phone;
  document.getElementById("password").value = "";
  document.getElementById("gender").value = p.gender;
  document.getElementById("birthDate").value = p.birthDate;
  document.getElementById("address").value = p.address;
  document.getElementById("bloodType").value = p.patientInfo.bloodType;
  document.getElementById("allergies").value = p.patientInfo.allergies.join(", ");
  document.getElementById("medicalHistory").value = p.patientInfo.medicalHistory.join(", ");
  clearErrors();
  openForm();
}

function splitList(text) {
  const parts = text.split(",");
  const result = [];
  parts.forEach(function (part) {
    const item = part.trim();
    if (item !== "") result.push(item);
  });
  return result;
}

function readForm() {
  return {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim().toLowerCase(),
    phone: document.getElementById("phone").value.trim(),
    password: document.getElementById("password").value,
    gender: document.getElementById("gender").value,
    birthDate: document.getElementById("birthDate").value,
    address: document.getElementById("address").value.trim(),
    bloodType: document.getElementById("bloodType").value,
    allergies: splitList(document.getElementById("allergies").value),
    medicalHistory: splitList(document.getElementById("medicalHistory").value),
  };
}

/* ---------- Validation ---------- */

function validate(d) {
  clearErrors();
  let ok = true;

  if (d.name.length < 3) {
    setError("name", "Name must be at least 3 characters.");
    ok = false;
  }

  if (d.email.indexOf("@") === -1 || d.email.indexOf(".") === -1) {
    setError("email", "Enter a valid email.");
    ok = false;
  } else {
    const sameEmail = db.users.filter(function (u) {
      return u.email === d.email && u.id !== editId;
    });
    if (sameEmail.length > 0) {
      setError("email", "This email is already used.");
      ok = false;
    }
  }

  if (d.phone.length !== 11) {
    setError("phone", "Phone must be 11 digits.");
    ok = false;
  }

  if ((editId === null || d.password !== "") && d.password.length < 6) {
    setError("password", "Password must be at least 6 characters.");
    ok = false;
  }

  if (d.gender === "") {
    setError("gender", "Select a gender.");
    ok = false;
  }

  if (d.birthDate === "") {
    setError("birthDate", "Birth date is required.");
    ok = false;
  } else if (d.birthDate > todayStr()) {
    setError("birthDate", "Birth date can't be in the future.");
    ok = false;
  }

  if (d.address === "") {
    setError("address", "Address is required.");
    ok = false;
  }

  if (d.bloodType === "") {
    setError("bloodType", "Select a blood type.");
    ok = false;
  }

  return ok;
}

/* ---------- Save / Delete ---------- */

function savePatient(d) {
  if (editId !== null) {
    const p = findUser(editId);

    p.name = d.name;
    p.email = d.email;
    p.phone = d.phone;
    p.gender = d.gender;
    p.birthDate = d.birthDate;
    p.address = d.address;
    if (d.password !== "") p.password = d.password;
    p.patientInfo.bloodType = d.bloodType;
    p.patientInfo.allergies = d.allergies;
    p.patientInfo.medicalHistory = d.medicalHistory;

    showToast("Patient updated.", "success");
  } else {
    db.meta.lastUserId = db.meta.lastUserId + 1;
    db.users.push({
      id: db.meta.lastUserId,
      name: d.name,
      email: d.email,
      password: d.password,
      phone: d.phone,
      role: "patient",
      gender: d.gender,
      birthDate: d.birthDate,
      avatar: null,
      address: d.address,
      createdAt: todayStr(),
      patientInfo: {
        bloodType: d.bloodType,
        allergies: d.allergies,
        medicalHistory: d.medicalHistory,
      },
    });

    showToast("Patient added.", "success");
  }

  save();
}

function deletePatient(id) {
  if (countAppointments(id, true) > 0) {
    showToast("Can't delete: this patient has active appointments.", "error");
    return;
  }

  if (!confirm("Delete this patient?")) return;

  db.users = db.users.filter(function (u) {
    return u.id !== id;
  });

  save();
  render();
  showToast("Patient deleted.", "success");
}

/* ---------- Events ---------- */

document.getElementById("new-patient-btn").onclick = openAdd;
document.getElementById("cancel-btn").onclick = closeForm;
document.getElementById("search").oninput = render;

document.getElementById("patient-form").onsubmit = function (e) {
  e.preventDefault();
  const d = readForm();

  if (!validate(d)) return;

  savePatient(d);
  closeForm();
  render();
};

render();