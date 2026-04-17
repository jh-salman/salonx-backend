import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env.js";

const configured =
  Boolean(env.CLOUDINARY_CLOUD_NAME) && Boolean(env.CLOUDINARY_API_KEY) && Boolean(env.CLOUDINARY_API_SECRET);

if (configured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function assertCloudinaryConfigured() {
  if (!configured) {
    throw new Error("Cloudinary is not configured (missing CLOUDINARY_* env vars)");
  }
}

export { cloudinary };

