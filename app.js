const express = require('express');
const path = require('path');
const { initDatabase } = require('./database/init');

const app = express();
const PORT = 3000;

// สร้างฐานข้อมูลและ seed ข้อมูลตัวอย่าง
initDatabase();

// ตั้งค่า view engine เป็น ejs
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// routes
app.use('/citizens', require('./routes/citizenRoutes'));
app.use('/shelters', require('./routes/shelterRoutes'));
app.use('/reports', require('./routes/reportRoutes'));

// หน้าแรก redirect ไปหน้าลงทะเบียน
app.get('/', (req, res) => {
    res.redirect('/citizens');
});

app.listen(PORT, () => {
    console.log('Server running at http://localhost:' + PORT);
});
