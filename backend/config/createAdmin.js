// Creates the default administrator account when the backend starts.
const user = require("../models/user");
const { hashPassword } = require("../config/passwordHash");

const createAdmin = async () => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;
        if (!adminEmail || !adminPassword) {
            console.log("Admin account was not created. Configure ADMIN_EMAIL and ADMIN_PASSWORD.");
            return;
        }
        const existAdmin = await user.findOne({ email: adminEmail.trim().toLowerCase() });
        if (existAdmin) return;
        const hashedPassword = await hashPassword(adminPassword);
        await user.create({
            name: process.env.ADMIN_NAME || "admin",
            email: adminEmail.trim().toLowerCase(),
            password: hashedPassword,
            role: "admin"
        });
        console.log("Admin creation successful");
    } catch (error) {
        console.error("Admin initialization failed:", error.message);
        throw error;
    }
};

module.exports = { createAdmin };
