(function () {
  const db = JSON.parse(localStorage.getItem("data"));
  const me = db.users.find(function (u) { return u.id === db.currentUser; });
  if (!me || me.role !== "patient") return; // shared.js بيعمل redirect في الحالة دي

  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ACTIVE = ["pending", "confirmed"];

  /* ---------- helpers ---------- */

  function $(id) {
    return document.getElementById(id);
  }

  function save() {
    localStorage.setItem("data", JSON.stringify(db));
  }

  function esc(text) {
    const d = document.createElement("div");
    d.textContent = text;
    return d.innerHTML;
  }

  function today() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function dayName(dateStr) {
    return DAYS[new Date(dateStr + "T00:00:00").getDay()];
  }

  function formatDate(dateStr) {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
      weekday: "short", month: "short", day: "numeric", year: "numeric"
    });
  }

  // "14:30" -> "2:30 PM"
  function formatTime(t) {
    const parts = t.split(":").map(Number);
    const ampm = parts[0] >= 12 ? "PM" : "AM";
    const hour = (parts[0] % 12) || 12;
    return hour + ":" + String(parts[1]).padStart(2, "0") + " " + ampm;
  }

  function showMsg(text, isError) {
    const m = $("message");
    if (!m) return;
    m.textContent = text;
    m.className = "message" + (isError ? " error" : "");
  }

  function myAppointments() {
    return db.appointments.filter(function (a) { return a.patientId === me.id; });
  }

  function isUpcoming(a) {
    return ACTIVE.indexOf(a.status) !== -1 && a.date >= today();
  }

  function byDateTime(a, b) {
    const ka = a.date + a.time;
    const kb = b.date + b.time;
    return ka < kb ? -1 : ka > kb ? 1 : 0;
  }

  function apptItem(a, canCancel) {
    const cancelBtn = canCancel
      ? '<button type="button" class="btn btn-outline" data-cancel="' + a.id + '">Cancel</button>'
      : "";
    return '<div class="appt-item">' +
      '<div>' +
        '<h3>' + esc(a.doctorName) + ' <span class="status status-' + a.status + '">' + a.status + '</span></h3>' +
        '<p class="muted">' + esc(a.specialtyName) + '</p>' +
        '<p class="muted">' + formatDate(a.date) + ' · ' + formatTime(a.time) + ' · ' + a.fee + ' EGP</p>' +
      '</div>' +
      cancelBtn +
    '</div>';
  }

  /* ---------- dashboard ---------- */

  function renderDashboard() {
    const all = myAppointments();
    const upcoming = all.filter(isUpcoming).sort(byDateTime);
    const next = upcoming[0];

    $("nextDate").textContent = next ? formatDate(next.date) : "—";
    $("nextInfo").textContent = next ? next.doctorName + " · " + formatTime(next.time) : "No upcoming appointments";
    $("completedCount").textContent = all.filter(function (a) { return a.status === "completed"; }).length;
    $("pendingCount").textContent = all.filter(function (a) { return a.status === "pending"; }).length;

    $("upcomingList").innerHTML = upcoming.length
      ? upcoming.map(function (a) { return apptItem(a, false); }).join("")
      : '<p class="empty">No upcoming appointments. <a href="bookappointment.html">Book one</a></p>';
  }

  /* ---------- my appointments ---------- */

  function renderMyAppointments() {
    const all = myAppointments();
    const upcoming = all.filter(isUpcoming).sort(byDateTime);
    const past = all.filter(function (a) { return !isUpcoming(a); }).sort(byDateTime).reverse();

    $("upcomingList").innerHTML = upcoming.length
      ? upcoming.map(function (a) { return apptItem(a, true); }).join("")
      : '<p class="empty">No upcoming appointments.</p>';

    $("pastList").innerHTML = past.length
      ? past.map(function (a) { return apptItem(a, false); }).join("")
      : '<p class="empty">No past appointments.</p>';
  }

  function setupCancel() {
    $("upcomingList").onclick = function (e) {
      const id = Number(e.target.dataset.cancel);
      if (!id) return;
      if (!confirm("Cancel this appointment?")) return;

      const a = db.appointments.find(function (x) { return x.id === id; });
      if (a) a.status = "cancelled";
      save();
      renderMyAppointments();
    };
  }

  /* ---------- doctors ---------- */

  function renderDoctors() {
    const list = db.users.filter(function (u) {
      return u.role === "doctor" && u.doctorInfo.isActive;
    });

    $("doctorsGrid").innerHTML = list.map(function (d) {
      const i = d.doctorInfo;
      const initials = d.name.split(" ").filter(function (w) { return w !== "Dr."; })
        .map(function (w) { return w.charAt(0); }).slice(0, 2).join("");

      return '<article class="card doctor-card">' +
        '<div class="avatar">' + esc(initials) + '</div>' +
        '<h3>' + esc(d.name) + '</h3>' +
        '<p class="specialty">' + esc(i.specialtyName) + '</p>' +
        '<p class="muted">Rating ' + i.rating + ' (' + i.reviewsCount + ' reviews) · ' + i.experienceYears + ' years</p>' +
        '<p class="muted">' + i.consultationFee + ' EGP · ' + esc(i.clinicAddress) + '</p>' +
        '<p class="muted">Works: ' + i.availableDays.map(function (x) { return x.slice(0, 3); }).join(", ") + '</p>' +
        '<a class="btn btn-primary" href="bookappointment.html?doctor=' + d.id + '">Book</a>' +
      '</article>';
    }).join("") || '<p class="empty">No doctors available.</p>';
  }

  /* ---------- book appointment ---------- */

  function setupBooking() {
    const specialtySel = $("specialty");
    const doctorSel = $("doctor");
    const dateIn = $("date");
    const timeSel = $("time");
    const hint = $("hint");
    const form = $("bookingForm");
    const notes = $("notes");

    const activeDoctors = db.users.filter(function (u) {
      return u.role === "doctor" && u.doctorInfo.isActive;
    });

    dateIn.min = today();

    // only specialties that have at least one active doctor
    specialtySel.innerHTML = '<option value="">Select specialty</option>' +
      db.specialties.filter(function (s) {
        return activeDoctors.some(function (d) { return d.doctorInfo.specialtyId === s.id; });
      }).map(function (s) {
        return '<option value="' + s.id + '">' + esc(s.name) + '</option>';
      }).join("");

    function selectedDoctor() {
      return activeDoctors.find(function (d) { return d.id === Number(doctorSel.value); }) || null;
    }

    function fillDoctors() {
      const specId = Number(specialtySel.value);
      const list = activeDoctors.filter(function (d) { return d.doctorInfo.specialtyId === specId; });

      doctorSel.innerHTML = '<option value="">Select doctor</option>' +
        list.map(function (d) { return '<option value="' + d.id + '">' + esc(d.name) + '</option>'; }).join("");
      doctorSel.disabled = !specId;
    }

    // only the times that are still free
    function fillTimes() {
      const doc = selectedDoctor();
      timeSel.innerHTML = '<option value="">Select time</option>';
      if (!doc || !dateIn.value) return;

      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const isToday = dateIn.value === today();

      const booked = db.appointments.filter(function (a) {
        return a.doctorId === doc.id && a.date === dateIn.value && a.status !== "cancelled";
      }).map(function (a) { return a.time; });

      const free = doc.doctorInfo.availableTimes.filter(function (t) {
        const parts = t.split(":").map(Number);
        const passed = isToday && parts[0] * 60 + parts[1] <= nowMinutes;
        return booked.indexOf(t) === -1 && !passed;
      });

      if (free.length === 0) {
        timeSel.innerHTML = '<option value="">No free times on this day</option>';
        return;
      }
      timeSel.innerHTML = '<option value="">Select time</option>' +
        free.map(function (t) { return '<option value="' + t + '">' + formatTime(t) + '</option>'; }).join("");
    }

    // clears the date if it's in the past or the doctor doesn't work that day
    function checkDate() {
      if (!dateIn.value) return true;

      if (dateIn.value < today()) {
        showMsg("You can't book a date in the past.", true);
        dateIn.value = "";
        return false;
      }

      const doc = selectedDoctor();
      if (doc && doc.doctorInfo.availableDays.indexOf(dayName(dateIn.value)) === -1) {
        showMsg(doc.name + " is not available on " + dayName(dateIn.value) + ".", true);
        dateIn.value = "";
        return false;
      }

      showMsg("", false);
      return true;
    }

    function doctorChanged() {
      const doc = selectedDoctor();
      hint.textContent = doc
        ? doc.name + " works on: " + doc.doctorInfo.availableDays.join(", ")
        : "Choose a doctor to see their working days.";
      checkDate();
      fillTimes();
    }

    specialtySel.onchange = function () {
      fillDoctors();
      doctorChanged();
    };
    doctorSel.onchange = doctorChanged;
    dateIn.onchange = function () {
      checkDate();
      fillTimes();
    };

    // coming from the doctors page: ?doctor=ID
    const wanted = Number(new URLSearchParams(location.search).get("doctor"));
    const preset = activeDoctors.find(function (d) { return d.id === wanted; });
    if (preset) {
      specialtySel.value = preset.doctorInfo.specialtyId;
      fillDoctors();
      doctorSel.value = preset.id;
    }
    doctorChanged();

    form.onsubmit = function (e) {
      e.preventDefault();
      const doc = selectedDoctor();
      const date = dateIn.value;
      const time = timeSel.value;

      if (!doc || !date || !time) {
        showMsg("Please choose a specialty, doctor, date and time.", true);
        return;
      }
      if (date < today()) {
        showMsg("You can't book a date in the past.", true);
        return;
      }
      if (doc.doctorInfo.availableDays.indexOf(dayName(date)) === -1) {
        showMsg(doc.name + " is not available on " + dayName(date) + ".", true);
        return;
      }

      const taken = db.appointments.some(function (a) {
        return a.doctorId === doc.id && a.date === date && a.time === time && a.status !== "cancelled";
      });
      if (taken) {
        showMsg("This time was just booked, please choose another one.", true);
        fillTimes();
        return;
      }

      db.meta.lastAppointmentId++;
      db.appointments.push({
        id: db.meta.lastAppointmentId,
        patientId: me.id,
        patientName: me.name,
        doctorId: doc.id,
        doctorName: doc.name,
        specialtyName: doc.doctorInfo.specialtyName,
        date: date,
        time: time,
        status: "pending",
        fee: doc.doctorInfo.consultationFee,
        paymentMethod: "cash",
        notes: notes.value.trim(),
        createdAt: today()
      });
      save();

      window.location.href = "myappointments.html";
    };
  }

  /* ---------- profile ---------- */

  function setupProfile() {
    const nameIn = $("name");
    const emailIn = $("email");
    const phoneIn = $("phone");

    nameIn.value = me.name;
    emailIn.value = me.email;
    phoneIn.value = me.phone;

    $("profileForm").onsubmit = function (e) {
      e.preventDefault();
      const name = nameIn.value.trim();
      const phone = phoneIn.value.trim();

      if (name.length < 3) {
        showMsg("Name must be at least 3 characters.", true);
        return;
      }
      if (phone.length !== 11 || isNaN(phone)) {
        showMsg("Phone must be 11 digits.", true);
        return;
      }

      me.name = name;
      me.phone = phone;

      // keep the copied name in this patient's appointments
      db.appointments.forEach(function (a) {
        if (a.patientId === me.id) a.patientName = name;
      });

      save();
      showMsg("Profile saved.", false);
    };
  }

  /* ---------- start ---------- */

  const handlers = {
    dashboard: renderDashboard,
    appointments: function () {
      renderMyAppointments();
      setupCancel();
    },
    book: setupBooking,
    doctors: renderDoctors,
    profile: setupProfile
  };

  const run = handlers[document.body.dataset.page];
  if (run) run();
})();