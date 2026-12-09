
var isPublic = document.currentScript.hasAttribute('data-public');
// var loggedIn = localStorage.getItem('isLoggedIn') === 'true';

// // not logged in? go to the login page
// if (!isPublic && !loggedIn) {
//   location.replace('login.html');
// }

var doctors = [
  { id: 'ahmed', name: 'Dr. Ahmed', specialty: 'cardiology', title: 'Cardiologist', days: [0, 2, 4] },
  { id: 'mohamed', name: 'Dr. Mohamed', specialty: 'nephrology', title: 'Nephrologist', days: [0, 1, 2, 4] },
  { id: 'eman', name: 'Dr. Eman', specialty: 'ophthalmology', title: 'Ophthalmologist', days: [0, 1, 2, 3, 4] }
];
var times = ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00'];
var dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDoctor(id) {
  return doctors.find(function (d) { return d.id === id; });
}

function getAppointments() {
  var list = JSON.parse(localStorage.getItem('clinicAppointments'));
  if (!list) {
    // first time: start with these appointments
    list = [
      { id: 'seed-1', doctorId: 'ahmed', date: '2026-12-29', time: '14:30', status: 'confirmed' },
      { id: 'seed-2', doctorId: 'eman', date: '2026-12-30', time: '13:30', status: 'pending' },
      { id: 'seed-3', doctorId: 'ahmed', date: '2026-12-01', time: '15:00', status: 'completed' }
    ];
    saveAppointments(list);
  }
  return list;
}

function saveAppointments(list) {
  localStorage.setItem('clinicAppointments', JSON.stringify(list));
}

function sortByDate(a, b) {
  return (a.date + a.time) > (b.date + b.time) ? 1 : -1;
}

function today() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function formatDate(str, short) {
  var p = str.split('-');
  var d = new Date(p[0], p[1] - 1, p[2]);
  var options = { month: 'short', day: 'numeric', year: 'numeric' };
  if (short) options = { month: 'short', day: 'numeric' };
  return d.toLocaleDateString('en-US', options);
}

// "14:30" -> "2:30 PM"
function formatTime(t) {
  var p = t.split(':');
  var hour = Number(p[0]);
  var ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return hour + ':' + p[1] + ' ' + ampm;
}

// ---------- toast ----------

function showToast(message, type) {
  var box = document.getElementById('toastContainer');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toastContainer';
    box.className = 'toast-container';
    document.body.appendChild(box);
  }
  var toast = document.createElement('div');
  toast.className = 'toast toast-' + (type || 'success');
  var icon = type === 'error' ? 'fa-circle-xmark' : 'fa-circle-check';
  toast.innerHTML = '<i class="fa-solid ' + icon + '"></i><span></span>';
  toast.querySelector('span').textContent = message;
  box.appendChild(toast);

  setTimeout(function () { toast.classList.add('show'); }, 20);
  setTimeout(function () { toast.classList.remove('show'); }, 3200);
  setTimeout(function () { toast.remove(); }, 3600);
}

// ---------- confirmation popup ----------

function askConfirm(title, message, onYes) {
  var overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML =
    '<div class="modal">' +
    '<div class="modal-icon"><i class="fa-solid fa-triangle-exclamation"></i></div>' +
    '<h3></h3><p></p>' +
    '<div class="modal-actions">' +
    '<button type="button" class="modal-btn modal-btn-secondary" data-action="no">Keep it</button>' +
    '<button type="button" class="modal-btn modal-btn-danger" data-action="yes">Yes, cancel it</button>' +
    '</div></div>';
  overlay.querySelector('h3').textContent = title;
  overlay.querySelector('p').textContent = message;

  function closeModal() {
    overlay.classList.remove('show');
    document.body.classList.remove('modal-open');
    document.removeEventListener('keydown', onKey);
    setTimeout(function () { overlay.remove(); }, 250);
  }
  function onKey(e) {
    if (e.key === 'Escape') closeModal();
  }

  overlay.onclick = function (e) { if (e.target === overlay) closeModal(); };
  overlay.querySelector('[data-action="no"]').onclick = closeModal;
  overlay.querySelector('[data-action="yes"]').onclick = function () {
    closeModal();
    onYes();
  };
  document.addEventListener('keydown', onKey);

  document.body.appendChild(overlay);
  document.body.classList.add('modal-open');
  setTimeout(function () { overlay.classList.add('show'); }, 10);
}

