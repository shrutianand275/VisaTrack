const cron = require("node-cron");

const Document = require("../models/Document");
const Notification = require("../models/Notification");

// Default reminder intervals
const DEFAULT_REMINDER_INTERVALS = [90, 60, 30, 7, 1];

// Get today's date according to India timezone
const getTodayInIndia = () => {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === "year").value);
  const month = Number(parts.find((p) => p.type === "month").value);
  const day = Number(parts.find((p) => p.type === "day").value);

  return new Date(Date.UTC(year, month - 1, day));
};

// Convert expiry date into a date-only UTC value
const getDateOnly = (date) => {
  const parsedDate = new Date(date);

  return new Date(
    Date.UTC(
      parsedDate.getUTCFullYear(),
      parsedDate.getUTCMonth(),
      parsedDate.getUTCDate()
    )
  );
};

// Check document expiry and create notifications
const checkExpiryReminders = async () => {
  try {
    console.log("Checking document expiry dates...");

    const today = getTodayInIndia();

    const documents = await Document.find({
      expiryDate: { $ne: null, $exists: true },
    }).populate({
      path: "user",
      select: "reminderDaysBefore isActive",
    });

    let createdCount = 0;
    let skippedCount = 0;

    for (const document of documents) {
      try {
        // Skip documents whose owner is missing or inactive
        if (!document.user || !document.user.isActive) {
          skippedCount++;
          continue;
        }

        const expiryDate = getDateOnly(document.expiryDate);

        const daysRemaining = Math.round(
          (expiryDate.getTime() - today.getTime()) /
            (1000 * 60 * 60 * 24)
        );

        // No reminder for already expired documents
        if (daysRemaining < 0) {
          continue;
        }

        // Read user's reminder preferences
        const reminderDays =
          Array.isArray(document.user.reminderDaysBefore) &&
          document.user.reminderDaysBefore.length > 0
            ? document.user.reminderDaysBefore
            : DEFAULT_REMINDER_INTERVALS;

        // Check whether today matches a selected reminder interval
        if (!reminderDays.includes(daysRemaining)) {
          continue;
        }

        // Prevent duplicate notifications
        const existingNotification = await Notification.findOne({
          document: document._id,
          daysBeforeExpiry: daysRemaining,
          type: "expiry",
        });

        if (existingNotification) {
          continue;
        }

        try {
          await Notification.create({
            user: document.user._id,
            document: document._id,
            title: `${document.documentType} Expiry Reminder`,
            message:
              daysRemaining === 1
                ? `${document.documentName} will expire tomorrow. Please plan your renewal immediately.`
                : `${document.documentName} will expire in ${daysRemaining} days. Please plan your renewal.`,
            type: "expiry",
            daysBeforeExpiry: daysRemaining,
          });

          createdCount++;

          console.log(
            `Reminder created: ${document.documentName} - ${daysRemaining} days remaining`
          );
        } catch (error) {
          // Ignore duplicate key errors caused by simultaneous scheduler runs
          if (error.code === 11000) {
            continue;
          }

          throw error;
        }
      } catch (documentError) {
        console.error(
          `Reminder failed for ${document.documentName}:`,
          documentError.message
        );
      }
    }

    console.log("Expiry reminder check completed.");
    console.log(`Notifications created: ${createdCount}`);
    console.log(`Inactive/missing users skipped: ${skippedCount}`);
  } catch (error) {
    console.error("Expiry reminder job failed:", error.message);
  }
};

// Start automatic reminder scheduler
const startReminderJob = () => {
  // Run once when the server starts
  checkExpiryReminders();

  // Run every day at 8:00 AM Indian Standard Time
  cron.schedule("0 8 * * *", checkExpiryReminders, {
    timezone: "Asia/Kolkata",
  });

  console.log("Expiry reminder scheduler started.");
};

module.exports = {
  startReminderJob,
  checkExpiryReminders,
};