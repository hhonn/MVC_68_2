const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'shelter.db');
let db;

// ดึง connection ฐานข้อมูล (ใช้ตัวเดียวตลอด)
function getDb() {
    if (!db) {
        db = new Database(DB_PATH);
        db.pragma('journal_mode = WAL');
        db.pragma('foreign_keys = ON');
    }
    return db;
}

// สร้างตารางและใส่ข้อมูลตัวอย่าง
function initDatabase() {
    const database = getDb();

    database.exec(`
        CREATE TABLE IF NOT EXISTS shelters (
            id              INTEGER PRIMARY KEY AUTOINCREMENT,
            name            TEXT    NOT NULL,
            max_capacity    INTEGER NOT NULL,
            risk_level      TEXT    NOT NULL CHECK(risk_level IN ('low', 'medium', 'high')),
            location        TEXT,
            description     TEXT
        );

        CREATE TABLE IF NOT EXISTS citizens (
            id                  INTEGER PRIMARY KEY AUTOINCREMENT,
            national_id         TEXT    NOT NULL UNIQUE,
            first_name          TEXT    NOT NULL,
            last_name           TEXT    NOT NULL,
            age                 INTEGER NOT NULL,
            health_condition    TEXT    NOT NULL DEFAULT 'normal'
                                CHECK(health_condition IN ('normal', 'chronic', 'critical')),
            registration_date   TEXT    NOT NULL,
            citizen_type        TEXT    NOT NULL
                                CHECK(citizen_type IN ('general', 'at_risk', 'vip'))
        );

        CREATE TABLE IF NOT EXISTS assignments (
            id              INTEGER PRIMARY KEY AUTOINCREMENT,
            citizen_id      INTEGER NOT NULL UNIQUE,
            shelter_id      INTEGER NOT NULL,
            assignment_date TEXT    NOT NULL,
            FOREIGN KEY (citizen_id) REFERENCES citizens(id),
            FOREIGN KEY (shelter_id) REFERENCES shelters(id)
        );
    `);

    // ใส่ข้อมูลตัวอย่างถ้ายังไม่มี
    const count = database.prepare('SELECT COUNT(*) as c FROM shelters').get();
    if (count.c === 0) {
        seedData(database);
    }
}

