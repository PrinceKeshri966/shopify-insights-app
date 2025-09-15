import { Sequelize, DataTypes } from "sequelize";
import User from "./User.js";
import Tenant from "./Tenant.js";
import Customer from "./Customer.js";
import Product from "./Product.js";
import Order from "./Order.js";
import OrderItem from "./OrderItem.js";

let sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  protocol: "postgres",
  logging: true,

  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});
sequelize.sync({ alter: true });

const UserModel = User(sequelize, DataTypes);
const TenantModel = Tenant(sequelize, DataTypes);
const CustomerModel = Customer(sequelize, DataTypes);
const ProductModel = Product(sequelize, DataTypes);
const OrderModel = Order(sequelize, DataTypes);
const OrderItemModel = OrderItem(sequelize, DataTypes);

UserModel.belongsTo(TenantModel, { foreignKey: "tenantId" });
TenantModel.hasMany(UserModel, { foreignKey: "tenantId" });

CustomerModel.belongsTo(TenantModel, { foreignKey: "tenantId" });
TenantModel.hasMany(CustomerModel, { foreignKey: "tenantId" });

ProductModel.belongsTo(TenantModel, { foreignKey: "tenantId" });
TenantModel.hasMany(ProductModel, { foreignKey: "tenantId" });

OrderModel.belongsTo(TenantModel, { foreignKey: "tenantId" });
OrderModel.belongsTo(CustomerModel, { foreignKey: "customerId" });
TenantModel.hasMany(OrderModel, { foreignKey: "tenantId" });
CustomerModel.hasMany(OrderModel, { foreignKey: "customerId" });

OrderItemModel.belongsTo(OrderModel, { foreignKey: "orderId" });
OrderItemModel.belongsTo(ProductModel, { foreignKey: "productId" });
OrderModel.hasMany(OrderItemModel, { foreignKey: "orderId" });
ProductModel.hasMany(OrderItemModel, { foreignKey: "productId" });

export {
  UserModel,
  TenantModel,
  CustomerModel,
  ProductModel,
  OrderModel,
  OrderItemModel,
};
