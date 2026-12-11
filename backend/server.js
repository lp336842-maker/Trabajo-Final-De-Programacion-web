require("dotenv").config();
const path = require("path");
const express = require("express");
const conectarDB = require("./config/database");
const pedidoRoutes = require("./routers/pedidoRoutes");
const authRoutes = require("./routers/authRoutes");

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization, x-admin-key");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

app.use(express.json());

app.use("/pedidos", pedidoRoutes);
app.use("/auth", authRoutes);
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use((req, res) => {
    res.status(404).json({ mensaje: "Ruta no encontrada" });
});

app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ mensaje: "El cuerpo de la peticion no es un JSON valido" });
    }

    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
});

const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PUERTO, () => {
        console.log("Nexatech funcionando en http://localhost:" + PUERTO);
    });
};

if (require.main === module) {
    iniciarServidor();
}

module.exports = app;
