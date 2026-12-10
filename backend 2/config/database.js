// Luis Angel Pimentel Clase 2024-2573

require("dotenv").config();

const mongoose = require("mongoose");

const conectarDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB Atlas conectado correctamente");
    } catch (error) {
        console.error("Error de conexión:", error.message);
        process.exit(1);
    }
};

module.exports = conectarDB;

