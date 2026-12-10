
const mongoose = require("mongoose");
const Pedido = require("./models/Pedido");

async function probarPedido() {
    try {
        await mongoose.connect(
            "mongodb://127.0.0.1:27017/sistema_pedidos"
        );

        console.log("MongoDB conectado");

        const pedido = new Pedido({
            usuario: new mongoose.Types.ObjectId(),

            productos: [
                {
                    producto: new mongoose.Types.ObjectId(),
                    nombreProducto: "Laptop Lenovo",
                    cantidad: 1,
                    precioUnitario: 45000
                },
                {
                    producto: new mongoose.Types.ObjectId(),
                    nombreProducto: "Audifonos Logitech",
                    cantidad: 2,
                    precioUnitario: 3000
                }
            ],

            direccionEntrega: "Santo Domingo",
            metodoPago: "Transferencia"
        });

        await pedido.save();

        console.log("Pedido guardado correctamente");
        console.log("ID:", pedido._id);
        console.log("Total:", pedido.total);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

probarPedido();
