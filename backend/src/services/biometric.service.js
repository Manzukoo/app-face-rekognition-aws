import { rekognitionClient, textractClient } from "../config/aws.config.js";
import {
  CreateFaceLivenessSessionCommand,
  GetFaceLivenessSessionResultsCommand,
  CompareFacesCommand,
} from "@aws-sdk/client-rekognition";
import { DetectDocumentTextCommand } from "@aws-sdk/client-textract";
import sharp from "sharp";

// Umbrales de confianza para liveness y comparación de caras.
const LIVENESS_THRESHOLD = 70;
const FACE_MATCH_THRESHOLD = 90;

// Función auxiliar para extraer datos del DNI usando Textract.
const parseDNIData = (textLines) => {
  // Unimos todo el texto encontrado para buscar patrones
  const fullText = textLines.map((line) => line.Text).join(" ");

  // Buscar numero de DNI (Ej: 30.123.456 o 30123456)
  // Busca 7 u 8 dígitos seguidos, con o sin puntos
  const dniRegex = /\b\d{1,2}\.?\d{3}\.?\d{3}\b/g;
  const foundDNI = fullText.match(dniRegex);

  return {
    rawText: textLines.map((l) => l.Text), // Todo el texto por si acaso
    posibleDNI: foundDNI ? foundDNI[0] : null,
  };
};

// Crea una nueva sesión de liveness.
// Esto devuelve un SessionId que se usará para verificar la liveness del cliente.
const createSession = async () => {
  const { SessionId } = await rekognitionClient.send(
    new CreateFaceLivenessSessionCommand({})
  );

  if (!SessionId) throw new Error("SESSION_NOT_CREATED");

  return SessionId;
};

// obtiene y valida el resultado del liveness.
const getLivenessResult = async (sessionId) => {
  // Obtiene los resultados de la sesión de liveness
  try {
    const res = await rekognitionClient.send(
      new GetFaceLivenessSessionResultsCommand({ SessionId: sessionId })
    );

    if (res.Status !== "SUCCEEDED") {
      throw new Error(`LIVENESS_${res.Status}`);
    }

    // Extrae la confianza (confidence), que es un valor entre 0 y 100,
    // siendo 0 no humano real y 100 humano real.
    const confidence = res.Confidence || 0;

    // Determina si es un humano real basado en un umbral de confianza.
    const isLive = confidence > LIVENESS_THRESHOLD;
    console.log(confidence);
    // Si no es un humano real, lanza un error.
    if (!isLive) {
      throw new Error("LIVENESS_CONFIDENCE_LOW");
    }

    // Verifica que exista una imagen de referencia.
    if (!res?.ReferenceImage || !res?.ReferenceImage?.Bytes) {
      throw new Error("LIVENESS_REFERENCE_IMAGE_MISSING");
    }

    return res;
  } catch (error) {
    console.log("Error fetching liveness results:", error);
    throw error;
  }
};

// Compara la imagen del DNI con el rostro detectado en liveness
const compareDniFace = async (dniBuffer, livenessImage) => {
  // Obtiene la imagen del liveness y la compara con el DNI.
  const { FaceMatches } = await rekognitionClient.send(
    new CompareFacesCommand({
      SourceImage: { Bytes: dniBuffer },
      TargetImage: { Bytes: livenessImage },
    })
  );

  // Extrae, si hay, la similitud de la comparación.
  const match = FaceMatches?.[0];
  const similarity = match?.Similarity ?? 0;

  // Devuelve la similitud si supera el umbral, de lo contrario devuelve 0.
  if (similarity >= FACE_MATCH_THRESHOLD)
    return { similarity, box: match.Face.BoundingBox };
  else return { similarity: 0, box: null };
};

const readDniText = async (dniBuffer, match) => {
  if (!match) return null;
  const { Blocks } = await textractClient.send(
    new DetectDocumentTextCommand({
      Document: { Bytes: dniBuffer },
    })
  );

  const textLines = Blocks.filter((b) => b.BlockType === "LINE");
  return parseDNIData(textLines);
};

const verifyIdentity = async (sessionId, dniBuffer) => {
  const liveness = await getLivenessResult(sessionId);
  console.log("Liveness confidence:", liveness.Confidence);
  console.log("Liveness details:", liveness);
  const { similarity, box: faceBox } = await compareDniFace(
    dniBuffer,
    liveness.ReferenceImage.Bytes
  );

  console.log("Face similarity:", similarity);

  const image = sharp(liveness.ReferenceImage.Bytes.buffer);
  const metadata = await image.metadata();
  let faceB64 = null;
  if (faceBox) {
    // Recortar la imagen del DNI para obtener solo el rostro.
    /*width*/ const w = faceBox.Width * metadata.width;
    /*height*/ const h = faceBox.Height * metadata.height;
    /*left*/ const l = faceBox.Left * metadata.width;
    /*top*/ const t = faceBox.Top * metadata.height;

    faceB64 = await image
      .extract({
        width: Math.floor(w),
        height: Math.floor(h),
        left: Math.floor(l),
        top: Math.floor(t),
      })
      .toBuffer();

    faceB64 = faceB64.toString("base64");
  }

  const ocrData = await readDniText(dniBuffer, similarity);

  return {
    verified: similarity > 0,
    livenessScore: liveness.Confidence,
    faceMatchScore: similarity,
    dni: ocrData?.posibleDNI,
    faceB64,
  };
};

export { createSession, verifyIdentity };
