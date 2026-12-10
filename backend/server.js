//Luis Angel Pimentel 2024-2573
const express = require("express");
const conectarDB = require("./config/database");

const app = express();

app.use(express.json());

const iniciarServidor = async () => {
    await conectarDB();

    app.listen(3000, () => {
        console.log("Servidor funcionando en http://localhost:3000");
    });
};

iniciarServidor();