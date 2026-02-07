// Controller: Citizen - หน้าลงทะเบียนประชาชน
const Citizen = require('../models/Citizen');

const citizenController = {
    // แสดงรายชื่อประชาชน (กรองด้วย ?type=)
    index(req, res) {
        const type = req.query.type || 'all';
        const citizens = Citizen.getAll(type);
        const counts = Citizen.getCountByType();

        res.render('citizens', {
            currentPage: 'citizens',
            citizens,
            counts,
            total: citizens.length,
            currentType: type,
            message: req.query.message || null,
            error: req.query.error || null
        });
    },

    // ลงทะเบียนประชาชนใหม่
    create(req, res) {
        const { national_id, first_name, last_name, age, health_condition, citizen_type } = req.body;

        // ตรวจสอบข้อมูลครบ
        if (!national_id || !first_name || !last_name || !age || !health_condition || !citizen_type) {
            return res.redirect('/citizens?error=' + encodeURIComponent('กรุณากรอกข้อมูลให้ครบ'));
        }

        const ageNum = parseInt(age);
        if (isNaN(ageNum) || ageNum < 0 || ageNum > 150) {
            return res.redirect('/citizens?error=' + encodeURIComponent('อายุไม่ถูกต้อง'));
        }

        // ตรวจสอบลงทะเบียนซ้ำ
        if (Citizen.getByNationalId(national_id)) {
            return res.redirect('/citizens?error=' + encodeURIComponent('เลขบัตร ' + national_id + ' ลงทะเบียนแล้ว'));
        }

        try {
            Citizen.create({ national_id, first_name, last_name, age: ageNum, health_condition, citizen_type });
            res.redirect('/citizens?message=' + encodeURIComponent('ลงทะเบียน ' + first_name + ' สำเร็จ'));
        } catch (err) {
            res.redirect('/citizens?error=' + encodeURIComponent('เกิดข้อผิดพลาด: ' + err.message));
        }
    }
};

module.exports = citizenController;
