import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import User from "./User.js";
import Job from "./Job.js";

const Application = sequelize.define("Application", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  jobId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM("Applied", "Shortlisted", "Interview", "Selected", "Rejected"),
    defaultValue: "Applied"
  },
  appliedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  // Interaction Tracking Fields
  name: {
    type: DataTypes.STRING,
    allowNull: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  indexes: [
    {
      unique: true,
      fields: ["userId", "jobId"]
    }
  ]
});

// Setup relationships with Mongoose-compatible aliases
Application.belongsTo(User, { foreignKey: "userId", as: "userIdPopulated" });
Application.belongsTo(Job, { foreignKey: "jobId", as: "jobIdPopulated" });

// Compatibility structures
Application.prototype.toObject = function() {
  const values = { ...this.get() };
  values._id = values.id;
  if (values.jobIdPopulated) {
    values.jobId = values.jobIdPopulated;
    delete values.jobIdPopulated;
  }
  if (values.userIdPopulated) {
    values.userId = values.userIdPopulated;
    delete values.userIdPopulated;
  }
  return values;
};

Application.prototype.toJSON = function() {
  return this.toObject();
};

Object.defineProperty(Application.prototype, "_id", {
  get() {
    return this.id;
  }
});

export default Application;
