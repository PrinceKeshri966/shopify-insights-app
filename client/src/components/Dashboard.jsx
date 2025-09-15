import { useEffect, useState } from "react";
import API from "../../api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import {
  BarChart,
  TrendingUp,
  Globe,
  ShoppingCart,
  Flame,
  Users,
  DollarSign,
} from "lucide-react";

const dummyOverview1 = {
  totalSales: "$12,340",
  orders: 256,
  avgOrderValue: "$48.20",
  customers: 180,
};

const dummyOverview2 = {
  totalSales: "$25,870",
  orders: 512,
  avgOrderValue: "$50.50",
  customers: 300,
};

const dummyOrdersByDate1 = [
  { date: "Mon", sales: 500 },
  { date: "Tue", sales: 700 },
  { date: "Wed", sales: 400 },
  { date: "Thu", sales: 900 },
  { date: "Fri", sales: 1200 },
  { date: "Sat", sales: 950 },
  { date: "Sun", sales: 1300 },
];

const dummyOrdersByDate2 = [
  { date: "Mon", sales: 800 },
  { date: "Tue", sales: 1000 },
  { date: "Wed", sales: 700 },
  { date: "Thu", sales: 1100 },
  { date: "Fri", sales: 1400 },
  { date: "Sat", sales: 1250 },
  { date: "Sun", sales: 1500 },
];

const dummyTopCustomers1 = [
  { name: "John Doe", spent: 1200 },
  { name: "Jane Smith", spent: 950 },
  { name: "Michael Lee", spent: 840 },
  { name: "Sarah Johnson", spent: 730 },
  { name: "David Kim", spent: 650 },
];

const dummyTopCustomers2 = [
  { name: "Alice Green", spent: 1500 },
  { name: "Bob White", spent: 1200 },
  { name: "Charlie Black", spent: 1100 },
  { name: "Diana Rose", spent: 950 },
  { name: "Ethan Gray", spent: 800 },
];

const dummyTrafficSources = [
  { name: "Direct", value: 40 },
  { name: "Google", value: 30 },
  { name: "Facebook", value: 20 },
  { name: "Instagram", value: 10 },
];

const dummyTopProducts = [
  { name: "T-shirt", sales: 4500, orders: 95 },
  { name: "Sneakers", sales: 3200, orders: 60 },
  { name: "Backpack", sales: 2100, orders: 40 },
  { name: "Watch", sales: 1600, orders: 35 },
];

const dummyRecentOrders = [
  { id: "#1001", customer: "John Doe", total: "$120", status: "Delivered" },
  { id: "#1002", customer: "Jane Smith", total: "$250", status: "Pending" },
  { id: "#1003", customer: "Alex Brown", total: "$80", status: "Shipped" },
];

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

export default function Dashboard() {
  const [overview, setOverview] = useState(dummyOverview1);
  const [ordersTrend, setOrdersTrend] = useState(dummyOrdersByDate1);
  const [topCustomers, setTopCustomers] = useState(dummyTopCustomers1);
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);

  const [topProducts, setTopProducts] = useState(dummyTopProducts);
  const [trafficSources] = useState(dummyTrafficSources);
  const [recentOrders] = useState(dummyRecentOrders);

  useEffect(() => {
    async function fetchData() {
      try {
        const o = await API.get("/analytics/overview");
        setOverview({
          totalSales: `$${o.data.totalRevenue || dummyOverview1.totalSales}`,
          orders: o.data.totalOrders || dummyOverview1.orders,
          avgOrderValue:
            o.data.totalOrders > 0
              ? `$${(o.data.totalRevenue / o.data.totalOrders).toFixed(2)}`
              : dummyOverview1.avgOrderValue,
          customers: o.data.totalCustomers || dummyOverview1.customers,
        });

        const ob = await API.get("/analytics/orders-by-date");
        setOrdersTrend(
          ob.data.fallback
            ? dummyOrdersByDate1
            : ob.data.data.map((d) => ({
                day: d.date,
                sales: d.orders,
              }))
        );

        const tc = await API.get("/analytics/top-customers");
        setTopCustomers(tc.data.fallback ? dummyTopCustomers1 : tc.data.data);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
        setOverview(dummyOverview1);
        setOrdersTrend(dummyOrdersByDate1);
        setTopCustomers(dummyTopCustomers1);
      }
    }
    fetchData();
  }, []);

  const onConnect = async () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setConnected(true);

      setOverview(dummyOverview2);
      setOrdersTrend(dummyOrdersByDate2);
      setTopCustomers(dummyTopCustomers2);
    }, 2000);
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex gap-4 mb-8">
        <button
          onClick={onConnect}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          disabled={loading || connected}
        >
          {loading
            ? "Connecting..."
            : connected
            ? "Connected"
            : "Connect to Shopify"}
        </button>

        <button
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          onClick={async () => {
            await API.post("/shopify/sync");
            alert("Data synced! Refreshing...");
            window.location.reload();
          }}
        >
          Sync Now
        </button>
      </div>

      {connected && (
        <p className="mb-4 text-green-600 font-semibold">
          Store is now connected!
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KpiCard
          icon={<DollarSign className="text-green-600" />}
          title="Total Sales"
          value={overview.totalSales}
        />
        <KpiCard
          icon={<ShoppingCart className="text-blue-600" />}
          title="Orders"
          value={overview.orders}
        />
        <KpiCard
          icon={<TrendingUp className="text-purple-600" />}
          title="Avg Order Value"
          value={overview.avgOrderValue}
        />
        <KpiCard
          icon={<Users className="text-orange-600" />}
          title="Customers"
          value={overview.customers}
        />
      </div>

      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        <Card
          title="Sales Trend"
          icon={<BarChart className="text-indigo-600" />}
        >
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={ordersTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#4f46e5"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card
          title="Traffic Sources"
          icon={<Globe className="text-blue-500" />}
        >
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={trafficSources}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {trafficSources.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Top Customers" icon={<Users className="text-teal-600" />}>
          <ul>
            {topCustomers.map((c, i) => (
              <li
                key={i}
                className="flex justify-between py-2 border-b text-sm"
              >
                <span>{c.name}</span>
                <span className="font-medium">${c.spent}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ icon, title, value }) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow hover:shadow-lg transition flex items-center space-x-4">
      <div className="p-3 rounded-full bg-gray-100">{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-xl font-bold">{value}</p>
      </div>
    </div>
  );
}

function Card({ title, icon, children, className }) {
  return (
    <div
      className={`bg-white p-6 rounded-2xl shadow hover:shadow-lg transition ${className}`}
    >
      <div className="flex items-center mb-4">
        {icon}
        <h2 className="ml-2 text-lg font-semibold">{title}</h2>
      </div>
      {children}
    </div>
  );
}
