import auth from "../middleware/auth.js";
import express from "express";
import { Op, fn, col, literal } from "sequelize";
import { CustomerModel, ProductModel, OrderModel } from "../models/index.js";
const router = express.Router();

const dummyOverview = {
  totalCustomers: 120,
  totalOrders: 256,
  totalRevenue: 12340,
};

const dummyOrdersByDate = [
  { date: "2025-09-01", orders: 5 },
  { date: "2025-09-02", orders: 7 },
  { date: "2025-09-03", orders: 10 },
  { date: "2025-09-04", orders: 4 },
  { date: "2025-09-05", orders: 8 },
];

const dummyTopCustomers = [
  { name: "John Doe", spent: 1200 },
  { name: "Jane Smith", spent: 950 },
  { name: "Alice Brown", spent: 870 },
  { name: "Michael Lee", spent: 640 },
  { name: "Sophia Patel", spent: 500 },
];

router.get("/overview", auth, async (req, res) => {
  try {
    const { tenantId } = req.user;

    const totalCustomers = await CustomerModel.count({ where: { tenantId } });
    const orders = await OrderModel.findAll({
      where: { tenantId },
      attributes: ["totalPrice"],
    });

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce(
      (sum, o) => sum + Number(o.totalPrice || 0),
      0
    );

    if (totalCustomers === 0 && totalOrders === 0) {
      return res.json({ ...dummyOverview, fallback: true });
    }

    res.json({
      totalCustomers,
      totalOrders,
      totalRevenue,
    });
  } catch (err) {
    console.error("Overview error:", err);
    res.json({ ...dummyOverview, fallback: true });
  }
});

router.get("/orders-by-date", auth, async (req, res) => {
  try {
    const { tenantId } = req.user;
    const { fromDate, toDate } = req.query;

    const orders = await OrderModel.findAll({
      where: {
        tenantId,
        ...(fromDate && { processedAt: { gte: new Date(fromDate) } }),
        ...(toDate && { processedAt: { lte: new Date(toDate) } }),
      },
      attributes: ["processedAt"],
    });

    if (orders.length === 0) {
      return res.json({ data: dummyOrdersByDate, fallback: true });
    }

    const grouped = {};
    orders.forEach((o) => {
      const date = o.processedAt.toISOString().split("T")[0];
      grouped[date] = (grouped[date] || 0) + 1;
    });

    const data = Object.entries(grouped).map(([date, count]) => ({
      date,
      orders: count,
    }));

    res.json({ data });
  } catch (err) {
    console.error("Orders by date error:", err);
    res.json({ data: dummyOrdersByDate, fallback: true });
  }
});

router.get("/top-customers", auth, async (req, res) => {
  try {
    const { tenantId } = req.user;

    const customers = await CustomerModel.findAll({
      where: { tenantId },
      order: [["totalSpent", "DESC"]],
      limit: 5,
    });

    if (customers.length === 0) {
      return res.json({ data: dummyTopCustomers, fallback: true });
    }

    const data = customers.map((c) => ({
      name: `${c.firstName || ""} ${c.lastName || ""}`.trim() || c.email,
      spent: Number(c.totalSpent),
    }));

    res.json({ data });
  } catch (err) {
    console.error("Top customers error:", err);
    res.json({ data: dummyTopCustomers, fallback: true });
  }
});


export default router;
