const db = JSON.parse(localStorage.getItem("data"));
const container = document.getElementById("doctor-details");

// stops names from breaking the page when they are put inside HTML
function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function listToText(list) {
  let text = "";
  list.forEach(function (item, i) {
    if (i > 0) text += ", ";
    text += item;
  });
  return text;
}

function initials(name) {
  const words = name.replace("Dr. ", "").split(" ");
  let result = words[0].charAt(0);
  if (words.length > 1) result += words[1].charAt(0);
  return result;
}

// the page url looks like: doctor-details.html?id=5
function getDoctorId() {
  const query = window.location.search;
  if (query.indexOf("?id=") !== 0) return 0;
  return Number(query.slice(4));
}

function findDoctor(id) {
  const found = db.users.filter(function (u) {
    return u.role === "doctor" && u.id === id && u.doctorInfo.isActive;
  });
  if (found.length === 0) return null;
  return found[0];
}

function listItems(list) {
  let html = "";
  list.forEach(function (item) {
    html += "<li>" + esc(item) + "</li>";
  });
  return html;
}

// guest -> login, patient -> booking page, admin/doctor -> no button
function bookingButton(doctor) {
  const current = getCurrentUser();

  if (current === null) {
    return '<a href="login.html" class="btn-book">Login to book</a>';
  }
  if (current.role === "patient") {
    return '<a href="patient/bookappointment.html?doctor=' + doctor.id + '" class="btn-book">Book appointment</a>';
  }
  return "";
}

function showDoctor(doctor) {
  const info = doctor.doctorInfo;

  container.innerHTML =
    '<article class="details-card">' +
      '<div class="details-top">' +
        '<div class="details-avatar">' + esc(initials(doctor.name)) + '</div>' +
        '<div>' +
          '<h1>' + esc(doctor.name) + '</h1>' +
          '<p class="details-specialty">' + esc(info.specialtyName) + '</p>' +
          '<p class="details-rating">Rating ' + info.rating + ' (' + info.reviewsCount + ' reviews)</p>' +
        '</div>' +
      '</div>' +

      '<p class="details-bio">' + esc(info.bio) + '</p>' +

      '<div class="info-grid">' +
        '<div class="info-box"><span>Experience</span><strong>' + info.experienceYears + ' years</strong></div>' +
        '<div class="info-box"><span>Consultation fee</span><strong>' + info.consultationFee + ' EGP</strong></div>' +
        '<div class="info-box"><span>Languages</span><strong>' + esc(listToText(info.languages)) + '</strong></div>' +
        '<div class="info-box"><span>Clinic phone</span><strong>' + esc(info.clinicPhone) + '</strong></div>' +
        '<div class="info-box"><span>Clinic address</span><strong>' + esc(info.clinicAddress) + '</strong></div>' +
      '</div>' +

      '<h2>Qualifications</h2>' +
      '<ul>' + listItems(info.qualifications) + '</ul>' +

      '<h2>Working days</h2>' +
      '<ul><li>' + esc(listToText(info.availableDays)) + '</li></ul>' +

      '<h2>Available times</h2>' +
      '<ul><li>' + esc(listToText(info.availableTimes)) + '</li></ul>' +

      bookingButton(doctor) +
    '</article>';
}

function showNotFound() {
  container.innerHTML =
    '<div class="details-card not-found">' +
      '<p>This doctor was not found or is not available right now.</p>' +
    '</div>';
}

const doctor = findDoctor(getDoctorId());
if (doctor !== null) {
  document.title = doctor.name + " - Healthier Clinics";
  showDoctor(doctor);
} else {
  showNotFound();
}