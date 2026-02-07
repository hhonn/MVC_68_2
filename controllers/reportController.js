// Controller: Report - หน้ารายงานผล
const Citizen = require('../models/Citizen');
const Assignment = require('../models/Assignment');
const Shelter = require('../models/Shelter');

const reportController = {
    index(req, res) {
        res.render('reports', {
            currentPage: 'reports',
            assigned: Citizen.getAssigned(),
            unassigned: Citizen.getUnassigned(),
            summary: Assignment.getSummary(),
            shelters: Shelter.getAll()
        });
    }
};

module.exports = reportController;
