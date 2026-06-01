import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Company = sequelize.define("Company", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: { msg: "Company name is required" }
    }
  },
  logo: {
    type: DataTypes.STRING,
    defaultValue: ""
  },
  location: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Company location is required" }
    }
  },
  openJobs: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  type: {
    type: DataTypes.ENUM("IT", "Non-IT"),
    allowNull: false
  },
  industry: {
    type: DataTypes.STRING,
    defaultValue: ""
  }
});

Company.prototype.toObject = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

Company.prototype.toJSON = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

Object.defineProperty(Company.prototype, "_id", {
  get() {
    return this.id;
  }
});

export default Company;
