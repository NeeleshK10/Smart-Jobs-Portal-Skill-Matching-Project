import { DataTypes } from "sequelize";
import { sequelize } from "../config/db.js";

const Resume = sequelize.define("Resume", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  resumeUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileType: {
    type: DataTypes.STRING,
    allowNull: false
  },

  // ===== Identity (extracted dynamically from resume) =====
  extractedName: {
    type: DataTypes.STRING,
    defaultValue: ""
  },
  extractedEmail: {
    type: DataTypes.STRING,
    defaultValue: ""
  },
  extractedPhone: {
    type: DataTypes.STRING,
    defaultValue: ""
  },
  github: {
    type: DataTypes.STRING,
    defaultValue: ""
  },
  linkedin: {
    type: DataTypes.STRING,
    defaultValue: ""
  },

  extractedText: {
    type: DataTypes.TEXT("long"),
    defaultValue: ""
  },
  extractedSkills: {
    type: DataTypes.JSON,
    defaultValue: []
  },

  education: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  experience: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  projects: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  certifications: {
    type: DataTypes.JSON,
    defaultValue: []
  },

  atsScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  resumeScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  keywordScore: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  missingSkills: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  recommendations: {
    type: DataTypes.JSON,
    defaultValue: []
  },

  atsReport: {
    type: DataTypes.JSON,
    defaultValue: {}
  }
});

Resume.prototype.toObject = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

Resume.prototype.toJSON = function() {
  const values = { ...this.get() };
  values._id = values.id;
  return values;
};

Object.defineProperty(Resume.prototype, "_id", {
  get() {
    return this.id;
  }
});

export default Resume;
