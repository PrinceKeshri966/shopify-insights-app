export default (sequelize, DataTypes) => {
  const Tenant = sequelize.define(
    "Tenant",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      shopifyDomain: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      shopifyAccessToken: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      oauthState: { type: DataTypes.STRING, allowNull: true },
      webhookSecret: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      lastSyncAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      timestamps: true,
      tableName: "tenants",
    }
  );

  return Tenant;
};
