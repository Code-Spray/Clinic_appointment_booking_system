const $ = (id) => document.getElementById(id);

const els = {
  body: $("doctors-body"),
  search: $("search"),
  count: $("count"),
  empty: $("empty-msg"),
  newBtn: $("new-doctor-btn"),
  formSection: $("form-section"),
  formTitle: $("form-title"),
  form: $("doctor-form"),
  id: $("doctor-id"),
  specialty: $("specialtyId"),
  password: $("password"),
  cancelBtn: $("cancel-btn"),
  toast: $("toast"),
};

const VALID_DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const TEXT_FIELDS = ["name", "email", "phone", "password", "gender", "birthDate", "address",
  "specialtyId", "experienceYears", "consultationFee", "bio", "clinicAddress",
  "clinicPhone", "isActive", "availableDays", "availableTimes", "languages"];

let db = JSON.parse(localStorage.getItem("data"));
let toastTimer = null;

/* ---------- Helpers ---------- */

function save() {
  localStorage.setItem("data", JSON.stringify(db));
}

function getDoctors() {
  return db.users.filter((u) => u.role === "doctor");
}

function splitList(str) {
  return str.split(",").map((s) => s.trim()).filter(Boolean);
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function showToast(msg, type = "success") {
  els.toast.textContent = msg;
  els.toast.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 3000);
}

/* ---------- Render ---------- */

function render() {
  const q = els.search.value.trim().toLowerCase();

  const list = getDoctors().filter((d) => {
    if (!q) return true;
    return [d.name, d.email, d.doctorInfo.specialtyName]
      .some((text) => text.toLowerCase().includes(q));
  });

  els.count.textContent = `${list.length} doctor(s)`;
  els.empty.classList.toggle("hidden", list.length > 0);

  els.body.innerHTML = list.map((d) => {
    const i = d.doctorInfo;
    return `
      <tr>
        <td>${escapeHtml(d.name)}</td>
        <td>${escapeHtml(d.email)}</td>
        <td>${escapeHtml(i.specialtyName)}</td>
        <td>${i.consultationFee} EGP</td>
        <td>
          <span class="badge ${i.isActive ? "badge-active" : "badge-inactive"}">
            ${i.isActive ? "Active" : "Inactive"}
          </span>
        </td>
        <td class="actions">
          <button class="btn btn-small btn-secondary" data-action="edit" data-id="${d.id}">Edit</button>
          <button class="btn btn-small btn-danger" data-action="delete" data-id="${d.id}">Delete</button>
        </td>
      </tr>`;
  }).join("");
}

function populateSpecialties() {
  els.specialty.innerHTML = `<option value="">Select specialty</option>` +
    db.specialties.map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join("");
}

/* ---------- Form ---------- */

function openAddForm() {
  els.form.reset();
  els.id.value = "";
  els.formTitle.textContent = "Add Doctor";
  els.password.placeholder = "At least 6 characters";
  clearErrors();
  els.formSection.classList.remove("hidden");
  els.formSection.scrollIntoView({ behavior: "smooth" });
}

function openEditForm(id) {
  const u = db.users.find((x) => x.id === id);
  if (!u) return;
  const i = u.doctorInfo;

  const values = {
    name: u.name,
    email: u.email,
    phone: u.phone,
    password: "",
    gender: u.gender,
    birthDate: u.birthDate,
    address: u.address,
    specialtyId: i.specialtyId,
    experienceYears: i.experienceYears,
    consultationFee: i.consultationFee,
    bio: i.bio,
    clinicAddress: i.clinicAddress,
    clinicPhone: i.clinicPhone,
    isActive: String(i.isActive),
    availableDays: i.availableDays.join(", "),
    availableTimes: i.availableTimes.join(", "),
    languages: i.languages.join(", "),
  };

  TEXT_FIELDS.forEach((key) => { $(key).value = values[key] ?? ""; });

  els.id.value = u.id;
  els.formTitle.textContent = "Edit Doctor";
  els.password.placeholder = "Leave empty to keep current password";
  clearErrors();
  els.formSection.classList.remove("hidden");
  els.formSection.scrollIntoView({ behavior: "smooth" });
}

function closeForm() {
  els.formSection.classList.add("hidden");
  els.form.reset();
  clearErrors();
}

function readForm() {
  const v = (id) => $(id).value.trim();
  return {
    name: v("name"),
    email: v("email").toLowerCase(),
    phone: v("phone"),
    password: els.password.value,
    gender: v("gender"),
    birthDate: v("birthDate"),
    address: v("address"),
    specialtyId: Number(v("specialtyId")),
    experienceYears: v("experienceYears"),
    consultationFee: v("consultationFee"),
    bio: v("bio"),
    clinicAddress: v("clinicAddress"),
    clinicPhone: v("clinicPhone"),
    isActive: v("isActive") === "true",
    availableDays: splitList(v("availableDays")),
    availableTimes: splitList(v("availableTimes")),
    languages: splitList(v("languages")),
  };
}

/* ---------- Validation ---------- */

