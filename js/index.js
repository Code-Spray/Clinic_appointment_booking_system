const db = JSON.parse(localStorage.getItem("data"));

const doctors = db.users.filter(user => user.role === "doctor" && user.doctorInfo.isActive);

const doctorsList = document.getElementById("doctors-list");

function createDoctorCard(doctor) {
  const info = doctor.doctorInfo;

  return `
    <article class="doctor-card">
      <h3>${doctor.name}</h3>
      <p class="doctor-specialty">${info.specialtyName}</p>
      <ul class="doctor-meta">
        <li><img class="icon" src="icons/star.svg" alt=""> ${info.rating} (${info.reviewsCount} reviews)</li>
        <li><img class="icon" src="icons/briefcase.svg" alt=""> ${info.experienceYears} years of experience</li>
        <li><img class="icon" src="icons/banknote.svg" alt=""> ${info.consultationFee} EGP consultation</li>
        <li><img class="icon" src="icons/map-pin.svg" alt=""> ${info.clinicAddress}</li>
      </ul>
      <a href="pages/doctor-details.html?id=${doctor.id}" class="btn-primary">View details</a>
    </article>
  `;
}

doctorsList.innerHTML = doctors.map(createDoctorCard).join("");