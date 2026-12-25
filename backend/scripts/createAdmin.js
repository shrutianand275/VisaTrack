require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("../src/models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

const askPassword = () =>
  new Promise((resolve) => {
    const stdin = process.stdin;
    let password = "";

    process.stdout.write("Enter Admin Password: ");

    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    const onData = (key) => {
      if (key === "\u0003") {
        process.stdout.write("\nCancelled.\n");
        stdin.setRawMode(false);
        stdin.pause();
        process.exit(1);
      }

      if (key === "\r" || key === "\n") {
        stdin.removeListener("data", onData);
        stdin.setRawMode(false);
        stdin.pause();
        process.stdout.write("\n");
        resolve(password);
      } else if (key === "\u007f" || key === "\b") {
        password = password.slice(0, -1);
      } else {
        password += key;
      }
    };

    stdin.on("data", onData);
  });

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("\nConnected to:", mongoose.connection.name);

    const fullName = (await ask("Admin Full Name: ")).trim();
    const email = (await ask("Admin Email: ")).trim().toLowerCase();
    const password = await askPassword();

    if (!fullName || !email || !password) {
      throw new Error("All fields are required.");
    }

    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error(
        "This email already exists. No account was modified. Choose a different email."
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: "admin",
      isActive: true,
    });

    console.log("\nAdmin account created successfully!");
    console.log("Name:", admin.fullName);
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);
    console.log("Active:", admin.isActive);
  } catch (error) {
    console.error("\nAdmin creation failed:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

createAdmin();