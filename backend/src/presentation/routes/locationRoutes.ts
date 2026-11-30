import { Router } from "express";
import { LocationController } from "../controllers/LocationController";
import { verificarToken } from "../middleware/authMiddleware";

const router = Router();
const controller = new LocationController();

router.post("/", verificarToken, controller.registrar);
router.get("/", verificarToken, controller.listar);

export default router;
