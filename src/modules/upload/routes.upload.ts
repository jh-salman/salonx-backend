import { Router } from "express";
import multer from "multer";
import { asyncHandler } from "../../middleware/async-handler.js";
import { uploadController } from "./controllers.upload.js";

export const uploadRoutes = Router();

const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  if (typeof file.mimetype === "string" && file.mimetype.startsWith("image/")) {
    cb(null, true);
    return;
  }
  cb(new Error("Only image uploads are allowed"));
};

const uploader = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 6 * 1024 * 1024 }, // 6MB
});

uploadRoutes.post("/", uploader.single("file"), asyncHandler(uploadController.uploadImage));

