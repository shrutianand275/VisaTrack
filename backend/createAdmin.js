require("dotenv").config();

const mongoose = require("mongoose");
const readline = require("readline");
const User = require("./src/models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const email = (await ask("Enter your registered account email: "))
      .trim()
      .toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
      console.log("No account found with this email.");
      return;
    }

    if (user.role === "admin") {
      console.log("This account is already an admin.");
      return;
    }

    console.log(`Account found: ${user.fullName} (${user.email})`);

    const confirmation = await ask(
      "Promote this account to ADMIN? Type YES to confirm: "
    );

    if (confirmation.trim() !== "YES") {
      console.log("Operation cancelled.");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log("Admin role assigned successfully.");
    console.log("Log out and log in again to refresh your role.");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
    rl.close();
  }
}

createAdmin();