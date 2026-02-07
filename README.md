# ระบบจัดสรรที่หลบภัยในสถานการณ์ฉุกเฉิน

ระบบ MVC สำหรับจัดสรรที่พักพิงฉุกเฉิน ใช้ Node.js + Express + EJS + SQLite

## วิธีรัน

```bash
npm install
npm start
# เปิด http://localhost:3000
```

ระบบจะสร้าง DB และใส่ข้อมูลตัวอย่างให้อัตโนมัติ

## โครงสร้าง MVC

```
├── models/          <- Model: จัดการข้อมูล DB
│   ├── Shelter.js
│   ├── Citizen.js
│   └── Assignment.js
├── views/           <- View: แสดงผลหน้าเว็บ (แยก 3 หน้า)
│   ├── citizens.ejs     หน้าลงทะเบียน
│   ├── shelters.ejs     หน้าจัดสรรที่พัก
│   └── reports.ejs      หน้ารายงานผล
├── controllers/     <- Controller: business logic
│   ├── citizenController.js
│   ├── shelterController.js
│   └── reportController.js
├── routes/          <- กำหนดเส้นทาง URL
├── database/        <- สร้างตาราง + seed ข้อมูล
└── public/css/      <- stylesheet
```

## Routes หลัก

| Method | URL | ทำอะไร |
|--------|-----|--------|
| GET | /citizens | แสดงรายชื่อ + ฟอร์มลงทะเบียน |
| POST | /citizens | ลงทะเบียนคนใหม่ |
| GET | /shelters | แสดงศูนย์พักพิง + จัดสรร |
| POST | /shelters/assign | จัดสรรแบบเลือกเอง |
| POST | /shelters/auto-assign | จัดสรรอัตโนมัติ |
| POST | /shelters/reset | รีเซ็ตทั้งหมด |
| GET | /reports | รายงานผล |

## Business Rules
- ศูนย์เต็มไม่รับเพิ่ม
- เด็ก/ผู้สูงอายุจัดสรรก่อน
- ผู้ป่วยไปศูนย์เสี่ยงต่ำเท่านั้น
- ลงทะเบียนซ้ำไม่ได้

## ข้อมูลตัวอย่าง
- ศูนย์พักพิง 6 แห่ง (จุ 29 คน)
- ประชาชน 35 คน (เกินความจุ มีคนตกค้าง)
