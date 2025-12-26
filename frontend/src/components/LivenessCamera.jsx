import { lazy, Suspense } from "react";
import "@aws-amplify/ui-react/styles.css";

const FaceLivenessDetector = lazy(() =>
  import("@aws-amplify/ui-react-liveness").then((m) => ({
    default: m.FaceLivenessDetector,
  }))
);

export default function LivenessCamera({ sessionId, onComplete }) {
  return (
    <div className="relative h-96 min-h-screen rounded-lg overflow-hidden border border-gray-600">
      {/* Overlay propio */}
      <div className="absolute top-0 left-0 w-full z-10 text-center">
        <p className="bg-gray-900/80 text-white text-sm py-2 px-3">
          Colocá tu rostro dentro del óvalo y seguí los movimientos
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center text-gray-400">
            Cargando cámara…
          </div>
        }
      >
        <FaceLivenessDetector
          sessionId={sessionId}
          region="us-east-1"
          disableInstructionScreen={true}
          onAnalysisComplete={onComplete}
          onError={(err) => console.error("Liveness error:", err)}
        />
      </Suspense>
    </div>
  );
}
