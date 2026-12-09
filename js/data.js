const data = {

  // users: admin, patients, doctors
  users: [
    // admin object

    {
      id: 1,
      name: "Ahmed Mahmoud",
      email: "admin@clinic.com",
      password: "admin123",
      phone: "01000000001",
      role: "admin",
      gender: "male",
      birthDate: "1985-01-15",
      avatar: "images/avatars/admin.png",
      address: "Cairo, Egypt",
      createdAt: "2024-01-01"
    },

    // patient object
    {
      id: 2,
      name: "Mohamed Ali",
      email: "mohamed@example.com",
      password: "patient123",
      phone: "01000000002",
      role: "patient",
      gender: "male",
      birthDate: "1995-06-20",
      avatar: "images/avatars/patient1.png",
      address: "Giza, Egypt",
      createdAt: "2024-02-10",
      patientInfo: {
        bloodType: "O+",
        medicalHistory: ["Penicillin allergy"],
        allergies: ["Penicillin"]
      }
    },
    {
      id: 3,
      name: "Sara Ibrahim",
      email: "sara@example.com",
      password: "patient123",
      phone: "01000000003",
      role: "patient",
      gender: "female",
      birthDate: "1998-09-12",
      avatar: "images/avatars/patient2.png",
      address: "Alexandria, Egypt",
      createdAt: "2024-03-05",
      patientInfo: {
        bloodType: "A+",
        medicalHistory: [],
        allergies: []
      }
    },
    {
      id: 4,
      name: "Youssef Khaled",
      email: "youssef@example.com",
      password: "patient123",
      phone: "01000000004",
      role: "patient",
      gender: "male",
      birthDate: "2000-04-30",
      avatar: "images/avatars/patient3.png",
      address: "Mansoura, Egypt",
      createdAt: "2024-04-18",
      patientInfo: {
        bloodType: "B+",
        medicalHistory: ["Asthma"],
        allergies: []
      }
    },

    // doctor object
    {
      id: 5,
      name: "Dr. Mona Hassan",
      email: "mona.hassan@clinic.com",
      password: "doctor123",
      phone: "01000000005",
      role: "doctor",
      gender: "female",
      birthDate: "1980-07-08",
      avatar: "images/avatars/doctor1.png",
      address: "Giza, Egypt",
      createdAt: "2024-01-15",
      doctorInfo: {
        specialtyId: 1,
        specialtyName: "Cardiology",
        bio: "Consultant of Cardiology with over 12 years of experience.",
        qualifications: [
          "Bachelor of Medicine and Surgery - Cairo University",
          "Master of Cardiology - Ain Shams University"
        ],
        experienceYears: 12,
        consultationFee: 300,
        rating: 4.8,
        reviewsCount: 124,
        availableDays: ["Sunday", "Monday", "Wednesday"],
        availableTimes: ["10:00", "11:00", "12:00", "14:00", "15:00"],
        clinicAddress: "El Tahrir St, Dokki, Giza",
        clinicPhone: "0223456789",
        languages: ["Arabic", "English"],
        isActive: true
      }
    },
    {
      id: 6,
      name: "Dr. Karim Abdullah",
      email: "karim.abdullah@clinic.com",
      password: "doctor123",
      phone: "01000000006",
      role: "doctor",
      gender: "male",
      birthDate: "1983-11-22",
      avatar: "images/avatars/doctor2.png",
      address: "Cairo, Egypt",
      createdAt: "2024-01-20",
      doctorInfo: {
        specialtyId: 2,
        specialtyName: "Pediatrics",
        bio: "Specialist in Pediatrics and Neonatology.",
        qualifications: [
          "Bachelor of Medicine and Surgery - Ain Shams University",
          "Diploma of Pediatrics - Cairo University"
        ],
        experienceYears: 9,
        consultationFee: 250,
        rating: 4.6,
        reviewsCount: 98,
        availableDays: ["Saturday", "Monday", "Tuesday"],
        availableTimes: ["09:00", "10:00", "11:00", "16:00", "17:00"],
        clinicAddress: "Street 9, Maadi, Cairo",
        clinicPhone: "0223456790",
        languages: ["Arabic"],
        isActive: true
      }
    },
    {
      id: 7,
      name: "Dr. Hala Saeed",
      email: "hala.saeed@clinic.com",
      password: "doctor123",
      phone: "01000000007",
      role: "doctor",
      gender: "female",
      birthDate: "1987-02-14",
      avatar: "images/avatars/doctor3.png",
      address: "Alexandria, Egypt",
      createdAt: "2024-02-01",
      doctorInfo: {
        specialtyId: 3,
        specialtyName: "Dermatology",
        bio: "Consultant of Dermatology and Cosmetology.",
        qualifications: [
          "Bachelor of Medicine and Surgery - Alexandria University",
          "Master of Dermatology - Alexandria University"
        ],
        experienceYears: 15,
        consultationFee: 350,
        rating: 4.9,
        reviewsCount: 210,
        availableDays: ["Sunday", "Tuesday", "Thursday"],
        availableTimes: ["11:00", "12:00", "13:00", "18:00", "19:00"],
        clinicAddress: "Smouha St, Alexandria",
        clinicPhone: "0345678901",
        languages: ["Arabic", "English", "French"],
        isActive: true
      }
    },
    {
      id: 8,
      name: "Dr. Omar Farouk",
      email: "omar.farouk@clinic.com",
      password: "doctor123",
      phone: "01000000008",
      role: "doctor",
      gender: "male",
      birthDate: "1979-05-03",
      avatar: "images/avatars/doctor4.png",
      address: "Cairo, Egypt",
      createdAt: "2024-02-12",
      doctorInfo: {
        specialtyId: 4,
        specialtyName: "Orthopedics",
        bio: "Consultant of Orthopedic Surgery and Joints.",
        qualifications: [
          "Bachelor of Medicine and Surgery - Ain Shams University",
          "PhD in Orthopedic Surgery - Cairo University"
        ],
        experienceYears: 18,
        consultationFee: 400,
        rating: 4.7,
        reviewsCount: 156,
        availableDays: ["Saturday", "Sunday", "Wednesday"],
        availableTimes: ["10:00", "12:00", "14:00", "16:00"],
        clinicAddress: "Nasr City, Cairo",
        clinicPhone: "0223456791",
        languages: ["Arabic", "English"],
        isActive: true
      }
    }
  ],

  // currently logged-in user (null = not logged in)
  currentUser: null,

  // appointment object
  appointments: [
    {
      id: 1,
      patientId: 2,
      patientName: "Mohamed Ali",
      doctorId: 5,
      doctorName: "Dr. Mona Hassan",
      specialtyName: "Cardiology",
      date: "2024-12-20",
      time: "11:00",
      status: "confirmed",
      fee: 300,
      paymentMethod: "cash",
      notes: "Chest pain and shortness of breath",
      createdAt: "2024-12-15"
    },
    {
      id: 2,
      patientId: 3,
      patientName: "Sara Ibrahim",
      doctorId: 6,
      doctorName: "Dr. Karim Abdullah",
      specialtyName: "Pediatrics",
      date: "2024-12-22",
      time: "10:00",
      status: "pending",
      fee: 250,
      paymentMethod: "cash",
      notes: "Routine checkup for a 2-year-old child",
      createdAt: "2024-12-16"
    },
    {
      id: 3,
      patientId: 4,
      patientName: "Youssef Khaled",
      doctorId: 8,
      doctorName: "Dr. Omar Farouk",
      specialtyName: "Orthopedics",
      date: "2024-12-10",
      time: "14:00",
      status: "completed",
      fee: 400,
      paymentMethod: "card",
      notes: "Right knee pain",
      createdAt: "2024-12-05"
    },
    {
      id: 4,
      patientId: 2,
      patientName: "Mohamed Ali",
      doctorId: 7,
      doctorName: "Dr. Hala Saeed",
      specialtyName: "Dermatology",
      date: "2024-12-18",
      time: "12:00",
      status: "cancelled",
      fee: 350,
      paymentMethod: "cash",
      notes: "Skin allergy",
      createdAt: "2024-12-14"
    }
  ],

  // specialty object
  specialties: [
    { id: 1, name: "Cardiology", nameAr: "قلب وأوعية دموية", icon: "❤️", description: "Diagnosis and treatment of heart and blood vessel diseases" },
    { id: 2, name: "Pediatrics", nameAr: "طب الأطفال", icon: "🧒", description: "Healthcare for children and newborns" },
    { id: 3, name: "Dermatology", nameAr: "الأمراض الجلدية", icon: "🧴", description: "Diagnosis and treatment of skin and hair diseases" },
    { id: 4, name: "Orthopedics", nameAr: "العظام والمفاصل", icon: "🦴", description: "Treatment of bones, joints, and injuries" },
    { id: 5, name: "Dentistry", nameAr: "طب الأسنان", icon: "🦷", description: "Oral and dental health" },
    { id: 6, name: "Ophthalmology", nameAr: "طب العيون", icon: "👁️", description: "Diagnosis and treatment of eye diseases" },
    { id: 7, name: "Internal Medicine", nameAr: "الأمراض الباطنية", icon: "🩺", description: "Diagnosis and treatment of internal diseases" },
    { id: 8, name: "Obstetrics & Gynecology", nameAr: "النساء والتوليد", icon: "🤰", description: "Women's health, pregnancy, and childbirth care" }
  ],

  // doctor time slots: { id, doctorId, date, start, end, isAvailable }
  timeSlots: [],

  // last used ids (for generating new ones)
  meta: {
    lastUserId: 8,
    lastAppointmentId: 4,
    lastSpecialtyId: 8
  }
};

if (localStorage.getItem("data") === null) {
  localStorage.setItem("data", JSON.stringify(data))
}