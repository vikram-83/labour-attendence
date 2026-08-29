require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");

const connectDB =
    require("./config/db");

const attendanceRoutes =
    require("./routes/attendanceRoutes");

const labourDashboardRoutes =
    require("./routes/labourDashboardRoutes");

const authRoutes =
    require("./routes/authRoutes");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");


const app =
    express();


// =================================
// MIDDLEWARE
// =================================

app.use(
    cors({
        origin:
            process.env.CLIENT_URL ||
            "*"
    })
);


app.use(
    express.json()
);


app.use(
    express.urlencoded({
        extended: true
    })
);


// =================================
// HEALTH CHECK
// =================================

app.get(
    "/api/health",
    (req, res) => {

        res.json({

            success: true,

            message:
                "Labour Attendance API is running",

            database:
                "MongoDB"

        });

    }
);


// =================================
// ATTENDANCE ROUTES
// =================================

app.use(
    "/api/attendance",
    attendanceRoutes
);

app.use(
    "/api/labour-dashboard",
    labourDashboardRoutes
);

app.use(
    "/api/auth",
    authRoutes
);

const resourceRoutes = {
    user: require("./routes/userRoutes"),
    company: require("./routes/companyRoutes"),
    contractor: require("./routes/contractorRoutes"),
    labour: require("./routes/labourRoutes"),
    vendor: require("./routes/vendorRoutes"),
    project: require("./routes/projectRoutes"),
    payroll: require("./routes/payrollRoutes"),
    leave: require("./routes/leaveRoutes"),
    document: require("./routes/documentRoutes"),
    task: require("./routes/taskRoutes"),
    product: require("./routes/productRoutes"),
    "material-requests": require("./routes/materialRequestRoutes"),
    order: require("./routes/orderRoutes"),
    delivery: require("./routes/deliveryRoutes"),
    invoice: require("./routes/invoiceRoutes"),
    payment: require("./routes/paymentRoutes"),
    notification: require("./routes/notificationRoutes"),
    report: require("./routes/reportRoutes"),
    analytics: require("./routes/analyticsRoutes"),
    profile: require("./routes/profileRoutes"),
    settings: require("./routes/settingsRoutes"),
    emergency: require("./routes/emergencyRoutes")
};

Object.entries(resourceRoutes).forEach(([name, router]) => {
    app.use(`/api/${name}`, router);
});


const frontendPath = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendPath));
app.get("/", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});


// =================================
// ERROR HANDLER
// =================================

app.use(notFound);
app.use(errorHandler);


// =================================
// START SERVER
// =================================

const PORT =
    process.env.PORT || 5000;


const startServer =
    async () => {

        try {

            await connectDB();


            app.listen(
                PORT,
                () => {

                    console.log(
                        `Server running at http://localhost:${PORT}`
                    );

                }
            );

        } catch (error) {

            console.error(
                "Server startup failed:",
                error.message
            );

            process.exit(1);

        }

    };


startServer();