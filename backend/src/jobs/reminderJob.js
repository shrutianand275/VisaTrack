const cron = require("node-cron");

const Document = require("../models/Document");
const User = require("../models/User");
const Notification = require("../models/Notification");

const {
  sendExpiryReminderEmail,
} = require("../services/emailService");

const reminderIntervals = [90, 60, 30, 7];

const checkExpiryReminders = async () => {
  try {
    console.log("Checking document expiry dates...");

    const now = new Date();
    now.setUTCHours(0, 0, 0, 0);

    const documents = await Document.find({
      expiryDate: { $ne: null },
    });

    for (const document of documents) {
      const expiry = new Date(document.expiryDate);
      expiry.setUTCHours(0, 0, 0, 0);

      const daysRemaining = Math.round(
        (expiry - now) / (1000 * 60 * 60 * 24)
      );

      if (!reminderIntervals.includes(daysRemaining)) {
        continue;
      }

      try {
        let notification = await Notification.findOne({
          document: document._id,
          daysBeforeExpiry: daysRemaining,
          type: "expiry",
        });

        if (!notification) {
          try {
            notification = await Notification.create({
              user: document.user,
              document: document._id,
              title: `${document.documentType} Expiry Reminder`,
              message: `${document.documentName} will expire in ${daysRemaining} days. Please plan your renewal.`,
              type: "expiry",
              daysBeforeExpiry: daysRemaining,
            });

            console.log(
              `Notification created for ${document.documentName}`
            );
          } catch (error) {
            if (error.code === 11000) {
              notification = await Notification.findOne({
                document: document._id,
                daysBeforeExpiry: daysRemaining,
                type: "expiry",
              });
            } else {
              throw error;
            }
          }
        }

        // Send email if it has not already been sent
        if (notification && !notification.emailSent) {
          const user = await User.findById(document.user);

          if (!user || !user.email) {
            console.log("User email not found.");
            continue;
          }

          try {
            await sendExpiryReminderEmail({
              email: user.email,
              fullName: user.fullName,
              documentName: document.documentName,
              documentType: document.documentType,
              expiryDate: document.expiryDate,
              daysRemaining,
            });

            notification.emailSent = true;
            notification.emailSentAt = new Date();
            notification.emailError = null;

            await notification.save();

            console.log(`Email sent to ${user.email}`);
          } catch (emailError) {
            notification.emailError = emailError.message;
            await notification.save();

            console.error(
              `Email failed for ${user.email}:`,
              emailError.message
            );
          }
        }
      } catch (error) {
        console.error(
          `Reminder failed for ${document.documentName}:`,
          error.message
        );
      }
    }

    console.log("Expiry reminder check completed.");
  } catch (error) {
    console.error("Expiry reminder job failed:", error.message);
  }
};

const startReminderJob = () => {
  checkExpiryReminders();

  cron.schedule("0 8 * * *", checkExpiryReminders, {
    timezone: "Asia/Kolkata",
  });

  console.log("Expiry reminder scheduler started.");
};

module.exports = {
  startReminderJob,
  checkExpiryReminders,
};