# Healthier Clinics 🏥

نظام بسيط لحجز المواعيد في العيادات، مبني بـ HTML و CSS و JavaScript بس، والبيانات بتتخزن في `localStorage` (من غير باك إند).

## الأدوار

| الدور | بيعمل ايه |
|-------|-----------|
| **المريض** | يسجل حساب، يتصفح الدكاترة، يحجز ويلغي مواعيده |
| **الدكتور** | يشوف حجوزاته، يأكدها أو يلغيها، ويظبط مواعيده *(planned)* |
| **الأدمن** | يدير الدكاترة والتخصصات والحجوزات والمرضى |

## هيكل المشروع

```text
clinic-booking-frontend/
│
├── index.html                      # الصفحة الرئيسية + كروت الدكاترة
│
├── pages/
│   ├── login.html                  # تسجيل الدخول (الكل)
│   ├── sign-up.html                # إنشاء حساب مريض
│   ├── doctor-details.html         # تفاصيل دكتور
│   │
│   ├── patient/
│   │   ├── patient_dashboard.html  # ملخص حجوزات المريض
│   │   ├── profile.html            # بيانات المريض
│   │   ├── myappointments.html     # حجوزاتي (القادمة والسابقة)
│   │   ├── bookappointment.html    # حجز ميعاد جديد
│   │   └── doctors.html            # قائمة الدكاترة
│   │
│   ├── doctor/
│   │   ├── profile.html            # بيانات الدكتور (planned)
│   │   ├── appointments.html       # حجوزات الدكتور - تأكيد / إلغاء (planned)
│   │   └── availability.html       # إدارة أيام وأوقات الشغل (planned)
│   │
│   └── admin/
│       ├── profile.html            # بيانات الأدمن + تغيير الباسورد
│       ├── doctors.html            # إدارة الدكاترة
│       ├── specialties.html        # إدارة التخصصات
│       ├── appointments.html       # إدارة كل الحجوزات
│       └── patients.html           # إدارة المرضى
│
├── css/
│   ├── shared.css                  # ألوان + navbar + footer
│   ├── index.css
│   ├── log-in.css
│   ├── sign-up.css
│   ├── doctor-details.css
│   ├── patient.css                 # كل صفحات المريض
│   ├── doctor.css                  # (planned)
│   └── admin.css                   # كل صفحات الأدمن
│
├── js/
│   ├── data.js                     # البيانات الأولية (بتتحط في localStorage)
│   ├── shared.js                   # navbar + حماية الصفحات + logout
│   ├── index.js
│   ├── log-in.js
│   ├── sign-up.js
│   ├── doctor-details.js
│   │
│   ├── patient-dashboard.js
│   ├── patient-profile.js
│   ├── patient-appointments.js
│   ├── patient-booking.js
│   ├── patient-doctors.js
│   │
│   ├── doctor-profile.js           # (planned)
│   ├── doctor-appointments.js      # (planned)
│   ├── doctor-availability.js      # (planned)
│   │
│   ├── admin-utils.js
│   ├── admin-profile.js
│   ├── admin-doctors.js
│   ├── admin-specialties.js
│   ├── admin-appointments.js
│   └── admin-patients.js
│
├── icons/                          # أيقونات SVG لكروت الدكاترة
└── images/
```

## ازاي تشغله

افتح `index.html` في المتصفح.

حسابات تجريبية:

| الدور | الإيميل | الباسورد |
|-------|---------|----------|
| أدمن | admin@clinic.com | admin123 |
| مريض | mohamed@example.com | patient123 |
| دكتور | mona.hassan@clinic.com | doctor123 |

## التقنيات

HTML5 · CSS3 · Vanilla JavaScript · LocalStorage