// ---------- appointment lists (used by dashboard + my appointments) ----------

function makeItem(a, canCancel) {
  var d = getDoctor(a.doctorId);
  var statusText = a.status.charAt(0).toUpperCase() + a.status.slice(1);
  var html =
    '<li><div class="appointment-details-container">' +
    '<div class="appointment-icon"><i class="fa-solid fa-user-doctor"></i></div>' +
    '<div class="appointment-info">' +
    '<div class="appointment-drname"><h4>' + d.name + '</h4><p class="' + a.status + '">' + statusText + '</p></div>' +
    '<div class="doctor-speciality"><p title="Doctor Speciality">' + d.title + '</p></div>' +
    '<div class="appointment-date-status"><p>' + formatDate(a.date) + ' at ' + formatTime(a.time) + '</p></div>' +
    '</div></div>';
  if (canCancel) {
    html += '<div class="appointment-cancel-button-container"><button type="button" data-cancel="' + a.id + '">Cancel</button></div>';
  }
  return html + '</li>';
}

function fillList(list, items, canCancel, refresh, emptyText) {
  var html = '';
  items.forEach(function (a) { html += makeItem(a, canCancel); });
  if (items.length === 0) html = '<li class="empty-state">' + emptyText + '</li>';
  list.innerHTML = html;

  // give every cancel button its click
  list.querySelectorAll('[data-cancel]').forEach(function (btn) {
    btn.onclick = function () { cancelAppointment(btn.dataset.cancel, refresh); };
  });
}

function cancelAppointment(id, refresh) {
  var a = getAppointments().find(function (x) { return x.id === id; });
  var d = getDoctor(a.doctorId);
  askConfirm(
    'Cancel this appointment?',
    'Your appointment with ' + d.name + ' on ' + formatDate(a.date) + ' at ' + formatTime(a.time) + ' will be cancelled and that time will be available to book again.',
    function () {
      // the book page works out the free times from the saved list,
      // so removing it here makes the time free again
      saveAppointments(getAppointments().filter(function (x) { return x.id !== id; }));
      refresh();
      showToast('Appointment cancelled successfully');
    }
  );
}

// ---------- pages ----------

function loginPage() {
  if (loggedIn) {
    location.replace('patient_dashboard.html');
    return;
  }
  var email = document.getElementById('email');
  var password = document.getElementById('password');

  document.getElementById('loginForm').onsubmit = function (e) {
    e.preventDefault();
    if (email.value.trim().toLowerCase() === 'patient' && password.value === 'patient') {
      localStorage.setItem('isLoggedIn', 'true');
      location.href = 'patient_dashboard.html';
    } else {
      showToast('Wrong email or password', 'error');
      password.value = '';
    }
  };
}

function dashboardPage() {
  function show() {
    var all = getAppointments();
    var upcoming = all.filter(function (a) { return a.status !== 'completed'; }).sort(sortByDate);
    fillList(document.getElementById('upcomingAppointments'), upcoming, true, show, 'No upcoming appointments. Book one to get started.');

    var next = upcoming[0];
    document.getElementById('nextDate').textContent = next ? formatDate(next.date, true) : '—';
    document.getElementById('nextInfo').textContent = next ? getDoctor(next.doctorId).name + ' - ' + formatTime(next.time) : 'No upcoming appointments';
    document.getElementById('completedCount').textContent = all.filter(function (a) { return a.status === 'completed'; }).length;
    document.getElementById('pendingCount').textContent = all.filter(function (a) { return a.status === 'pending'; }).length;
  }
  show();
}

