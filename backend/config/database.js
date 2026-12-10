// este es el codigo de conneccion


const mongoose = require("mongoose");

const conectarDB = async () => {
    try {
        await mongoose.connect(
            "mongodb://127.0.0.1:27017/sistema_pedidos"
        );

        console.log("MongoDB conectado correctamente");
    } catch (error) {
        console.error("Error al conectar con MongoDB:", error.message);
        process.exit(1);
    }
};

module.exports = conectarDB;
