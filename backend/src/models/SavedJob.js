import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";
import User from "./User.js";
import Job from "./Job.js";

const SavedJob = sequelize.define("SavedJob", {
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
  savedAt: {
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

// Relationships
SavedJob.belongsTo(User, { foreignKey: "userId", as: "userIdPopulated" });
SavedJob.belongsTo(Job, { foreignKey: "jobId", as: "jobIdPopulated" });

SavedJob.prototype.toObject = function() {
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

SavedJob.prototype.toJSON = function() {
  return this.toObject();
};

Object.defineProperty(SavedJob.prototype, "_id", {
  get() {
    return this.id;
  }
});

export default SavedJob;
