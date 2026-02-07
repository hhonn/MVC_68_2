// Model: Shelter - จัดการข้อมูลศูนย์พักพิง
const { getDb } = require('../database/init');

class Shelter {
    // ดึงศูนย์พักพิงทั้งหมด พร้อมนับจำนวนคนปัจจุบัน
    static getAll() {
        const db = getDb();
        return db.prepare(`
            SELECT s.*, COALESCE(a.cnt, 0) as current_count
            FROM shelters s
            LEFT JOIN (
                SELECT shelter_id, COUNT(*) as cnt FROM assignments GROUP BY shelter_id
            ) a ON s.id = a.shelter_id
            ORDER BY s.id
        `).all();
    }

    // ดึงศูนย์พักพิงตาม id
    static getById(id) {
        const db = getDb();
        return db.prepare(`
            SELECT s.*, COALESCE(a.cnt, 0) as current_count
            FROM shelters s
            LEFT JOIN (
                SELECT shelter_id, COUNT(*) as cnt FROM assignments GROUP BY shelter_id
            ) a ON s.id = a.shelter_id
            WHERE s.id = ?
        `).get(id);
    }

    // ดึงศูนย์ที่ยังว่าง โดยกรองตาม risk level
    static getAvailable(riskLevels) {
        const db = getDb();
        const ph = riskLevels.map(() => '?').join(',');
        return db.prepare(`
            SELECT s.*, COALESCE(a.cnt, 0) as current_count,
                   (s.max_capacity - COALESCE(a.cnt, 0)) as available
            FROM shelters s
            LEFT JOIN (
                SELECT shelter_id, COUNT(*) as cnt FROM assignments GROUP BY shelter_id
            ) a ON s.id = a.shelter_id
            WHERE (s.max_capacity - COALESCE(a.cnt, 0)) > 0
              AND s.risk_level IN (${ph})
            ORDER BY CASE s.risk_level WHEN 'low' THEN 1 WHEN 'medium' THEN 2 WHEN 'high' THEN 3 END
        `).all(...riskLevels);
    }

    // ดึงรายชื่อคนที่พักในศูนย์นั้น
    static getAssignedCitizens(shelterId) {
        const db = getDb();
        return db.prepare(`
            SELECT c.*, a.assignment_date
            FROM citizens c
            JOIN assignments a ON c.id = a.citizen_id
            WHERE a.shelter_id = ?
            ORDER BY a.assignment_date
        `).all(shelterId);
    }
}

module.exports = Shelter;
