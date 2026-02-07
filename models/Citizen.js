// Model: Citizen - จัดการข้อมูลประชาชน
const { getDb } = require('../database/init');

class Citizen {
    // ดึงประชาชนทั้งหมด หรือกรองตาม type
    static getAll(type) {
        const db = getDb();
        if (type && type !== 'all') {
            return db.prepare('SELECT * FROM citizens WHERE citizen_type = ? ORDER BY registration_date DESC, id DESC').all(type);
        }
        return db.prepare('SELECT * FROM citizens ORDER BY registration_date DESC, id DESC').all();
    }

    static getById(id) {
        return getDb().prepare('SELECT * FROM citizens WHERE id = ?').get(id);
    }

    static getByNationalId(nid) {
        return getDb().prepare('SELECT * FROM citizens WHERE national_id = ?').get(nid);
    }

    // ลงทะเบียนประชาชนใหม่
    static create(data) {
        const db = getDb();
        return db.prepare(`
            INSERT INTO citizens (national_id, first_name, last_name, age, health_condition, registration_date, citizen_type)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(data.national_id, data.first_name, data.last_name, data.age,
               data.health_condition, data.registration_date || new Date().toISOString().split('T')[0],
               data.citizen_type);
    }

    // คนที่ยังไม่ได้รับที่พัก
    static getUnassigned() {
        const db = getDb();
        return db.prepare(`
            SELECT c.* FROM citizens c
            LEFT JOIN assignments a ON c.id = a.citizen_id
            WHERE a.id IS NULL
            ORDER BY c.registration_date, c.id
        `).all();
    }

    // คนที่ได้รับที่พักแล้ว (พร้อมชื่อศูนย์)
    static getAssigned() {
        const db = getDb();
        return db.prepare(`
            SELECT c.*, s.name as shelter_name, s.risk_level, a.assignment_date
            FROM citizens c
            JOIN assignments a ON c.id = a.citizen_id
            JOIN shelters s ON a.shelter_id = s.id
            ORDER BY a.assignment_date DESC
        `).all();
    }

    // นับจำนวนแต่ละประเภท
    static getCountByType() {
        return getDb().prepare('SELECT citizen_type, COUNT(*) as count FROM citizens GROUP BY citizen_type').all();
    }
}

module.exports = Citizen;
