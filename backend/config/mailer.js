// Configures the email transporter used for rental confirmation messages.
const nodemailer = require("nodemailer");

const sendRentalConfirmation = async (email, name, order) => {
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) return false;

    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: Number(process.env.EMAIL_PORT || 587),
        secure: process.env.EMAIL_SECURE === "true",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });

    const rows = order.books.map((item) => `<tr><td>${escapeHtml(item.title)}</td><td>${escapeHtml(item.format)}</td><td>${item.quantity}</td><td>${item.fee.toFixed(2)}</td></tr>`).join("");
    
    await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: email,
        subject: "Your library rental confirmation",
        html: `<h2>Rental confirmation</h2><p>Hello ${escapeHtml(name)},</p><p>Your rental has been confirmed.</p><p><strong>Order ID:</strong> ${order._id}</p><p><strong>Rental date:</strong> ${order.rentalDate.toDateString()}</p><p><strong>Due date:</strong> ${order.dueDate.toDateString()}</p><table border="1" cellpadding="8" cellspacing="0"><thead><tr><th>Book</th><th>Format</th><th>Quantity</th><th>Fee</th></tr></thead><tbody>${rows}</tbody></table><p><strong>Total fee:</strong> ${order.totalFee.toFixed(2)}</p>`
    });
    
    return true;
};

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));

module.exports = { sendRentalConfirmation };
