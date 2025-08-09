// server/controllers/orderController.js
import Order from "../models/Order.js";
import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

// generate 6-digit OTP
const genOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

export const createOrder = async (req, res) => {
  try {
    const {
      userId,
      userName,
      userPhone,
      location,
      payment,
      items,
      totalAmount,
      deliveryVerification = "manual",
    } = req.body;

    // strict validation
    if (!userId) return res.status(401).json({ error: "Login required" });
    if (!userName || !userPhone) return res.status(400).json({ error: "User name and phone required" });
    if (!location || !location.address || !location.city || !location.pincode) {
      return res.status(400).json({ error: "Complete delivery location required (address, city, pincode)" });
    }
    if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: "Order items required" });
    if (typeof totalAmount !== "number") return res.status(400).json({ error: "Total amount required" });
    if (!payment || !payment.method) return res.status(400).json({ error: "Payment method required" });

    const otp = genOTP();

    const order = new Order({
      userId,
      userName,
      userPhone,
      location,
      payment: {
        method: payment.method,
        status: payment.status || (payment.method === "COD" ? "Pending" : "Paid"),
      },
      items,
      totalAmount,
      deliveryVerification,
      deliveryOTP: otp,
    });

    await order.save();

    // make invoices folder if missing
    const invoicesDir = path.join(process.cwd(), "invoices");
    if (!fs.existsSync(invoicesDir)) fs.mkdirSync(invoicesDir);

    const invoicePath = path.join(invoicesDir, `${order._id}.pdf`);
    await generateInvoicePDF(order, invoicePath);

    return res.status(201).json({
      message: "Order placed",
      orderId: order._id,
      invoicePath: `/invoices/${order._id}.pdf`,
      otp,
    });
  } catch (err) {
    console.error("createOrder error:", err);
    return res.status(500).json({ error: "Failed to create order" });
  }
};

async function generateInvoicePDF(order, filePath) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 40 });
      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      doc.fontSize(20).text("INVOICE", { align: "center" });
      doc.moveDown();

      doc.fontSize(12).text(`Order ID: ${order._id}`);
      doc.text(`Date: ${order.createdAt.toISOString()}`);
      doc.text(`Customer: ${order.userName}`);
      doc.text(`Phone: ${order.userPhone}`);
      doc.moveDown();

      doc.text("Delivery Address:");
      doc.text(order.location.address);
      doc.text(`${order.location.city} - ${order.location.pincode}`);
      if (order.location.coordinates && order.location.coordinates.lat) {
        doc.text(`Coordinates: ${order.location.coordinates.lat}, ${order.location.coordinates.lng}`);
      }
      doc.moveDown();

      doc.text("Items:", { underline: true });
      doc.moveDown(0.5);

      order.items.forEach((it, idx) => {
        doc.text(`${idx + 1}. ${it.name} x ${it.qty} @ ₹${it.price} = ₹${it.qty * it.price}`);
      });

      doc.moveDown();
      doc.fontSize(14).text(`Total: ₹${order.totalAmount}`, { align: "right" });
      doc.moveDown(2);

      doc.fontSize(12).text(`Payment Method: ${order.payment.method}`);
      doc.text(`Payment Status: ${order.payment.status}`);
      doc.moveDown();
      doc.text(`Delivery OTP: ${order.deliveryOTP}`);

      doc.end();

      stream.on("finish", () => resolve());
      stream.on("error", (e) => reject(e));
    } catch (e) {
      reject(e);
    }
  });
}

// Additional controllers (list orders, verify OTP) can be added similarly
