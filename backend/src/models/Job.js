import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Job = sequelize.define("Job", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Job title is required" }
    }
  },
  company: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Company name is required" }
    }
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Job location is required" }
    }
  },
  type: {
    type: DataTypes.ENUM("Full-time", "Part-time", "Contract", "Internship"),
    defaultValue: "Full-time"
  },
  salary: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Salary details are required" }
    }
  },
  skills: {
    type: DataTypes.JSON,
    allowNull: false,
    validate: {
      notNull: { msg: "Required skills list is required" }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Job description is required" }
    }
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Job category is required" }
    }
  },
  experienceRequired: {
    type: DataTypes.STRING,
    defaultValue: "0-2 years"
  }
});

Job.prototype.toObject = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

Job.prototype.toJSON = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

Object.defineProperty(Job.prototype, "_id", {
  get() {
    return this.id;
  }
});

export default Job;
