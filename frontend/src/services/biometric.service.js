// services/biometric.service.js

export const startLivenessSession = async () => {
  const res = await fetch("/api/biometric/start");
  if (!res.ok) throw new Error("Failed to start liveness session");
  return res.json();
};

export const verifyUserIdentity = async (sessionId, dniImage) => {
  const formData = new FormData();
  formData.append("sessionId", sessionId);
  formData.append("dniImage", dniImage);
  const res = await fetch("/api/biometric/verify", {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    // Intentamos leer el mensaje de error del backend si existe
    const errorData = await res.json().catch(() => ({}));
    console.log("Error data from verifyUserIdentity:", errorData);
    throw new Error(
      errorData.error + " " + errorData.message || "Verification failed"
    );
  }
  return res.json();
};
