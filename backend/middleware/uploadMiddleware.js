// C:\Users\hp\Desktop\project_management\backend\middleware\uploadMiddleware.js
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// Ensure base uploads folder exists
// const baseUploadDir = "uploads";

// const baseUploadDir = path.resolve("uploads");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const baseUploadDir = path.join(__dirname, "..", "uploads");

let cachedDateFolder = "";
let cachedFullPath = "";

if (!fs.existsSync(baseUploadDir)) {
  fs.mkdirSync(baseUploadDir);
}

// Helper → DD-MM-YYYY
const getTodayFolder = () => {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();
  return `${day}-${month}-${year}`;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const today = getTodayFolder();

    if (cachedDateFolder !== today) {
      cachedDateFolder = today;
      cachedFullPath = path.join(baseUploadDir, today);

      fs.mkdir(cachedFullPath, { recursive: true }, (err) => {
        if (err) return cb(err);

        cb(null, cachedFullPath);
      });

      return;
    }

    cb(null, cachedFullPath);
  },

  filename: (req, file, cb) => {
    // Use original filename
    // Replace unsafe characters for Windows + IIS safety
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");

    cb(null, safeName);
  },
});

const fileFilter = (req, file, cb) => {
  // Allow everything for now
  // Later you can restrict if needed
  cb(null, true);
};

// 🔹 5 GB upload limit
const MAX_UPLOAD_SIZE = 5 * 1024 * 1024 * 1024; // 5 GB

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    files: 20, // ✅ unchanged
    fileSize: MAX_UPLOAD_SIZE, // ✅ upgraded (was 25 MB)
  },
});
