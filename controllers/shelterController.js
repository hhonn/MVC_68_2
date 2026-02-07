// Controller: Shelter - หน้าจัดสรรที่พัก + Business Rules
const Shelter = require('../models/Shelter');
const Citizen = require('../models/Citizen');
const Assignment = require('../models/Assignment');

const shelterController = {
    // แสดงศูนย์พักพิงทั้งหมด
    index(req, res) {
        const shelters = Shelter.getAll();
        const unassignedCitizens = Citizen.getUnassigned();

        // แนบรายชื่อคนในแต่ละศูนย์
        const shelterDetails = shelters.map(s => ({
            ...s,
            assigned_citizens: Shelter.getAssignedCitizens(s.id)
        }));

        res.render('shelters', {
            currentPage: 'shelters',
            shelters: shelterDetails,
            unassignedCitizens,
            message: req.query.message || null,
            error: req.query.error || null
        });
    },

    // จัดสรรแบบเลือกเอง (manual)
    assign(req, res) {
        const { citizen_id, shelter_id } = req.body;
        if (!citizen_id || !shelter_id) {
            return res.redirect('/shelters?error=' + encodeURIComponent('กรุณาเลือกประชาชนและศูนย์'));
        }

        const citizen = Citizen.getById(parseInt(citizen_id));
        const shelter = Shelter.getById(parseInt(shelter_id));

        if (!citizen || !shelter) {
            return res.redirect('/shelters?error=' + encodeURIComponent('ไม่พบข้อมูล'));
        }

        // เช็คว่าจัดสรรแล้วหรือยัง
        if (Assignment.getByCitizenId(citizen.id)) {
            return res.redirect('/shelters?error=' + encodeURIComponent(citizen.first_name + ' ได้รับที่พักแล้ว'));
        }

        // ศูนย์เต็มไม่รับเพิ่ม
        if (shelter.current_count >= shelter.max_capacity) {
            return res.redirect('/shelters?error=' + encodeURIComponent(shelter.name + ' เต็มแล้ว'));
        }

        // ผู้มีปัญหาสุขภาพ ห้ามไปศูนย์เสี่ยงสูง
        if ((citizen.health_condition === 'critical' || citizen.health_condition === 'chronic') && shelter.risk_level === 'high') {
            return res.redirect('/shelters?error=' + encodeURIComponent('ผู้มีปัญหาสุขภาพไม่สามารถไปศูนย์เสี่ยงสูงได้'));
        }

        try {
            Assignment.create(citizen.id, shelter.id);
            res.redirect('/shelters?message=' + encodeURIComponent('จัดสรร ' + citizen.first_name + ' ไปยัง ' + shelter.name + ' สำเร็จ'));
        } catch (err) {
            res.redirect('/shelters?error=' + encodeURIComponent('เกิดข้อผิดพลาด: ' + err.message));
        }
    },

    // จัดสรรอัตโนมัติ ตาม business rules
    autoAssign(req, res) {
        const unassigned = Citizen.getUnassigned();

        // เรียงตามลำดับความสำคัญ: เด็ก/ผู้สูงอายุก่อน, ป่วยหนักก่อน
        unassigned.sort((a, b) => getPriority(b) - getPriority(a));

        let count = 0;
        for (const citizen of unassigned) {
            // ผู้ป่วย -> ไปศูนย์เสี่ยงต่ำ/ปานกลางเท่านั้น
            let shelters;
            if (citizen.health_condition === 'critical' || citizen.health_condition === 'chronic') {
                shelters = Shelter.getAvailable(['low', 'medium']);
            } else {
                shelters = Shelter.getAvailable(['low', 'medium', 'high']);
            }

            if (shelters.length > 0) {
                try {
                    Assignment.create(citizen.id, shelters[0].id);
                    count++;
                } catch (err) { /* ข้ามถ้าเกิดปัญหา */ }
            }
        }

        const remaining = Citizen.getUnassigned().length;
        res.redirect('/shelters?message=' + encodeURIComponent('จัดสรรได้ ' + count + ' คน, ตกค้าง ' + remaining + ' คน'));
    },

    // รีเซ็ตการจัดสรรทั้งหมด
    reset(req, res) {
        Assignment.deleteAll();
        res.redirect('/shelters?message=' + encodeURIComponent('รีเซ็ตทั้งหมดเรียบร้อย'));
    },

    // ยกเลิกการจัดสรรรายคน
    unassign(req, res) {
        Assignment.delete(parseInt(req.params.citizenId));
        res.redirect('/shelters?message=' + encodeURIComponent('ยกเลิกเรียบร้อย'));
    }
};

// คำนวณลำดับความสำคัญ
function getPriority(citizen) {
    let p = 0;
    if (citizen.age < 15 || citizen.age >= 60) p += 100;  // เด็ก/ผู้สูงอายุ ก่อน
    if (citizen.health_condition === 'critical') p += 50;
    else if (citizen.health_condition === 'chronic') p += 30;
    if (citizen.citizen_type === 'at_risk') p += 20;
    else if (citizen.citizen_type === 'vip') p += 10;
    return p;
}

module.exports = shelterController;