function myAppointmentsPage() {
  function show() {
    var all = getAppointments();
    var upcoming = all.filter(function (a) { return a.status !== 'completed'; }).sort(sortByDate);
    var past = all.filter(function (a) { return a.status === 'completed'; }).sort(sortByDate).reverse();
    fillList(document.getElementById('upcomingAppointments'), upcoming, true, show, 'No upcoming appointments.');
    fillList(document.getElementById('pastAppointments'), past, false, show, 'No past appointments yet.');
  }
  show();
}

function bookPage() {
  var form = document.getElementById('bookingForm');
  var specialty = document.getElementById('doctorSpecialties');
  var doctorSel = document.getElementById('doctorNames');
  var dateInput = document.getElementById('doctorDate');
  var timeSel = document.getElementById('doctorTimes');
  var hint = document.getElementById('dateHint');

  dateInput.min = today();

  function placeholder(text) {
    return '<option value="" disabled selected>' + text + '</option>';
  }

  function currentDoctor() {
    return getDoctor(doctorSel.value);
  }

  // only show the doctors of the chosen specialty
  function fillDoctors() {
    var html = placeholder('Select Doctor Name...');
    doctors.forEach(function (d) {
      if (d.specialty === specialty.value) html += '<option value="' + d.id + '">' + d.name + '</option>';
    });
    doctorSel.innerHTML = html;
    doctorSel.disabled = !specialty.value;
  }

  // clears the date and shows an error if it is in the past or the doctor doesn't work that day
  function checkDate() {
    var d = currentDoctor();
    if (!d || !dateInput.value) return;

    var message = '';
    var p = dateInput.value.split('-');
    var day = new Date(p[0], p[1] - 1, p[2]).getDay();

    if (dateInput.value < today()) {
      message = "You can't book an appointment in the past.";
    } else if (!d.days.includes(day)) {
      var workDays = d.days.map(function (n) { return dayNames[n].slice(0, 3); }).join(', ');
      message = d.name + ' is not available on ' + dayNames[day] + 's. Available days: ' + workDays + '.';
    }

    if (message) {
      showToast(message, 'error');
      dateInput.value = '';
    }
  }

  // only list the times that are still free
  function fillTimes() {
    var d = currentDoctor();
    var html = placeholder('Select Appointment Time...');
    timeSel.disabled = true;

    if (d && dateInput.value) {
      var taken = getAppointments()
        .filter(function (a) { return a.doctorId === d.id && a.date === dateInput.value; })
        .map(function (a) { return a.time; });
      var now = new Date();
      var nowMinutes = now.getHours() * 60 + now.getMinutes();
      var freeCount = 0;

      times.forEach(function (t) {
        var minutes = Number(t.split(':')[0]) * 60 + Number(t.split(':')[1]);
        var alreadyPassed = dateInput.value === today() && minutes <= nowMinutes;
        if (!taken.includes(t) && !alreadyPassed) {
          html += '<option value="' + t + '">' + formatTime(t) + '</option>';
          freeCount++;
        }
      });

      if (freeCount === 0) {
        html = placeholder('No times available on this day');
      } else {
        timeSel.disabled = false;
      }
    }
    timeSel.innerHTML = html;
  }

  function doctorChanged() {
    var d = currentDoctor();
    dateInput.disabled = !d;
    if (!d) {
      dateInput.value = '';
      hint.textContent = 'Choose a doctor first to see their available days.';
    } else {
      hint.textContent = d.name + ' works on: ' + d.days.map(function (n) { return dayNames[n].slice(0, 3); }).join(', ') + '.';
      checkDate();
    }
    fillTimes();
  }

  specialty.onchange = function () {
    fillDoctors();
    doctorChanged();
  };
  doctorSel.onchange = doctorChanged;
  dateInput.onchange = function () {
    checkDate();
    fillTimes();
  };

  form.onsubmit = function (e) {
    e.preventDefault();
    var d = currentDoctor();

    if (!d || !dateInput.value || !timeSel.value) {
      showToast('Please fill in all the appointment details.', 'error');
      return;
    }
    checkDate();
    if (!dateInput.value) return;

    var list = getAppointments();
    list.push({ id: 'a' + Date.now(), doctorId: d.id, date: dateInput.value, time: timeSel.value, status: 'pending' });
    saveAppointments(list);

    showToast('Appointment booked successfully');
    form.reset();
    fillDoctors();
    doctorChanged();
  };

  // start state
  fillDoctors();
  doctorChanged();

  // coming from the doctors page
  var wanted = getDoctor(new URLSearchParams(location.search).get('doctor'));
  if (wanted) {
    specialty.value = wanted.specialty;
    fillDoctors();
    doctorSel.value = wanted.id;
    doctorChanged();
    dateInput.focus();
  }
}

