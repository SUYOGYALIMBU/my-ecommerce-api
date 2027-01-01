import { DataTypes } from "sequelize"

import sequelize from "../connections/database";

const User = sequelize.define(
  "User",
  {

    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isSeller: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isAdmin: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    shippingCharge: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    storeName: {
      type: DataTypes.STRING,
      allowNull: true,
    },

  },
  {
    tableName: "users",
    underscored: true,
    timestamps: true,
  },
);

// module.exports = User;
export default User
