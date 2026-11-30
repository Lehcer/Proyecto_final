
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { pool } from "./infrastructure/database/mysql";
import authRoutes from "./presentation/routes/authRoutes";
import livenessRoutes from "./presentation/routes/livenessRoutes";
import censoRoutes from "./presentation/routes/censoRoutes";
import locationRoutes from "./presentation/routes/locationRoutes";


dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json({ limit: "3mb" }));

app.get("/", (_req, res) => {
    res.status(200).json({
        standardResponse: {
            httpCode: 200,
            message: "ok"
        },
        body: {
            service: "Proyecto Final API"
        }
    });
});

// Rutas de autenticación y perfil
app.use("/api/auth", authRoutes);

// Nueva ruta de Face Liveness
app.use("/api/liveness", livenessRoutes);

// Rutas de censos
app.use("/api/censos", censoRoutes);

// Rutas de GeoTracker
app.use("/api/locations", locationRoutes);

async function startServer() {
    try {
        const connection = await pool.getConnection();
        console.log("✅ Conexión con MySQL correcta");
        connection.release();

        app.listen(PORT, () => {
            console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("❌ No se pudo conectar a MySQL");
        console.error(error);
        process.exit(1);
    }
}

startServer();
