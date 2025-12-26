import * as biometricService from "../services/biometric.service.js";

// Controlador para crear una nueva sesión de liveness.
const startLivenessSession = async (req, res) => {
  try {
    const sessionId = await biometricService.createSession();
    res.json({ sessionId });
  } catch (error) {
    console.error("Error en startLivenessSession:", error);
    res.status(500).json({ error: "Error to init liveness session" });
  }
};

const verifyUserIdentity = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ error: "Missing sessionId" });
    }

    if (!req.file) {
      return res.status(400).json({ error: "Missing dniImage" });
    }
    console.log(req.file?.buffer);
    const dniImage_buffer = req.file?.buffer;

    const result = await biometricService.verifyIdentity(
      sessionId,
      dniImage_buffer
    );
    console.log(result);
    res.json({ ...result, OK: true });
  } catch (error) {
    console.error("Error en verifiyUserIdentity:", error);
    if (error.message === "LIVENESS_CONFIDENCE_LOW") {
      return res.status(400).json({ error: "Liveness confidence too low" });
    }
    res.status(500).json({ error: "Error to verify user identity" });
  }
};

export { startLivenessSession, verifyUserIdentity };
