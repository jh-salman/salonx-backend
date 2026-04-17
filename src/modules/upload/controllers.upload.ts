import type { Request, Response } from "express";
import { HttpError } from "../../middleware/http-error.js";
import { assertCloudinaryConfigured, cloudinary } from "../../lib/cloudinary.js";
import { env } from "../../config/env.js";

function uploadBufferToCloudinary(input: { buffer: Buffer; filename?: string; mimetype?: string; folder: string }) {
  assertCloudinaryConfigured();

  return new Promise<{
    secure_url: string;
    public_id: string;
    resource_type: string;
    bytes: number;
    width?: number;
    height?: number;
    format?: string;
  }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: input.folder,
        resource_type: "image",
        filename_override: input.filename,
        use_filename: true,
        unique_filename: true,
      },
      (err, result) => {
        if (err) return reject(err);
        if (!result) return reject(new Error("Cloudinary upload failed"));
        resolve(result as any);
      },
    );

    stream.end(input.buffer);
  });
}

export const uploadController = {
  async uploadImage(req: Request, res: Response) {
    const file = req.file as Express.Multer.File | undefined;
    if (!file) {
      throw new HttpError(400, "VALIDATION_ERROR", "Missing file (field name must be `file`)");
    }

    if (!file.buffer || !(file.buffer instanceof Buffer)) {
      throw new HttpError(400, "VALIDATION_ERROR", "Invalid upload (buffer missing)");
    }

    const folder = env.CLOUDINARY_FOLDER || "salonx";
    const uploaded = await uploadBufferToCloudinary({
      buffer: file.buffer,
      filename: file.originalname,
      mimetype: file.mimetype,
      folder,
    });

    res.status(201).json({
      data: {
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        mime: file.mimetype,
        size: file.size,
        originalName: file.originalname,
      },
    });
  },
};

