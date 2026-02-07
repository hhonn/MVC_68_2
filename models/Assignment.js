// Model: Assignment - จัดการการจัดสรรที่พัก
const { getDb } = require('../database/init');

class Assignment {
    static create(citizenId, shelterId) {
        const db = getDb();
        return db.prepare('INSERT INTO assignments (citizen_id, shelter_id, assignment_date) VALUES (?, ?, ?)')
            .run(citizenId, shelterId, new Date().toISOString().split('T')[0]);
    }

    static getByCitizenId(citizenId) {
        return getDb().prepare('SELECT * FROM assignments WHERE citizen_id = ?').get(citizenId);
    }

    static delete(citizenId) {
        return getDb().prepare('DELETE FROM assignments WHERE citizen_id = ?').run(citizenId);
    }

    static deleteAll() {
        return getDb().prepare('DELETE FROM assignments').run();
    }

    // สรุปจำนวน
    static getSummary() {
        const db = getDb();
        const total = db.prepare('SELECT COUNT(*) as c FROM citizens').get().c;
        const assigned = db.prepare('SELECT COUNT(*) as c FROM assignments').get().c;
        return { total, assigned, unassigned: total - assigned };
    }
}

module.exports = Assignment;
