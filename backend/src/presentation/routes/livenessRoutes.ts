import { Router } from "express";
import { CreateLivenessSession } from "../../application/usecases/CreateLivenessSession";
import { RekognitionService } from "../../infrastructure/services/RekognitionService";
import { LivenessController } from "../controllers/LivenessController";
import { FaceComparisonController } from "../controllers/FaceComparisonController";
import { verificarToken } from "../middleware/authMiddleware";

const router = Router();

const service = new RekognitionService();
const useCase = new CreateLivenessSession(service);
const controller = new LivenessController(useCase, service);

const comparisonController = new FaceComparisonController();

router.post(
    "/session",
    verificarToken,
    controller.crearSesion
);

router.get(
    "/session/:sessionId/results",
    verificarToken,
    controller.obtenerResultado
);

router.get(
    "/credentials",
    verificarToken,
    controller.obtenerTokenCognito
);

router.get(
    "/temporary-credentials",
    verificarToken,
    controller.obtenerCredencialesTemporales
);

router.post(
    "/compare",
    verificarToken,
    comparisonController.comparar
);

export default router;
