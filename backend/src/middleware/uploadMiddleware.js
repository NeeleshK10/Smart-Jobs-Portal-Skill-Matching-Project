import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads folder exists locally
const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate secure unique name: user_id + timestamp + original_extension
    const userId = req.user ? req.user._id : "guest";
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `resume-${userId}-${uniqueSuffix}${ext}`);
  }
});

// File Filter Validation
const fileFilter = (req, file, cb) => {
  const allowedExtensions = /pdf|docx/i;
  const extname = allowedExtensions.test(path.extname(file.originalname));
  const mimetype = file.mimetype === "application/pdf" || 
                   file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

  if (extname && mimetype) {
    return cb(null, true);
  }
  
  cb(new Error("Upload failed. Only PDF and DOCX formats are supported."));
};

// Multer Instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB Max File Size
  },
  fileFilter: fileFilter
});

// Middleware Wrapper to handle Multer specific limits errors gracefully
export const uploadResumeFile = (req, res, next) => {
  const uploadSingle = upload.single("resume");
  
  uploadSingle(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            success: false,
            message: "File is too large. Maximum size allowed is 10MB.",
            error: err
          });
        }
      }
      return res.status(400).json({
        success: false,
        message: err.message || "File upload failed.",
        error: err
      });
    }
    next();
  });
};
