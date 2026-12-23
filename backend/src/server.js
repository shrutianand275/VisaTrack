require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/database");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect MongoDB first
    await connectDB();

    // Start server only after successful DB connection
    const server = app.listen(PORT, () => {
      console.log(`VisaTrack server running on port ${PORT}`);
    });

    server.on("error", (error) => {
      console.error("Server error:", error.message);
      process.exit(1);
    });

    // Graceful shutdown
    process.on("SIGTERM", () => {
      server.close(() => {
        console.log("VisaTrack server closed");
        process.exit(0);
      });
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();