function validate(d, editingId) {
  const errors = {};

  if (d.name.length < 3) errors.name = "Name must be at least 3 characters.";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) {
    errors.email = "Enter a valid email.";
  } else if (db.users.some((u) => u.email === d.email && u.id !== editingId)) {
    errors.email = "This email is already used.";
  }

  if (!/^01[0125]\d{8}$/.test(d.phone)) {
    errors.phone = "Enter a valid Egyptian phone number (11 digits).";
  }

  if ((!editingId || d.password) && d.password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  if (!d.gender) errors.gender = "Select a gender.";
  if (!d.birthDate) errors.birthDate = "Birth date is required.";
  if (!d.address) errors.address = "Address is required.";
  if (!d.specialtyId) errors.specialtyId = "Select a specialty.";

  const exp = Number(d.experienceYears);
  if (d.experienceYears === "" || exp < 0 || exp > 60) {
    errors.experienceYears = "Enter a value between 0 and 60.";
  }

  const fee = Number(d.consultationFee);
  if (d.consultationFee === "" || fee < 0) {
    errors.consultationFee = "Fee must be 0 or more.";
  }

  if (!d.clinicAddress) errors.clinicAddress = "Clinic address is required.";

  if (!/^0\d{8,10}$/.test(d.clinicPhone)) {
    errors.clinicPhone = "Enter a valid clinic phone number.";
  }

  if (d.availableDays.length === 0 || d.availableDays.some((day) => !VALID_DAYS.includes(day))) {
    errors.availableDays = "Use valid day names separated by commas.";
  }

  if (d.availableTimes.length === 0 || d.availableTimes.some((t) => !/^([01]\d|2[0-3]):[0-5]\d$/.test(t))) {
    errors.availableTimes = "Use times like 10:00, 14:30 separated by commas.";
  }

  if (d.languages.length === 0) errors.languages = "Add at least one language.";

  if (d.bio.length < 10) errors.bio = "Bio must be at least 10 characters.";

  return errors;
}

function showErrors(errors) {
  clearErrors();
  Object.entries(errors).forEach(([key, msg]) => {
    const span = els.form.querySelector(`[data-error="${key}"]`);
    if (span) span.textContent = msg;
    const input = $(key);
    if (input) input.classList.add("invalid");
  });
}

function clearErrors() {
  els.form.querySelectorAll(".error").forEach((s) => (s.textContent = ""));
  els.form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
}

/* ---------- CRUD ---------- */

function buildDoctorInfo(d, prev = {}) {
  const spec = db.specialties.find((s) => s.id === d.specialtyId);
  return {
    ...prev,
    specialtyId: d.specialtyId,
    specialtyName: spec ? spec.name : "",
    bio: d.bio,
    qualifications: prev.qualifications ?? [],
    experienceYears: Number(d.experienceYears),
    consultationFee: Number(d.consultationFee),
    rating: prev.rating ?? 0,
    reviewsCount: prev.reviewsCount ?? 0,
    availableDays: d.availableDays,
    availableTimes: d.availableTimes,
    clinicAddress: d.clinicAddress,
    clinicPhone: d.clinicPhone,
    languages: d.languages,
    isActive: d.isActive,
  };
}

function createDoctor(d) {
  db.meta.lastUserId += 1;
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
    createdAt: today(),
    doctorInfo: buildDoctorInfo(d),
  });
  showToast("Doctor added successfully.");
}

function updateDoctor(id, d) {
  const u = db.users.find((x) => x.id === id);
  if (!u) return;

  Object.assign(u, {
    name: d.name,
    email: d.email,
    phone: d.phone,
    gender: d.gender,
    birthDate: d.birthDate,
    address: d.address,
  });

  if (d.password) u.password = d.password;
  u.doctorInfo = buildDoctorInfo(d, u.doctorInfo);
  showToast("Doctor updated successfully.");
}

function deleteDoctor(id) {
  const hasActive = db.appointments.some(
    (a) => a.doctorId === id && ["pending", "confirmed"].includes(a.status)
  );

  if (hasActive) {
    showToast("Can't delete: this doctor has pending or confirmed appointments.", "error");
    return;
  }

  if (!confirm("Are you sure you want to delete this doctor?")) return;

  db.users = db.users.filter((u) => u.id !== id);
  save();
  render();
  showToast("Doctor deleted.");
}

/* ---------- Events ---------- */

els.newBtn.addEventListener("click", openAddForm);
els.cancelBtn.addEventListener("click", closeForm);
els.search.addEventListener("input", render);

els.body.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  if (btn.dataset.action === "edit") openEditForm(id);
  if (btn.dataset.action === "delete") deleteDoctor(id);
});

els.form.addEventListener("submit", (e) => {
  e.preventDefault();

  const editingId = els.id.value ? Number(els.id.value) : null;
  const d = readForm();
  const errors = validate(d, editingId);

  showErrors(errors);
  if (Object.keys(errors).length > 0) return;

  if (editingId) {
    updateDoctor(editingId, d);
  } else {
    createDoctor(d);
  }

  save();
  closeForm();
  render();
});

/* ---------- Init ---------- */

populateSpecialties();
render();