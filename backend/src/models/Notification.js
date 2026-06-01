import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import User from "./User.js";

const Notification = sequelize.define("Notification", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Notification title is required" }
    }
  },
  message: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Notification message is required" }
    }
  },
  type: {
    type: DataTypes.ENUM("JobAlert", "ATSReport", "ApplicationUpdate", "Recommendation"),
    allowNull: false
  },
  read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

// Relationships
Notification.belongsTo(User, { foreignKey: "userId", as: "userIdPopulated" });

Notification.prototype.toObject = function() {
  const values = { ...this.get() };
  values._id = values.id;
  if (values.userIdPopulated) {
    values.userId = values.userIdPopulated;
    delete values.userIdPopulated;
  }
  return values;
};

Notification.prototype.toJSON = function() {
  return this.toObject();
};

Object.defineProperty(Notification.prototype, "_id", {
  get() {
    return this.id;
  }
});

export default Notification;
