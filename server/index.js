import express from "express"
import cors from "cors"
import authRoutes from "./routes/auth.js"
import shopifyRoutes from "./routes/shopify.js"
import analyticsRoutes from "./routes/analytics.js"
import tenantRoutes from "./routes/tenant.js"
import dotenv from "dotenv"
import sequelize from "./models/config.js"
dotenv.config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use('/api/auth', authRoutes);
app.use('/api/shopify', shopifyRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/tenant', tenantRoutes);
app.get('/api/health', (res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    await sequelize.sync({ alter: true });
    console.log('Database models synchronized.');
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
}

startServer();