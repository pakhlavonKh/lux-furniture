// backend/src/controllers/upload.controller.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import { ALLOWED_IMAGE_TYPES } from "../middleware/upload.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create uploads directory if it doesn't exist
const uploadsDir = path.resolve(__dirname, "../../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

export const uploadImages = async (req, res) => {
  try {
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No files uploaded",
      });
    }

    const results = files.map((file) => {
      // The extension comes from the validated MIME type, never from the client's file name.
      const uniqueName = `${uuidv4()}-${Date.now()}${ALLOWED_IMAGE_TYPES[file.mimetype]}`;
      const filePath = path.join(uploadsDir, uniqueName);

      // Save file to disk
      fs.writeFileSync(filePath, file.buffer);

      // Return file info
      return {
        url: `/uploads/${uniqueName}`,
        public_id: uniqueName,
        originalName: file.originalname,
        size: file.size,
      };
    });

    res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error("Upload error:", error);

    res.status(500).json({
      success: false,
      message: "Upload failed",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};