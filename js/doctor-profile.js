// Doctor dashboard: reads and writes the shared "data" object in localStorage (see data.js).
// Wrapped in a function so its names never clash with the globals of shared.js / data.js.
(function () {
  const me = getCurrentUser(); // from shared.js
  if (!me || me.role !== "doctor") return; // shared.js is already redirecting

  const DAY_NAMES = { Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday" };
  const DEFAULT_AVATAR = "../../images/default.jpg";

  const $ = id => document.getElementById(id);
  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
  const capitalize = text => text ? text.charAt(0).toUpperCase() + text.slice(1) : "";

  /* ---------- Data access (always read fresh, so other pages' changes are seen) ---------- */

  function loadDB() {
    const db = JSON.parse(localStorage.getItem("data"));
    if (!db.timeSlots) db.timeSlots = [];
    return db;
  }
  function saveDB(db) { localStorage.setItem("data", JSON.stringify(db)); }

  function currentDoctor(db) { return db.users.find(u => u.id === me.id); }
  function myAppointments(db) { return db.appointments.filter(a => a.doctorId === me.id); }
  function mySlots(db) { return db.timeSlots.filter(s => s.doctorId === me.id); }
  function findPatient(db, id) { return db.users.find(u => u.id === id && u.role === "patient"); }

  /* ---------- Helpers ---------- */

  function todayString() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }
  function formatDate(dateValue) {
    if (!dateValue) return "";
    return new Date(`${dateValue}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  function formatTime(timeValue) {
    if (!timeValue) return "";
    const [hour, minute] = timeValue.split(":").map(Number);
    return new Date(2000, 0, 1, hour, minute).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  function toMinutes(timeValue) {
    const [h, m] = timeValue.split(":").map(Number);
    return h * 60 + m;
  }
  function toTimeString(minutes) {
    return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  }
  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2400);
  }
  function avatarSrc(u) { return u.avatar ? "../../" + u.avatar : DEFAULT_AVATAR; }

  /* ---------- Appointments ---------- */

  function renderAppointments() {
    const db = loadDB();
    const all = myAppointments(db).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
    const searchText = $("appointmentSearch").value.trim().toLowerCase();
    const selectedStatus = $("statusFilter").value;
    const filtered = all.filter(item =>
      item.patientName.toLowerCase().includes(searchText) &&
      (selectedStatus === "all" || item.status === selectedStatus)
    );

    $("appointmentsBody").innerHTML = "";
    $("emptyState").hidden = filtered.length !== 0;

    filtered.forEach(item => {
      const patient = findPatient(db, item.patientId);
      const initials = item.patientName.split(" ").map(word => word[0]).join("").slice(0, 2);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td><div class="patient-cell"><span class="patient-avatar">${escapeHTML(initials)}</span><div><strong>${escapeHTML(item.patientName)}</strong><small>${escapeHTML(patient ? patient.email : "")}</small></div></div></td>
        <td>${escapeHTML(formatDate(item.date))}<br><small>${escapeHTML(formatTime(item.time))}</small></td>
        <td>${escapeHTML(item.notes || "—")}</td>
        <td><span class="status ${escapeHTML(item.status)}">${escapeHTML(capitalize(item.status))}</span></td>
        <td><div class="action-group">
          <button class="action-btn view-patient" data-action="view" data-id="${item.id}" type="button">View patient</button>
          <button class="action-btn confirm" data-action="confirm" data-id="${item.id}" type="button" ${item.status !== "pending" ? "disabled" : ""}>Confirm</button>
        </div></td>`;
      $("appointmentsBody").appendChild(row);
    });

    const today = todayString();
    $("todayCount").textContent = all.filter(a => a.date === today && a.status !== "cancelled").length;
    $("pendingCount").textContent = all.filter(a => a.status === "pending").length;
    $("confirmedCount").textContent = all.filter(a => a.status === "confirmed").length;
    $("navAppointmentCount").textContent = all.filter(a => ["pending", "confirmed"].includes(a.status)).length;
    $("appointmentSummary").textContent = `Showing ${filtered.length} of ${all.length} appointments`;
    renderDailySchedule(all);
    renderOverviewSchedule(all);
  }

  function renderDailySchedule(all) {
    const date = $("scheduleDate").value;
    const daily = all.filter(a => a.date === date && a.status !== "cancelled").sort((a, b) => a.time.localeCompare(b.time));
    const list = $("dailyScheduleList");
    list.innerHTML = "";

    if (!daily.length) {
      list.innerHTML = '<p class="schedule-empty">No appointments scheduled for this date.</p>';
      return;
    }
    daily.forEach(item => {
      const entry = document.createElement("div");
      entry.className = "schedule-entry";
      entry.innerHTML = `<time>${escapeHTML(formatTime(item.time))}</time>
        <div class="schedule-entry-main"><strong>${escapeHTML(item.patientName)}</strong><small>${escapeHTML(item.notes || "—")}</small></div>
        <span class="status ${escapeHTML(item.status)}">${escapeHTML(capitalize(item.status))}</span>
        <button class="text-btn" type="button" data-action="view" data-id="${item.id}">Patient info</button>`;
      list.appendChild(entry);
    });
  }

  function renderOverviewSchedule(all) {
    const today = todayString();
    const todays = all.filter(a => a.date === today && a.status !== "cancelled").sort((a, b) => a.time.localeCompare(b.time)).slice(0, 4);
    $("overviewSchedule").innerHTML = todays.length
      ? todays.map(item => `<div class="overview-schedule-row"><time>${escapeHTML(formatTime(item.time))}</time><strong>${escapeHTML(item.patientName)}</strong><span>${escapeHTML(item.notes || "—")}</span><em>${escapeHTML(capitalize(item.status))}</em></div>`).join("")
      : '<p class="schedule-empty">You have no appointments scheduled for today.</p>';
  }

  function openPatientDetails(appointment) {
    const patient = findPatient(loadDB(), appointment.patientId);
    const info = (patient && patient.patientInfo) || {};
    $("detailName").textContent = appointment.patientName;
    $("detailId").textContent = `#${appointment.patientId}`;
    $("detailEmail").textContent = patient ? patient.email : "—";
    $("detailPhone").textContent = patient ? patient.phone : "—";
    $("detailDob").textContent = patient && patient.birthDate ? formatDate(patient.birthDate) : "—";
    $("detailGender").textContent = patient ? capitalize(patient.gender) || "—" : "—";
    $("detailBlood").textContent = info.bloodType || "—";
    $("detailAllergies").textContent = info.allergies && info.allergies.length ? info.allergies.join(", ") : "None";
    $("detailAddress").textContent = patient && patient.address ? patient.address : "—";
    $("detailReason").textContent = appointment.notes || "—";
    $("patientModal").hidden = false;
  }
  function closePatientDetails() { $("patientModal").hidden = true; }

  function onAppointmentClick(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const db = loadDB();
    const appointment = db.appointments.find(a => a.id === Number(button.dataset.id) && a.doctorId === me.id);
    if (!appointment) return;

    if (button.dataset.action === "view") openPatientDetails(appointment);
    if (button.dataset.action === "confirm" && appointment.status === "pending") {
      appointment.status = "confirmed";
      saveDB(db);
      renderAppointments();
      showToast("Appointment confirmed.");
    }
  }

  /* ---------- Availability ---------- */

  // Weekly hours <-> doctorInfo.availableDays / availableTimes (the lists patient booking uses)
  function loadAvailability() {
    const info = currentDoctor(loadDB()).doctorInfo;
    document.querySelectorAll('input[name="days"]').forEach(input => {
      input.checked = info.availableDays.includes(DAY_NAMES[input.value]);
    });
    if (info.availableTimes.length) {
      const sorted = [...info.availableTimes].sort();
      $("startTime").value = sorted[0];
      $("endTime").value = toTimeString(Math.min(toMinutes(sorted[sorted.length - 1]) + 60, 23 * 60 + 59));
    }
  }

  function saveAvailability(event) {
    event.preventDefault();
    const days = [...document.querySelectorAll('input[name="days"]:checked')].map(input => DAY_NAMES[input.value]);
    const start = $("startTime").value;
    const end = $("endTime").value;
    if (!days.length) { $("availabilityMessage").textContent = "Select at least one working day."; return; }
    if (start >= end) { $("availabilityMessage").textContent = "End time must be later than start time."; return; }

    // one bookable hour per slot: start, start+1h, ... as long as the hour ends by the end time
    const times = [];
    for (let m = toMinutes(start); m + 60 <= toMinutes(end); m += 60) times.push(toTimeString(m));
    if (!times.length) { $("availabilityMessage").textContent = "Working hours must cover at least one hour."; return; }

    const db = loadDB();
    const info = currentDoctor(db).doctorInfo;
    info.availableDays = days;
    info.availableTimes = times;
    saveDB(db);
    $("availabilityMessage").textContent = `Saved: ${times.length} bookable hour(s) on ${days.length} day(s).`;
    showToast("Availability updated.");
  }

  function renderSlots() {
    const slots = mySlots(loadDB()).sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
    const body = $("slotsBody");
    body.innerHTML = "";
    $("slotsEmpty").hidden = slots.length !== 0;

    slots.forEach(slot => {
      const row = document.createElement("tr");
      row.innerHTML = `<td>${escapeHTML(formatDate(slot.date))}</td><td>${escapeHTML(formatTime(slot.start))}</td><td>${escapeHTML(formatTime(slot.end))}</td>
        <td><span class="status ${slot.isAvailable ? "confirmed" : "cancelled"}">${slot.isAvailable ? "Available" : "Blocked"}</span></td>
        <td><div class="action-group"><button class="action-btn" type="button" data-slot-action="toggle" data-id="${slot.id}">${slot.isAvailable ? "Block this time" : "Make available"}</button>
        <button class="action-btn cancel" type="button" data-slot-action="delete" data-id="${slot.id}">Delete</button></div></td>`;
      body.appendChild(row);
    });
  }

  function addSlot(event) {
    event.preventDefault();
    const date = $("slotDate").value;
    const start = $("slotStart").value;
    const end = $("slotEnd").value;
    if (!date || start >= end) { showToast("Choose a date and a valid time range."); return; }

    const db = loadDB();
    const overlaps = mySlots(db).some(slot => slot.date === date && start < slot.end && end > slot.start);
    if (overlaps) { showToast("This time slot overlaps an existing slot."); return; }

    db.timeSlots.push({ id: Date.now(), doctorId: me.id, date, start, end, isAvailable: true });
    saveDB(db);
    renderSlots();
    $("slotForm").reset();
    $("slotDate").value = todayString();
    $("slotStart").value = "09:00";
    $("slotEnd").value = "09:30";
    showToast("Time slot added.");
  }

  function onSlotClick(event) {
    const button = event.target.closest("button[data-slot-action]");
    if (!button) return;
    const id = Number(button.dataset.id);
    const db = loadDB();
    const slot = db.timeSlots.find(s => s.id === id && s.doctorId === me.id);
    if (!slot) return;

    if (button.dataset.slotAction === "toggle") {
      slot.isAvailable = !slot.isAvailable;
      if (!slot.isAvailable) {
        const clashing = myAppointments(db).filter(a => a.date === slot.date && a.status !== "cancelled" && a.time >= slot.start && a.time < slot.end).length;
        if (clashing) showToast(`Blocked. ${clashing} existing appointment(s) fall in this time.`);
      }
    } else {
      db.timeSlots = db.timeSlots.filter(s => s.id !== id);
    }
    saveDB(db);
    renderSlots();
  }

  /* ---------- Profile ---------- */

  function fillSpecialtyOptions(db) {
    $("doctorSpecialty").innerHTML = db.specialties
      .map(s => `<option value="${s.id}">${escapeHTML(s.name)}</option>`).join("");
  }

  function loadProfile() {
    const db = loadDB();
    const doctor = currentDoctor(db);
    const info = doctor.doctorInfo;
    fillSpecialtyOptions(db);
    $("doctorName").value = doctor.name;
    $("doctorEmail").value = doctor.email;
    $("doctorPhone").value = doctor.phone || "";
    $("doctorSpecialty").value = info.specialtyId;
    $("doctorQualification").value = (info.qualifications || []).join("\n");
    $("doctorExperience").value = info.experienceYears ?? 0;
    $("doctorAddress").value = info.clinicAddress || "";
    $("doctorBio").value = info.bio || "";
    updateProfileHeader(doctor);
  }

  function updateProfileHeader(doctor) {
    const info = doctor.doctorInfo;
    $("topDoctorName").textContent = doctor.name;
    $("topDoctorSpecialty").textContent = info.specialtyName;
    $("profileDisplayName").textContent = doctor.name;
    $("profileDisplaySpecialty").textContent = `${info.specialtyName} · ${info.experienceYears} years of experience`;
    $("welcomeDoctorName").textContent = doctor.name;
    $("topAvatar").src = avatarSrc(doctor);
    $("profileAvatar").src = avatarSrc(doctor);
  }

  function saveProfile(event) {
    event.preventDefault();
    const msg = $("profileMessage");
    const db = loadDB();
    const doctor = currentDoctor(db);

    const name = $("doctorName").value.trim();
    const email = $("doctorEmail").value.trim().toLowerCase();
    const experience = Number($("doctorExperience").value);
    if (!name) { msg.textContent = "Name is required."; return; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { msg.textContent = "Enter a valid email address."; return; }
    if (db.users.some(u => u.id !== doctor.id && u.email.toLowerCase() === email)) { msg.textContent = "This email is already used by another account."; return; }
    if (!(experience >= 0)) { msg.textContent = "Years of experience must be 0 or more."; return; }

    const specialty = db.specialties.find(s => s.id === Number($("doctorSpecialty").value));
    doctor.name = name;
    doctor.email = email;
    doctor.phone = $("doctorPhone").value.trim();
    const info = doctor.doctorInfo;
    if (specialty) { info.specialtyId = specialty.id; info.specialtyName = specialty.name; }
    info.qualifications = $("doctorQualification").value.split("\n").map(q => q.trim()).filter(Boolean);
    info.experienceYears = experience;
    info.clinicAddress = $("doctorAddress").value.trim();
    info.bio = $("doctorBio").value.trim();

    // appointments keep a copy of the doctor's name and specialty, so keep them in sync
    myAppointments(db).forEach(a => { a.doctorName = doctor.name; a.specialtyName = info.specialtyName; });

    saveDB(db);
    updateProfileHeader(doctor);
    msg.textContent = "Your profile information has been updated.";
    showToast("Profile updated.");
  }

  /* ---------- Navigation between sections ---------- */

  const viewTitles = { overview: "Overview", appointments: "Appointments", availability: "Availability", profile: "My Profile" };

  function showView(viewName) {
    document.querySelectorAll(".view-section").forEach(section => {
      const active = section.dataset.view === viewName;
      section.hidden = !active;
      section.classList.toggle("active", active);
    });
    document.querySelectorAll(".nav-link[data-view-link]").forEach(link => {
      link.classList.toggle("active", link.dataset.viewLink === viewName);
    });
    $("breadcrumbPage").textContent = viewTitles[viewName] || "Overview";
    $("sidebar").classList.remove("open");
    if (window.location.hash !== `#${viewName}`) history.replaceState(null, "", `#${viewName}`);
  }

  /* ---------- Start ---------- */

  $("appointmentsBody").addEventListener("click", onAppointmentClick);
  $("dailyScheduleList").addEventListener("click", onAppointmentClick);
  $("appointmentSearch").addEventListener("input", renderAppointments);
  $("statusFilter").addEventListener("change", renderAppointments);
  $("scheduleDate").addEventListener("change", renderAppointments);
  $("availabilityForm").addEventListener("submit", saveAvailability);
  $("slotForm").addEventListener("submit", addSlot);
  $("slotsBody").addEventListener("click", onSlotClick);
  $("profileForm").addEventListener("submit", saveProfile);

  document.querySelectorAll(".nav-link[data-view-link], [data-go]").forEach(control => {
    control.addEventListener("click", event => {
      event.preventDefault();
      showView(control.dataset.viewLink || control.dataset.go);
    });
  });
  $("menuBtn").addEventListener("click", () => $("sidebar").classList.toggle("open"));
  $("closePatientModal").addEventListener("click", closePatientDetails);
  $("patientModal").addEventListener("click", event => { if (event.target === $("patientModal")) closePatientDetails(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closePatientDetails(); });
  $("logoutBtn").addEventListener("click", logout); // from shared.js

  $("scheduleDate").value = todayString();
  $("slotDate").value = todayString();
  $("slotDate").min = todayString();
  loadAvailability();
  loadProfile();
  renderSlots();
  renderAppointments();
  const firstView = window.location.hash.replace("#", "");
  showView(viewTitles[firstView] ? firstView : "overview");
})();
