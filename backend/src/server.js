require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/database");
const { startReminderJob } = require("./jobs/reminderJob");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log("Starting VisaTrack server...");

    await connectDB();
    console.log("MongoDB connection completed.");

    startReminderJob();
    console.log("Reminder job initialized.");

    const server = app.listen(PORT, () => {
      console.log(`VisaTrack server running on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Server error:", error.message);
      process.exit(1);
    });

    process.on("SIGTERM", () => {
      server.close(() => process.exit(0));
    });

    process.on("SIGINT", () => {
      server.close(() => process.exit(0));
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();