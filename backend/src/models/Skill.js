import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Skill = sequelize.define("Skill", {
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
      notEmpty: { msg: "Skill name is required" }
    }
  },
  category: {
    type: DataTypes.ENUM("Technical", "Non-Technical"),
    allowNull: false
  },
  icon: {
    type: DataTypes.STRING,
    defaultValue: ""
  },
  roles: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  demand: {
    type: DataTypes.INTEGER,
    defaultValue: 50,
    validate: {
      min: 0,
      max: 100
    }
  }
});

Skill.prototype.toObject = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

Skill.prototype.toJSON = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

Object.defineProperty(Skill.prototype, "_id", {
  get() {
    return this.id;
  }
});

export default Skill;
