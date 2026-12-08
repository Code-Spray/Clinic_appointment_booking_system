let db = JSON.parse(localStorage.getItem("data"));
let editId = null;

const VALID_DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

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

function todayStr() {
  const now = new Date();
  const month = ("0" + (now.getMonth() + 1)).slice(-2);
  const day = ("0" + now.getDate()).slice(-2);
  return now.getFullYear() + "-" + month + "-" + day;
}

function getValue(id) {
  return document.getElementById(id).value.trim();
}

function setValue(id, value) {
  document.getElementById(id).value = value;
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

function findUser(id) {
  const found = db.users.filter(function (u) {
    return u.id === id;
  });
  if (found.length === 0) return null;
  return found[0];
}

function findSpecialtyName(id) {
  const found = db.specialties.filter(function (s) {
    return s.id === id;
  });
  if (found.length === 0) return "";
  return found[0].name;
}

/* ---------- Errors ---------- */

function clearErrors() {
  document.querySelectorAll(".error").forEach(function (span) {
    span.textContent = "";
  });
  document.querySelectorAll("input, select, textarea").forEach(function (field) {
    field.classList.remove("invalid");
  });
}

function setError(field, msg) {
  document.querySelector('[data-error="' + field + '"]').textContent = msg;
  document.getElementById(field).classList.add("invalid");
}

/* ---------- Show list ---------- */

function render() {
  const q = document.getElementById("search").value.trim().toLowerCase();

  const doctors = db.users.filter(function (u) {
    if (u.role !== "doctor") return false;
    const text = (u.name + " " + u.email + " " + u.doctorInfo.specialtyName).toLowerCase();
    return text.indexOf(q) !== -1;
  });

  let html = "";
  doctors.forEach(function (d) {
    let badge = '<span class="badge badge-inactive">Inactive</span>';
    if (d.doctorInfo.isActive) {
      badge = '<span class="badge badge-active">Active</span>';
    }

    html += `
      <tr>
        <td>${d.name}</td>
        <td>${d.email}</td>
        <td>${d.doctorInfo.specialtyName}</td>
        <td>${d.doctorInfo.consultationFee} EGP</td>
        <td>${badge}</td>
        <td class="actions">
          <button class="btn btn-small btn-secondary" onclick="openEditForm(${d.id})">Edit</button>
          <button class="btn btn-small btn-danger" onclick="deleteDoctor(${d.id})">Delete</button>
        </td>
      </tr>`;
  });

  document.getElementById("doctors-body").innerHTML = html;
  document.getElementById("count").textContent = doctors.length + " doctor(s)";

  const empty = document.getElementById("empty-msg");
  if (doctors.length > 0) {
    empty.classList.add("hidden");
  } else {
    empty.classList.remove("hidden");
  }
}

function populateSpecialties() {
  let html = '<option value="">Select specialty</option>';
  db.specialties.forEach(function (s) {
    html += '<option value="' + s.id + '">' + s.name + "</option>";
  });
  document.getElementById("specialtyId").innerHTML = html;
}

/* ---------- Form ---------- */

function showForm() {
  const section = document.getElementById("form-section");
  section.classList.remove("hidden");
  section.scrollIntoView({ behavior: "smooth" });
}

function closeForm() {
  document.getElementById("form-section").classList.add("hidden");
  document.getElementById("doctor-form").reset();
  clearErrors();
}

function openAddForm() {
  editId = null;
  document.getElementById("doctor-form").reset();
  document.getElementById("form-title").textContent = "Add Doctor";
  document.getElementById("password").placeholder = "At least 6 characters";
  clearErrors();
  showForm();
}

function openEditForm(id) {
  const u = findUser(id);
  if (u === null) return;

  const info = u.doctorInfo;
  editId = id;

  setValue("name", u.name);
  setValue("email", u.email);
  setValue("phone", u.phone);
  setValue("password", "");
  setValue("gender", u.gender);
  setValue("birthDate", u.birthDate);
  setValue("address", u.address);
  setValue("specialtyId", info.specialtyId);
  setValue("experienceYears", info.experienceYears);
  setValue("consultationFee", info.consultationFee);
  setValue("bio", info.bio);
  setValue("clinicAddress", info.clinicAddress);
  setValue("clinicPhone", info.clinicPhone);
  setValue("isActive", String(info.isActive));
  setValue("availableDays", info.availableDays.join(", "));
  setValue("availableTimes", info.availableTimes.join(", "));
  setValue("languages", info.languages.join(", "));

  document.getElementById("form-title").textContent = "Edit Doctor";
  document.getElementById("password").placeholder = "Leave empty to keep current password";
  clearErrors();
  showForm();
}

function readForm() {
  return {
    name: getValue("name"),
    email: getValue("email").toLowerCase(),
    phone: getValue("phone"),
    password: document.getElementById("password").value,
    gender: getValue("gender"),
    birthDate: getValue("birthDate"),
    address: getValue("address"),
    specialtyId: Number(getValue("specialtyId")),
    experienceYears: getValue("experienceYears"),
    consultationFee: getValue("consultationFee"),
    bio: getValue("bio"),
    clinicAddress: getValue("clinicAddress"),
    clinicPhone: getValue("clinicPhone"),
    isActive: getValue("isActive") === "true",
    availableDays: splitList(getValue("availableDays")),
    availableTimes: splitList(getValue("availableTimes")),
    languages: splitList(getValue("languages")),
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

  if (d.phone.length !== 11 || isNaN(d.phone)) {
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
  }

  if (d.address === "") {
    setError("address", "Address is required.");
    ok = false;
  }

  if (d.specialtyId === 0) {
    setError("specialtyId", "Select a specialty.");
    ok = false;
  }

  const exp = Number(d.experienceYears);
  if (d.experienceYears === "" || exp < 0 || exp > 60) {
    setError("experienceYears", "Enter a value between 0 and 60.");
    ok = false;
  }

  const fee = Number(d.consultationFee);
  if (d.consultationFee === "" || fee < 0) {
    setError("consultationFee", "Fee must be 0 or more.");
    ok = false;
  }

  if (d.clinicAddress === "") {
    setError("clinicAddress", "Clinic address is required.");
    ok = false;
  }

  if (d.clinicPhone.length < 9 || isNaN(d.clinicPhone)) {
    setError("clinicPhone", "Enter a valid clinic phone number.");
    ok = false;
  }

  const badDays = d.availableDays.filter(function (day) {
    return VALID_DAYS.indexOf(day) === -1;
  });
  if (d.availableDays.length === 0 || badDays.length > 0) {
    setError("availableDays", "Use valid day names separated by commas.");
    ok = false;
  }

  const badTimes = d.availableTimes.filter(function (t) {
    return t.length !== 5 || t.indexOf(":") !== 2;
  });
  if (d.availableTimes.length === 0 || badTimes.length > 0) {
    setError("availableTimes", "Use times like 10:00, 14:30 separated by commas.");
    ok = false;
  }

  if (d.languages.length === 0) {
    setError("languages", "Add at least one language.");
    ok = false;
  }

  if (d.bio.length < 10) {
    setError("bio", "Bio must be at least 10 characters.");
    ok = false;
  }

  return ok;
}

/* ---------- Save / Delete ---------- */

function fillDoctorInfo(info, d) {
  info.specialtyId = d.specialtyId;
  info.specialtyName = findSpecialtyName(d.specialtyId);
  info.bio = d.bio;
  info.experienceYears = Number(d.experienceYears);
  info.consultationFee = Number(d.consultationFee);
  info.availableDays = d.availableDays;
  info.availableTimes = d.availableTimes;
  info.clinicAddress = d.clinicAddress;
  info.clinicPhone = d.clinicPhone;
  info.languages = d.languages;
  info.isActive = d.isActive;
}

function saveDoctor(d) {
  if (editId !== null) {
    const u = findUser(editId);

    u.name = d.name;
    u.email = d.email;
    u.phone = d.phone;
    u.gender = d.gender;
    u.birthDate = d.birthDate;
    u.address = d.address;
    if (d.password !== "") u.password = d.password;
    fillDoctorInfo(u.doctorInfo, d);

    showToast("Doctor updated successfully.", "success");
  } else {
    db.meta.lastUserId = db.meta.lastUserId + 1;

    const info = { qualifications: [], rating: 0, reviewsCount: 0 };
    fillDoctorInfo(info, d);

    db.users.push({
      id: db.meta.lastUserId,
      name: d.name,
      email: d.email,
      password: d.password,
      phone: d.phone,
      role: "doctor",
      gender: d.gender,
      birthDate: d.birthDate,
      avatar: null,
      address: d.address,
      createdAt: todayStr(),
      doctorInfo: info,
    });

    showToast("Doctor added successfully.", "success");
  }

  save();
}

function deleteDoctor(id) {
  const activeAppointments = db.appointments.filter(function (a) {
    return a.doctorId === id && (a.status === "pending" || a.status === "confirmed");
  });

  if (activeAppointments.length > 0) {
    showToast("Can't delete: this doctor has pending or confirmed appointments.", "error");
    return;
  }

  if (!confirm("Are you sure you want to delete this doctor?")) return;

  db.users = db.users.filter(function (u) {
    return u.id !== id;
  });

  save();
  render();
  showToast("Doctor deleted.", "success");
}

/* ---------- Events ---------- */

document.getElementById("new-doctor-btn").onclick = openAddForm;
document.getElementById("cancel-btn").onclick = closeForm;
document.getElementById("search").oninput = render;

document.getElementById("doctor-form").onsubmit = function (e) {
  e.preventDefault();
  const d = readForm();

  if (!validate(d)) return;

  saveDoctor(d);
  closeForm();
  render();
};

populateSpecialties();
render();