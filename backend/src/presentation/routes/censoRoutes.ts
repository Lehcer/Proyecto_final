import { Router } from "express";
import { CensoController } from "../controllers/CensoController";
import { verificarToken } from "../middleware/authMiddleware";

const router = Router();
const controller = new CensoController();

router.post("/", verificarToken, controller.registrar);
router.get("/", verificarToken, controller.listar);

export default router;
