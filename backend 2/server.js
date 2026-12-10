//Luis Angel Pimentel Clase 2024-2573
const express = require("express");
const conectarDB = require("./config/database");
const pedidoRoutes = require("./routers/pedidoRoutes");

const app = express();

// Permitir comunicación con el frontend
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

// Recibir datos JSON
app.use(express.json());

// Registrar rutas de pedidos
app.use("/pedidos", pedidoRoutes);

const iniciarServidor = async () => {
    await conectarDB();

    app.listen(3000, () => {
        console.log("Servidor funcionando en http://localhost:3000");
    });
};

iniciarServidor();