export default (sequelize, DataTypes) => {
  const Customer = sequelize.define(
    "Customer",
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
      email: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      firstName: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      lastName: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      totalSpent: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0.0,
      },
      ordersCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      tenantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      timestamps: true,
      tableName: "customers",
      indexes: [
        {
          unique: true,
          fields: ["shopifyId", "tenantId"], 
        },
      ],
    }
  );

  return Customer;
};
