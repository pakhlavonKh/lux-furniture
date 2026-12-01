// backend/src/routes/upload.routes.js
import express from "express";
import upload from "../middleware/upload.js";
import { uploadImages } from "../controllers/upload.controller.js";
import { authenticate_token, authorize_admin } from "../middleware/auth.js";

const router = express.Router();

// Only admins may write files to the server (it used to be open to anyone).
router.post("/", authenticate_token, authorize_admin, upload.array("images"), uploadImages);

export default router;
