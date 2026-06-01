import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

let isCloudinaryConfigured = false;

if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  isCloudinaryConfigured = true;
  console.log("[STORAGE] Cloudinary storage service configured successfully");
} else {
  console.warn(
    "[STORAGE] Cloudinary keys are missing in .env. Falling back to local disk storage."
  );
}

export const getCloudinaryStatus = () => isCloudinaryConfigured;
export default cloudinary;