function doctorsPage() {
  document.querySelectorAll('[data-doctor]').forEach(function (btn) {
    btn.onclick = function () {
      location.href = 'bookappointment.html?doctor=' + btn.dataset.doctor;
    };
  });
}

function profilePage() {
  var fname = document.getElementById('fname');
  var lname = document.getElementById('lname');
  var phone = document.getElementById('phoneNumber');
  var saveBtn = document.getElementById('saveBtn');
  var inputs = [fname, lname, phone];

  // load the saved values if there are any
  var saved = JSON.parse(localStorage.getItem('clinicProfile'));
  if (saved) {
    fname.value = saved.fname;
    lname.value = saved.lname;
    phone.value = saved.phone;
  }

  // defaultValue is the value="" in the html, so I use it as the "last saved" value
  function checkChanges() {
    var changed = inputs.some(function (input) { return input.value.trim() !== input.defaultValue; });
    saveBtn.disabled = !changed;
    saveBtn.classList.toggle('active-button', changed);
  }

  inputs.forEach(function (input) {
    input.defaultValue = input.value;
    input.oninput = checkChanges;
  });

  saveBtn.onclick = function () {
    if (fname.value.trim() === '' || lname.value.trim() === '') {
      showToast('First name and last name cannot be empty.', 'error');
      return;
    }
    if (!/^\+?[\d\s-]{7,15}$/.test(phone.value.trim())) {
      showToast('Please enter a valid phone number.', 'error');
      return;
    }

    localStorage.setItem('clinicProfile', JSON.stringify({
      fname: fname.value.trim(),
      lname: lname.value.trim(),
      phone: phone.value.trim()
    }));
    inputs.forEach(function (input) {
      input.value = input.value.trim();
      input.defaultValue = input.value; // updates the value="" in the html
    });
    checkChanges();
    showToast('Changes saved successfully');
  };

  checkChanges();
}

// ---------- logout ----------

function logout() {
  localStorage.removeItem('isLoggedIn');
  // save the message so the login page can show it after the redirect
  sessionStorage.setItem('clinicFlashToast', 'Logged out successfully');
  location.replace('login.html');
}

// ---------- start ----------

document.addEventListener('DOMContentLoaded', function () {
  if (!isPublic && !loggedIn) return; // already redirecting to login

  var message = sessionStorage.getItem('clinicFlashToast');
  if (message) {
    showToast(message);
    sessionStorage.removeItem('clinicFlashToast');
  }

  var logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.onclick = logout;

  var page = document.body.dataset.page;
  if (page === 'login') loginPage();
  if (page === 'dashboard') dashboardPage();
  if (page === 'appointments') myAppointmentsPage();
  if (page === 'book') bookPage();
  if (page === 'doctors') doctorsPage();
  if (page === 'profile') profilePage();
});
