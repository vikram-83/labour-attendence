const express = require("express");

const router = express.Router();

const {
    getDashboard,
    checkIn,
    checkOut,
    sendSOS
} = require("../controllers/labourDashboardController");


// Dashboard
router.get(
    "/dashboard/:employeeId",
    getDashboard
);


// Check In
router.post(
    "/attendance/check-in",
    checkIn
);


// Check Out
router.post(
    "/attendance/check-out",
    checkOut
);


// SOS
router.post(
    "/sos",
    sendSOS
);


module.exports = router;