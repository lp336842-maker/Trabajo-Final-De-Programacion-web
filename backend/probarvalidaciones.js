
const mongoose = require("mongoose");
const Pedido = require("./models/Pedido");

const usuarioId = new mongoose.Types.ObjectId();
const productoId = new mongoose.Types.ObjectId();

async function probarValidaciones() {

    const pruebas = [
        {
            nombre: "Pedido sin productos",
            datos: {
                usuario: usuarioId,
                productos: []
            }
        },
        {
            nombre: "Cantidad igual a cero",
            datos: {
                usuario: usuarioId,
                productos: [{
                    producto: productoId,
                    nombreProducto: "Laptop",
                    cantidad: 0,
                    precioUnitario: 45000
                }]
            }
        },
        {
            nombre: "Cantidad decimal",
            datos: {
                usuario: usuarioId,
                productos: [{
                    producto: productoId,
                    nombreProducto: "Laptop",
                    cantidad: 1.5,
                    precioUnitario: 45000
                }]
            }
        },
        {
            nombre: "Estado no permitido",
            datos: {
                usuario: usuarioId,
                productos: [{
                    producto: productoId,
                    nombreProducto: "Laptop",
                    cantidad: 1,
                    precioUnitario: 45000
                }],
                estado: "invalido"
            }
        }
    ];

    for (const prueba of pruebas) {
        const pedido = new Pedido(prueba.datos);

        try {
            await pedido.validate();
            console.log("NO SE RECHAZÓ:", prueba.nombre);
        } catch (error) {
            console.log("RECHAZADO CORRECTAMENTE:", prueba.nombre);
        }
    }
}

probarValidaciones();
