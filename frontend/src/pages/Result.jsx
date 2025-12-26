// src/pages/Result.jsx
import { useLocation, useNavigate } from "react-router-dom";

export default function Result() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-gray-400">
        No hay resultados para mostrar
      </div>
    );
  }

  const { verified, livenessScore, faceMatchScore, dni, faceB64 } = state;

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="bg-gray-800 p-8 rounded-xl border border-gray-700 w-full max-w-md text-center">
        {faceB64 && (
          <>
            <h2 className="text-3xl font-bold text-white">Cara capturada</h2>

            <img
              src={`data:image/jpeg;base64,${faceB64}`}
              alt="Rostro extraído del DNI"
              className="mx-auto mb-4 aspect-square border-4 border-gray-600"
            />
          </>
        )}

        <h1
          className={`text-3xl font-bold mb-4 ${
            verified ? "text-emerald-400" : "text-red-400"
          }`}
        >
          {verified ? "Identidad verificada ✅" : "Verificación fallida ❌"}
        </h1>

        <div className="space-y-2 text-gray-300">
          <p>
            <span className="font-medium text-gray-50">
              Porcentaje de que sea humano real:
            </span>{" "}
            {livenessScore ?? "-"}%
          </p>

          <p>
            <span className="font-medium text-gray-50">
              Porcentaje de coincidencia facial:
            </span>{" "}
            {faceMatchScore ?? "-"}%
          </p>

          <p className="text-xl text-gray-400 mt-2">dni n°: {dni}</p>
        </div>

        <button
          onClick={() => navigate("/")}
          className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded transition-colors"
        >
          Volver al inicio
        </button>
      </div>
    </div>
  );
}
