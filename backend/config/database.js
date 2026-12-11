require("dotenv").config();
const mongoose = require("mongoose");

const conectarDB = async () => {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        console.error("Falta MONGODB_URI en el archivo .env");
        process.exit(1);
    }

    try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
        console.log("MongoDB Atlas conectado correctamente");
    } catch (error) {
        console.error("Error de conexion con Atlas:", error.message);
        process.exit(1);
    }
};

module.exports = conectarDB;
