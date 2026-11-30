
import { Router } from "express";
import { LoginUser } from "../../application/usecases/LoginUser";
import { RegisterUser } from "../../application/usecases/RegisterUser";
import { MySqlUserRepository } from "../../infrastructure/repositories/MySqlUserRepository";
import { AuthController } from "../controllers/AuthController";
import { ProfileController } from "../controllers/ProfileController";
import { verificarToken } from "../middleware/authMiddleware";

const router = Router();

const userRepository = new MySqlUserRepository();

const registerUser = new RegisterUser(userRepository);
const loginUser = new LoginUser(userRepository);

const authController = new AuthController(
    registerUser,
    loginUser
);

const profileController = new ProfileController();

router.post("/register", authController.register);
router.post("/login", authController.login);

router.put(
    "/profile/photo",
    verificarToken,
    profileController.guardarFoto
);

router.get(
    "/profile/photo",
    verificarToken,
    profileController.obtenerFoto
);

export default router;
