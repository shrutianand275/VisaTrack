const nodemailer = require("nodemailer");

const createTransporter = () => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("SMTP credentials are missing in environment variables.");
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendExpiryReminderEmail = async ({
  email,
  fullName,
  documentName,
  documentType,
  expiryDate,
  daysRemaining,
}) => {
  const transporter = createTransporter();

  const formattedDate = new Date(expiryDate).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }
  );

  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: `VisaTrack: ${documentName} expires in ${daysRemaining} days`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; background: #f5f8fc;">

        <div style="background: #102a43; padding: 22px; text-align: center; border-radius: 10px;">
          <h1 style="color: white; margin: 0;">VisaTrack</h1>
          <p style="color: #d9eaf7;">Track Your Documents. Travel with Confidence.</p>
        </div>

        <div style="background: white; padding: 25px; margin-top: 20px; border-radius: 10px;">

          <h2 style="color: #102a43;">Document Expiry Reminder</h2>

          <p>Hello ${fullName || "User"},</p>

          <p>This is a reminder that your travel document is approaching its expiry date.</p>

          <div style="background: #fff7ed; padding: 18px; border-left: 4px solid #f59e0b; border-radius: 5px;">

            <p><strong>Document:</strong> ${documentName}</p>
            <p><strong>Document Type:</strong> ${documentType}</p>
            <p><strong>Expiry Date:</strong> ${formattedDate}</p>
            <p><strong>Days Remaining:</strong> ${daysRemaining} days</p>

          </div>

          <p>Please check the renewal requirements and take the necessary action before expiry.</p>

          <p style="color: #64748b;">This is an automated notification from VisaTrack.</p>

        </div>

        <p style="text-align: center; color: #94a3b8; font-size: 12px;">
          © ${new Date().getFullYear()} VisaTrack. All rights reserved.
        </p>

      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

module.exports = {
  sendExpiryReminderEmail,
};