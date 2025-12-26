// src/pages/Liveness.jsx
import { lazy, Suspense, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "@aws-amplify/ui-react/styles.css";
import {
  startLivenessSession,
  verifyUserIdentity,
} from "../services/biometric.service";

// Importamos el componente lazy
const FaceLivenessDetector = lazy(() =>
  import("@aws-amplify/ui-react-liveness").then((m) => ({
    default: m.FaceLivenessDetector,
  }))
);

// 1. DICCIONARIO DE TEXTOS (Español)
const spanishDisplayText = {
  instructionsHeaderText: "Verificación de persona real",
  instructionsExplanationText:
    "Coloca tu rostro dentro del óvalo y sigue las instrucciones.",
  photosensitivityWarningHeadingText: "Advertencia de fotosensibilidad",
  photosensitivityWarningBodyText:
    "Esta verificación utiliza luces de colores intermitentes.",
  goodFitCaptionText: "¡Perfecto!",
  tooFarCaptionText: "Acércate un poco",
  tooCloseCaptionText: "Aléjate un poco",
  hintMoveFaceFrontOfCameraText: "Colócate frente a la cámara",
  hintTooManyFacesText: "Debe haber solo una persona",
  hintFaceOffCenterText: "Centra tu rostro",
  hintMoveFaceToLeftText: "Mueve tu cara a la izquierda",
  hintMoveFaceToRightText: "Mueve tu cara a la derecha",
  hintMoveFaceUpText: "Mueve tu cara hacia arriba",
  hintMoveFaceDownText: "Mueve tu cara hacia abajo",
  errorLabelText: "Error",
  connectionTimeoutHeaderText: "Tiempo de espera agotado",
  connectionTimeoutMessageText: "La conexión es lenta. Intenta nuevamente.",
};

export default function Liveness() {
  const [sessionId, setSessionId] = useState(null);
  const [dniImage, setDniImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    startLivenessSession()
      .then((data) => setSessionId(data.sessionId))
      .catch((err) => {
        console.error("Error iniciando sesión biométrica:", err);
        setSessionId(null);
      });
  }, []);

  const handleVerify = async () => {
    if (!sessionId) return;
    if (!dniImage) {
      alert("Por favor sube una foto del DNI primero");
      return;
    }

    try {
      setLoading(true);
      const result = await verifyUserIdentity(sessionId, dniImage);
      navigate("/result", { state: result });
    } catch (err) {
      console.error("Error verificando identidad:", err);
      navigate("/result", {
        state: {
          verified: false,
          details: err.message || "Error durante la verificación",
        },
      });
    } finally {
      setLoading(false);
    }
  };

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-gray-400">
        Iniciando sesión biométrica...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-full max-w-md">
        <h2 className="text-white text-lg mb-4 text-center">
          Paso 1: Sube tu DNI
        </h2>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setDniImage(e.target.files[0])}
          className="mb-6 block w-full text-sm text-gray-400
            file:mr-4 file:py-2 file:px-4
            file:rounded-full file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-600 file:text-white
            hover:file:bg-blue-700"
        />

        {dniImage ? (
          <>
            <h2 className="text-white text-lg mb-2 text-center">
              Paso 2: Verifica tu rostro
            </h2>
            <div className="relative h-96 overflow-auto rounded-lg border border-gray-600">
              <div className="absolute top-0 left-0 w-full z-10 text-center">
                <p className="bg-gray-900/80 text-white text-sm py-2 px-3">
                  Colocá tu rostro dentro del óvalo y seguí las instrucciones
                </p>
              </div>
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center text-gray-400">
                    Cargando componente...
                  </div>
                }
              >
                {!loading && (
                  /* Envolvemos SOLAMENTE el detector con el ThemeProvider */
                  <FaceLivenessDetector
                    sessionId={sessionId}
                    region="us-east-1"
                    onAnalysisComplete={handleVerify}
                    onError={(err) => console.error("Error en Liveness:", err)}
                    displayText={spanishDisplayText} // <--- AQUI VAN LOS TEXTOS
                    disableInstructionScreen={false} // true si quieres saltar las instrucciones iniciales
                  />
                )}
              </Suspense>
            </div>
          </>
        ) : (
          <div className="text-yellow-500 text-center p-4 border border-yellow-500/30 rounded bg-yellow-500/10">
            ⚠️ Carga la foto del DNI para activar la cámara.
          </div>
        )}

        {loading && (
          <p className="text-blue-400 text-center mt-4 animate-pulse">
            Validando identidad... por favor espere.
          </p>
        )}
      </div>
    </div>
  );
}
