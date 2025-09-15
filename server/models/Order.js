export default (sequelize, DataTypes) => {
  const Order = sequelize.define(
    "Order",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      shopifyId: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      orderNumber: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      totalPrice: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      subtotalPrice: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },
      totalTax: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.0,
      },
      currency: {
        type: DataTypes.STRING(3),
        defaultValue: "USD",
      },
      financialStatus: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      fulfillmentStatus: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      processedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      customerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      tenantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      timestamps: true,
      tableName: "orders",
      indexes: [
        {
          unique: true,
          fields: ["shopifyId", "tenantId"],
        },
      ],
    }
  );

  return Order;
};