function seedData(database) {
    // ศูนย์พักพิง 6 แห่ง (ความจุรวม 29)
    const insertShelter = database.prepare(
        'INSERT INTO shelters (name, max_capacity, risk_level, location, description) VALUES (?, ?, ?, ?, ?)'
    );

    const shelters = [
        ['ศูนย์พักพิงวัดสวนแก้ว',      5,  'low',    'เขตบางกะปิ กรุงเทพฯ',    'วัดสวนแก้ว พื้นที่ปลอดภัย'],
        ['ศูนย์พักพิงโรงเรียนบ้านดอน',  4,  'medium', 'เขตพระโขนง กรุงเทพฯ',   'อาคารเรียน 3 ชั้น'],
        ['ศูนย์พักพิงศาลาประชาคม',      6,  'low',    'เขตบางนา กรุงเทพฯ',      'ศาลาประชาคมขนาดใหญ่'],
        ['ศูนย์พักพิงวัดท่าน้ำ',         3,  'high',   'เขตยานนาวา กรุงเทพฯ',    'ใกล้แม่น้ำ เสี่ยงน้ำท่วมซ้ำ'],
        ['ศูนย์พักพิงโรงยิมเทศบาล',     7,  'low',    'เขตลาดกระบัง กรุงเทพฯ',  'โรงยิมขนาดใหญ่'],
        ['ศูนย์พักพิงศูนย์ราชการ',       4,  'medium', 'เขตจตุจักร กรุงเทพฯ',     'อาคารศูนย์ราชการ'],
    ];

    const seedShelters = database.transaction(() => {
        for (const s of shelters) insertShelter.run(...s);
    });
    seedShelters();

    // ประชาชน 35 คน (มากกว่าความจุ จะมีคนตกค้าง)
    const insertCitizen = database.prepare(
        'INSERT INTO citizens (national_id, first_name, last_name, age, health_condition, registration_date, citizen_type) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    const citizens = [
        ['1100100001', 'ภูมิ',        'มีสุข',       8,  'normal',   '2026-02-01', 'general'],
        ['1100100002', 'แก้ว',        'สว่างใจ',     5,  'chronic',  '2026-02-01', 'at_risk'],
        ['1100100003', 'กิตติ',       'สุขใจดี',     12, 'normal',   '2026-02-01', 'general'],
        ['1100100004', 'น้ำหวาน',     'ใจดี',        3,  'critical', '2026-02-01', 'at_risk'],
        ['1100100005', 'ต้น',         'รักเรียน',    10, 'normal',   '2026-02-02', 'general'],
        ['1100100006', 'สมชาย',       'แก้วมณี',     72, 'chronic',  '2026-02-01', 'at_risk'],
        ['1100100007', 'สมหญิง',      'ทองดี',       68, 'critical', '2026-02-01', 'at_risk'],
        ['1100100008', 'บุญมา',       'สุขสมบูรณ์',   80, 'chronic',  '2026-02-02', 'at_risk'],
        ['1100100009', 'ทองสุข',      'เจริญพร',     65, 'normal',   '2026-02-02', 'general'],
        ['1100100010', 'ประสิทธิ์',    'ศรีสุข',      75, 'chronic',  '2026-02-01', 'at_risk'],
        ['1100100011', 'วิชัย',       'พลายงาม',     45, 'critical', '2026-02-01', 'at_risk'],
        ['1100100012', 'สุนีย์',      'เพชรดี',      38, 'chronic',  '2026-02-02', 'general'],
        ['1100100013', 'มานะ',        'รุ่งเรือง',    50, 'critical', '2026-02-01', 'at_risk'],
        ['1100100014', 'วรรณา',       'ดีใจ',        42, 'chronic',  '2026-02-02', 'general'],
        ['1100100015', 'สุรชัย',      'บุญมาก',      55, 'chronic',  '2026-02-03', 'at_risk'],
        ['1100100016', 'เกียรติศักดิ์', 'วงศ์เจริญ',  52, 'normal',   '2026-02-01', 'vip'],
        ['1100100017', 'พรทิพย์',      'สุขสันต์',    48, 'normal',   '2026-02-02', 'vip'],
        ['1100100018', 'ธนกฤต',       'เลิศมงคล',    60, 'chronic',  '2026-02-01', 'vip'],
        ['1100100019', 'สมศักดิ์',     'แจ่มใส',     30, 'normal',   '2026-02-03', 'general'],
        ['1100100020', 'มาลี',        'ดอกไม้',      28, 'normal',   '2026-02-03', 'general'],
        ['1100100021', 'อนุชา',       'สมใจ',        35, 'normal',   '2026-02-03', 'general'],
        ['1100100022', 'จันทร์',      'เกตุแก้ว',    40, 'normal',   '2026-02-02', 'general'],
        ['1100100023', 'วัฒนา',       'ก้าวหน้า',    25, 'normal',   '2026-02-03', 'general'],
        ['1100100024', 'สุภาพร',      'น้อยใจ',      33, 'normal',   '2026-02-04', 'general'],
        ['1100100025', 'พีระ',        'ชัยชนะ',      29, 'normal',   '2026-02-04', 'general'],
        ['1100100026', 'อรุณ',        'แสงทอง',      31, 'normal',   '2026-02-04', 'general'],
        ['1100100027', 'ธวัช',        'ศรีวิชัย',    22, 'normal',   '2026-02-04', 'general'],
        ['1100100028', 'กมลา',        'ใจเย็น',      27, 'normal',   '2026-02-04', 'general'],
        ['1100100029', 'ปรีชา',       'สุดเจริญ',    44, 'normal',   '2026-02-05', 'general'],
        ['1100100030', 'ลัดดา',       'วงแหวน',      36, 'normal',   '2026-02-05', 'general'],
        ['1100100031', 'อำนาจ',       'เข้มแข็ง',    41, 'normal',   '2026-02-05', 'general'],
        ['1100100032', 'นภา',         'ท้องฟ้า',     24, 'normal',   '2026-02-05', 'general'],
        ['1100100033', 'จักรกฤษ',     'ดาวเรือง',    20, 'normal',   '2026-02-05', 'general'],
        ['1100100034', 'พิมพ์',       'ลายทอง',      26, 'normal',   '2026-02-06', 'at_risk'],
        ['1100100035', 'เสกสรร',      'ปัญญาดี',     39, 'normal',   '2026-02-06', 'general'],
    ];

    const seedCitizens = database.transaction(() => {
        for (const c of citizens) insertCitizen.run(...c);
    });
    seedCitizens();

    console.log('Seeded 6 shelters, 35 citizens');
}

module.exports = { getDb, initDatabase };
