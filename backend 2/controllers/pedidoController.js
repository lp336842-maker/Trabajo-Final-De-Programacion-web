//Luis Angel Pimentel 2024-2573
const mongoose = require("mongoose");
const Pedido = require("../models/pedido");

// Catalogo ficticio para las pruebas
const productosPrueba = {
    "650000000000000000000001": {
        nombre: "Laptop Lenovo",
        precio: 45000,
        stock: 10
    },
    "650000000000000000000002": {
        nombre: "Audifonos Logitech",
        precio: 3000,
        stock: 15
    },
    "650000000000000000000003": {
        nombre: "Mouse inalambrico",
        precio: 850,
        stock: 20
    }
};

const crearPedido = async (req, res) => {
    try {
        const { usuarioId, productos } = req.body;

        // Validar usuario
        if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
            return res.status(400).json({
                mensaje: "El ID del usuario no es valido"
            });
        }

        // Validar que existan productos
        if (!Array.isArray(productos) || productos.length === 0) {
            return res.status(400).json({
                mensaje: "El pedido debe contener productos"
            });
        }

        const productosPedido = [];
        const cantidadesSolicitadas = {};

        // Comprobar productos y cantidades
        for (const item of productos) {
            const producto = productosPrueba[item.productoId];

            if (!producto) {
                return res.status(400).json({
                    mensaje: "Producto no encontrado: " + item.productoId
                });
            }

            if (!Number.isInteger(item.cantidad) || item.cantidad < 1) {
                return res.status(400).json({
                    mensaje: "La cantidad debe ser un entero mayor que cero"
                });
            }

            // Acumular cantidades por producto
            cantidadesSolicitadas[item.productoId] =
                (cantidadesSolicitadas[item.productoId] || 0) + item.cantidad;

            productosPedido.push({
                producto: new mongoose.Types.ObjectId(item.productoId),
                nombre: producto.nombre,
                cantidad: item.cantidad,
                precio: producto.precio
            });
        }

        // Comprobar que haya stock suficiente
        for (const productoId in cantidadesSolicitadas) {
            const producto = productosPrueba[productoId];
            const cantidad = cantidadesSolicitadas[productoId];

            if (cantidad > producto.stock) {
                return res.status(400).json({
                    mensaje: "Stock insuficiente para " + producto.nombre,
                    stockDisponible: producto.stock,
                    cantidadSolicitada: cantidad
                });
            }
        }

        // Crear y guardar el pedido
        const pedido = new Pedido({
            usuario: usuarioId,
            items: productosPedido
        });

        await pedido.save();

        // Descontar stock despues de guardar correctamente
        for (const productoId in cantidadesSolicitadas) {
            productosPrueba[productoId].stock -=
                cantidadesSolicitadas[productoId];
        }

        return res.status(201).json({
            mensaje: "Pedido creado correctamente",
            pedido,
            inventarioActualizado: Object.keys(cantidadesSolicitadas).map(id => ({
                producto: productosPrueba[id].nombre,
                stockRestante: productosPrueba[id].stock
            }))
        });

    } catch (error) {
        console.error("Error al crear pedido:", error);

        return res.status(400).json({
            mensaje: "No se pudo crear el pedido",
            error: error.message
        });
    }
};

// Consultar el historial de pedidos de un cliente
const listarMisPedidos = async (req, res) => {
    try {
        const { usuarioId } = req.query;

        if (!mongoose.Types.ObjectId.isValid(usuarioId)) {
            return res.status(400).json({
                mensaje: "El ID del usuario no es valido"
            });
        }

        const pedidos = await Pedido.find({
            usuario: usuarioId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            mensaje: "Historial de pedidos obtenido correctamente",
            totalPedidos: pedidos.length,
            pedidos
        });

    } catch (error) {
        console.error("Error al consultar pedidos:", error);

        return res.status(500).json({
            mensaje: "No se pudo consultar el historial",
            error: error.message
        });
    }
};


// Consultar todos los pedidos
const listarTodosLosPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find().sort({ createdAt: -1 });

        return res.status(200).json({
            mensaje: "Pedidos obtenidos correctamente",
            totalPedidos: pedidos.length,
            pedidos
        });

    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al obtener los pedidos",
            error: error.message
        });
    }
};


// Cambiar el estado de un pedido
const cambiarEstadoPedido = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;

        const estadosPermitidos = [
            "pendiente",
            "confirmado",
            "procesando",
            "enviado",
            "entregado",
            "cancelado"
        ];

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensaje: "El ID del pedido no es válido"
            });
        }

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: "Estado no válido",
                estadosPermitidos
            });
        }

        const pedido = await Pedido.findByIdAndUpdate(
            id,
            { estado },
            { new: true, runValidators: true }
        );

        if (!pedido) {
            return res.status(404).json({
                mensaje: "Pedido no encontrado"
            });
        }

        return res.status(200).json({
            mensaje: "Estado actualizado correctamente",
            pedido
        });

    } catch (error) {
        return res.status(500).json({
            mensaje: "No se pudo cambiar el estado",
            error: error.message
        });
    }
};

module.exports = {
    crearPedido,
    listarMisPedidos,
    listarTodosLosPedidos,
    cambiarEstadoPedido
};
