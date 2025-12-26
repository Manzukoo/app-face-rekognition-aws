import { Router } from "express";
import {
  startLivenessSession,
  verifyUserIdentity,
} from "../controllers/biometric.controller.js";
import multer from "multer";
const router = Router();

const upload = multer({
  limits: {
    fileSize: 5 * 1024 * 1024, // Limite de 5MB
  },
  fileFilter(req, file, cb) {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("ONLY_IMAGE_FILES_ALLOWED"));
    }
    cb(null, true);
  },
});
// Rutas para la verificación biométrica

router.get("/start", startLivenessSession);

router.post("/verify", upload.single("dniImage"), verifyUserIdentity);

export default router;
