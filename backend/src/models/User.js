import { DataTypes } from "sequelize";
import bcrypt from "bcryptjs";
import { sequelize } from "../config/db.js";

const User = sequelize.define("User", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Name is required" }
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: { msg: "Please enter a valid email address" },
      notEmpty: { msg: "Email is required" }
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "Password is required" },
      len: {
        args: [6, 100],
        msg: "Password must be at least 6 characters long"
      }
    }
  },
  role: {
    type: DataTypes.ENUM("User", "Recruiter", "Admin"),
    defaultValue: "User"
  },
  profileImage: {
    type: DataTypes.STRING,
    defaultValue: ""
  }
}, {
  hooks: {
    beforeSave: async (user) => {
      if (user.changed("password")) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

// Instance method to compare entered password against hash
User.prototype.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Compatibility hook for Mongoose toObject()/toJSON() structure
User.prototype.toObject = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

User.prototype.toJSON = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

// Add getter for _id to emulate Mongoose
Object.defineProperty(User.prototype, "_id", {
  get() {
    return this.id;
  }
});

export default User;
