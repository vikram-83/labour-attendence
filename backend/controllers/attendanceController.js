const Attendance = require("../models/Attendance");

/*
|--------------------------------------------------------------------------
| Helper: Get start and end of day
|--------------------------------------------------------------------------
*/

const getDayRange = (date = new Date()) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const end = new Date(date);
  end.setHours(23, 59, 59, 999);

  return { start, end };
};

/*
|--------------------------------------------------------------------------
| GET TODAY'S ATTENDANCE
|--------------------------------------------------------------------------
| GET /api/attendance/today/:labourId
*/

exports.getTodayAttendance = async (req, res, next) => {
  try {
    const { labourId } = req.params;

    const { start, end } = getDayRange();

    const attendance = await Attendance.findOne({
      labour: labourId,
      date: {
        $gte: start,
        $lte: end,
      },
    })
      .populate("labour", "name employeeId role")
      .populate("project", "projectName")
      .populate("contractor", "name");

    if (!attendance) {
      return res.status(200).json({
        success: true,
        message: "No attendance record for today",
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| CHECK IN
|--------------------------------------------------------------------------
| POST /api/attendance/check-in
|--------------------------------------------------------------------------
*/

exports.checkIn = async (req, res, next) => {
  try {
    const {
      labourId,
      companyId,
      projectId,
      contractorId,
      shift,
      scheduledStart,
      scheduledEnd,
      latitude,
      longitude,
      address,
      remarks,
    } = req.body;

    if (!labourId || !companyId) {
      return res.status(400).json({
        success: false,
        message: "labourId and companyId are required",
      });
    }

    const { start, end } = getDayRange();

    let attendance = await Attendance.findOne({
      labour: labourId,
      date: {
        $gte: start,
        $lte: end,
      },
    });

    if (attendance && attendance.checkIn) {
      return res.status(400).json({
        success: false,
        message: "Labour has already checked in today",
      });
    }

    const checkInTime = new Date();

    /*
     * Calculate late minutes
     * Default shift starts at 09:00 AM.
     */

    let lateMinutes = 0;
    let isLate = false;

    const scheduledHour = 9;
    const scheduledMinute = 0;

    const scheduledDate = new Date();
    scheduledDate.setHours(
      scheduledHour,
      scheduledMinute,
      0,
      0
    );

    if (checkInTime > scheduledDate) {
      lateMinutes = Math.floor(
        (checkInTime - scheduledDate) / 60000
      );

      isLate = true;
    }

    if (!attendance) {
      attendance = new Attendance({
        labour: labourId,
        company: companyId,
        project: projectId || null,
        contractor: contractorId || null,
        date: new Date(),
        status: "Present",
        checkIn: checkInTime,
        shift: shift || "Full Day",
        scheduledStart: scheduledStart || "09:00 AM",
        scheduledEnd: scheduledEnd || "05:30 PM",

        location: {
          latitude: latitude || null,
          longitude: longitude || null,
          address: address || "",
        },

        remarks: remarks || "",

        markedBy: req.user ? req.user._id : null,

        isLate,
        lateMinutes,
      });
    } else {
      attendance.checkIn = checkInTime;
      attendance.status = "Present";
      attendance.isLate = isLate;
      attendance.lateMinutes = lateMinutes;
    }

    await attendance.save();

    res.status(201).json({
      success: true,
      message: "Attendance checked in successfully",
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| CHECK OUT
|--------------------------------------------------------------------------
| POST /api/attendance/check-out
|--------------------------------------------------------------------------
*/

exports.checkOut = async (req, res, next) => {
  try {
    const { labourId, latitude, longitude, address, remarks } =
      req.body;

    if (!labourId) {
      return res.status(400).json({
        success: false,
        message: "labourId is required",
      });
    }

    const { start, end } = getDayRange();

    const attendance = await Attendance.findOne({
      labour: labourId,
      date: {
        $gte: start,
        $lte: end,
      },
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Today's attendance record not found",
      });
    }

    if (!attendance.checkIn) {
      return res.status(400).json({
        success: false,
        message: "Labour has not checked in yet",
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        success: false,
        message: "Labour has already checked out",
      });
    }

    const checkOutTime = new Date();

    /*
     * Calculate working hours
     */

    const milliseconds =
      checkOutTime.getTime() -
      attendance.checkIn.getTime();

    const totalHours =
      milliseconds / (1000 * 60 * 60);

    const workingHours =
      Math.round(totalHours * 100) / 100;

    /*
     * Normal working time = 8 hours
     */

    const overtimeHours =
      workingHours > 8
        ? Math.round((workingHours - 8) * 100) / 100
        : 0;

    attendance.checkOut = checkOutTime;

    attendance.workingHours = workingHours;

    attendance.overtimeHours = overtimeHours;

    if (workingHours < 4) {
      attendance.status = "Half Day";
    } else {
      attendance.status = "Present";
    }

    if (latitude !== undefined) {
      attendance.location.latitude = latitude;
    }

    if (longitude !== undefined) {
      attendance.location.longitude = longitude;
    }

    if (address) {
      attendance.location.address = address;
    }

    if (remarks) {
      attendance.remarks = remarks;
    }

    await attendance.save();

    res.status(200).json({
      success: true,
      message: "Checkout successful",
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| GET ATTENDANCE HISTORY
|--------------------------------------------------------------------------
| GET /api/attendance/history/:labourId
|--------------------------------------------------------------------------
*/

exports.getAttendanceHistory = async (req, res, next) => {
  try {
    const { labourId } = req.params;

    const {
      month,
      year,
      page = 1,
      limit = 30,
    } = req.query;

    const filter = {
      labour: labourId,
    };

    /*
     * Filter by month/year
     */

    if (month && year) {
      const startDate = new Date(
        Number(year),
        Number(month) - 1,
        1
      );

      const endDate = new Date(
        Number(year),
        Number(month),
        0,
        23,
        59,
        59,
        999
      );

      filter.date = {
        $gte: startDate,
        $lte: endDate,
      };
    }

    const skip =
      (Number(page) - 1) * Number(limit);

    const attendance = await Attendance.find(filter)
      .populate("project", "projectName")
      .populate("contractor", "name")
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Attendance.countDocuments(filter);

    res.status(200).json({
      success: true,

      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(
          total / Number(limit)
        ),
      },

      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| GET MONTHLY ATTENDANCE SUMMARY
|--------------------------------------------------------------------------
| GET /api/attendance/summary/:labourId
|--------------------------------------------------------------------------
*/

exports.getAttendanceSummary = async (req, res, next) => {
  try {
    const { labourId } = req.params;

    const month =
      Number(req.query.month) ||
      new Date().getMonth() + 1;

    const year =
      Number(req.query.year) ||
      new Date().getFullYear();

    const startDate = new Date(
      year,
      month - 1,
      1
    );

    const endDate = new Date(
      year,
      month,
      0,
      23,
      59,
      59,
      999
    );

    const records = await Attendance.find({
      labour: labourId,
      date: {
        $gte: startDate,
        $lte: endDate,
      },
    });

    const summary = {
      totalDays: records.length,
      presentDays: 0,
      absentDays: 0,
      halfDays: 0,
      leaveDays: 0,
      holidayDays: 0,
      pendingDays: 0,
      totalWorkingHours: 0,
      totalOvertimeHours: 0,
      lateDays: 0,
    };

    records.forEach((record) => {
      switch (record.status) {
        case "Present":
          summary.presentDays++;
          break;

        case "Absent":
          summary.absentDays++;
          break;

        case "Half Day":
          summary.halfDays++;
          break;

        case "Leave":
          summary.leaveDays++;
          break;

        case "Holiday":
          summary.holidayDays++;
          break;

        case "Pending":
          summary.pendingDays++;
          break;
      }

      summary.totalWorkingHours +=
        record.workingHours || 0;

      summary.totalOvertimeHours +=
        record.overtimeHours || 0;

      if (record.isLate) {
        summary.lateDays++;
      }
    });

    summary.totalWorkingHours =
      Math.round(
        summary.totalWorkingHours * 100
      ) / 100;

    summary.totalOvertimeHours =
      Math.round(
        summary.totalOvertimeHours * 100
      ) / 100;

    res.status(200).json({
      success: true,
      month,
      year,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| GET ATTENDANCE BY ID
|--------------------------------------------------------------------------
| GET /api/attendance/:id
|--------------------------------------------------------------------------
*/

exports.getAttendanceById = async (req, res, next) => {
  try {
    const attendance = await Attendance.findById(
      req.params.id
    )
      .populate(
        "labour",
        "name employeeId role skill phone"
      )
      .populate("company", "name")
      .populate("project", "projectName")
      .populate("contractor", "name");

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| MANUAL ATTENDANCE
|--------------------------------------------------------------------------
| POST /api/attendance/manual
|--------------------------------------------------------------------------
*/

exports.createManualAttendance = async (
  req,
  res,
  next
) => {
  try {
    const {
      labourId,
      companyId,
      projectId,
      contractorId,
      date,
      status,
      checkIn,
      checkOut,
      remarks,
    } = req.body;

    if (
      !labourId ||
      !companyId ||
      !date ||
      !status
    ) {
      return res.status(400).json({
        success: false,
        message:
          "labourId, companyId, date and status are required",
      });
    }

    const attendanceDate = new Date(date);

    const { start, end } =
      getDayRange(attendanceDate);

    const existing =
      await Attendance.findOne({
        labour: labourId,
        date: {
          $gte: start,
          $lte: end,
        },
      });

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "Attendance already exists for this date",
      });
    }

    let workingHours = 0;
    let overtimeHours = 0;

    if (checkIn && checkOut) {
      const inTime = new Date(checkIn);
      const outTime = new Date(checkOut);

      workingHours =
        (outTime - inTime) /
        (1000 * 60 * 60);

      workingHours =
        Math.round(workingHours * 100) / 100;

      overtimeHours =
        workingHours > 8
          ? Math.round(
              (workingHours - 8) * 100
            ) / 100
          : 0;
    }

    const attendance =
      await Attendance.create({
        labour: labourId,
        company: companyId,
        project: projectId || null,
        contractor: contractorId || null,
        date: attendanceDate,
        status,
        checkIn: checkIn || null,
        checkOut: checkOut || null,
        workingHours,
        overtimeHours,
        remarks: remarks || "",
        markedBy: req.user
          ? req.user._id
          : null,
        isManualEntry: true,
      });

    res.status(201).json({
      success: true,
      message:
        "Manual attendance created successfully",
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| UPDATE ATTENDANCE
|--------------------------------------------------------------------------
| PUT /api/attendance/:id
|--------------------------------------------------------------------------
*/

exports.updateAttendance = async (
  req,
  res,
  next
) => {
  try {
    const attendance =
      await Attendance.findById(
        req.params.id
      );

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    const allowedFields = [
      "status",
      "checkIn",
      "checkOut",
      "remarks",
      "shift",
      "workingHours",
      "overtimeHours",
      "project",
      "contractor",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        attendance[field] =
          req.body[field];
      }
    });

    /*
     * Recalculate hours if both times exist
     */

    if (
      attendance.checkIn &&
      attendance.checkOut
    ) {
      const hours =
        (new Date(attendance.checkOut) -
          new Date(attendance.checkIn)) /
        (1000 * 60 * 60);

      attendance.workingHours =
        Math.round(hours * 100) / 100;

      attendance.overtimeHours =
        hours > 8
          ? Math.round((hours - 8) * 100) / 100
          : 0;
    }

    await attendance.save();

    res.status(200).json({
      success: true,
      message:
        "Attendance updated successfully",
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

/*
|--------------------------------------------------------------------------
| DELETE ATTENDANCE
|--------------------------------------------------------------------------
| DELETE /api/attendance/:id
|--------------------------------------------------------------------------
*/

exports.deleteAttendance = async (
  req,
  res,
  next
) => {
  try {
    const attendance =
      await Attendance.findById(
        req.params.id
      );

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    await Attendance.findByIdAndDelete(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message:
        "Attendance deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};