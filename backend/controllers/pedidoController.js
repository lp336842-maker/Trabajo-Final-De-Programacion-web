const mongoose = require("mongoose");
const Pedido = require("../models/pedido");
const Producto = require("../models/producto");

const CATEGORIAS = ["smartphones", "laptops", "tablets", "mobile-accessories"];

const ESTADOS = ["pendiente", "confirmado", "procesando", "enviado", "entregado", "cancelado"];

const TRANSICIONES = {
    pendiente: ["confirmado", "cancelado"],
    confirmado: ["procesando", "cancelado"],
    procesando: ["enviado", "cancelado"],
    enviado: ["entregado"],
    entregado: [],
    cancelado: []
};

const esDummy = id => /^dummy-\d+$/.test(id);
const esObjectId = id => /^[0-9a-fA-F]{24}$/.test(id);

const fallo = (mensaje, estado = 400) =>
    Object.assign(new Error(mensaje), { estado });

const responderError = (res, error, mensajeBase) => {
    const estado = error.estado || 500;
    if (estado === 500) console.error(mensajeBase + ":", error);

    return res.status(estado).json({
        mensaje: estado === 500 ? mensajeBase : error.message,
        error: estado === 500 ? error.message : undefined
    });
};

const obtenerProductoDummy = async (dummyId) => {
    const guardado = await Producto.findOne({ dummyId });
    if (guardado) return guardado;

    const respuesta = await fetch(
        "https://dummyjson.com/products/" + dummyId.replace("dummy-", "")
    );
    if (!respuesta.ok) return null;

    const datos = await respuesta.json();
    if (!CATEGORIAS.includes(datos.category)) return null;

    return Producto.findOneAndUpdate(
        { dummyId },
        {
            $setOnInsert: {
                nombre: datos.title,
                precio: datos.price,
                stock: datos.stock,
                categoria: datos.category
            }
        },
        { upsert: true, returnDocument: "after" }
    );
};

const buscarProducto = async (id) => {
    if (esDummy(id)) return obtenerProductoDummy(id);
    if (esObjectId(id)) return Producto.findById(id);
    return null;
};

const devolverStock = async (items) => {
    for (const item of items) {
        await Producto.updateOne(
            { _id: item.producto },
            { $inc: { stock: item.cantidad } }
        );
    }
};

const crearPedido = async (req, res) => {
    try {
        const { usuarioId, productos } = req.body || {};

        if (!esObjectId(String(usuarioId))) {
            throw fallo("El ID del usuario no es valido");
        }

        if (!Array.isArray(productos) || productos.length === 0) {
            throw fallo("El pedido debe contener productos");
        }

        const cantidades = new Map();

        for (const item of productos) {
            if (!item || item.productoId === undefined || item.productoId === null) {
                throw fallo("Cada producto debe indicar su productoId");
            }

            if (!Number.isInteger(item.cantidad) || item.cantidad < 1) {
                throw fallo("La cantidad debe ser un entero mayor que cero");
            }

            const id = String(item.productoId);
            cantidades.set(id, (cantidades.get(id) || 0) + item.cantidad);
        }

        const detalles = [];

        for (const [id, cantidad] of cantidades) {
            const producto = await buscarProducto(id);

            if (!producto) throw fallo("Producto no encontrado: " + id);

            if (cantidad > producto.stock) {
                throw fallo("Stock insuficiente para " + producto.nombre);
            }

            detalles.push({ producto, cantidad });
        }

        const moneda = detalles[0].producto.moneda || "USD";

        if (detalles.some(d => (d.producto.moneda || "USD") !== moneda)) {
            throw fallo("No se pueden mezclar productos de distintas monedas");
        }

        const pedido = new Pedido({
            usuario: usuarioId,
            moneda,
            items: detalles.map(d => ({
                producto: d.producto._id,
                nombre: d.producto.nombre,
                precio: d.producto.precio,
                cantidad: d.cantidad
            }))
        });

        await pedido.validate();

        const descontados = [];

        try {
            for (const d of detalles) {
                const resultado = await Producto.updateOne(
                    { _id: d.producto._id, stock: { $gte: d.cantidad } },
                    { $inc: { stock: -d.cantidad } }
                );

                if (resultado.modifiedCount !== 1) {
                    throw fallo("Stock insuficiente para " + d.producto.nombre);
                }

                descontados.push({ producto: d.producto._id, cantidad: d.cantidad });
            }

            await pedido.save();
        } catch (error) {
            await devolverStock(descontados);
            throw error;
        }

        return res.status(201).json({
            mensaje: "Pedido creado correctamente",
            pedido
        });

    } catch (error) {
        return responderError(res, error, "No se pudo crear el pedido");
    }
};

const listarMisPedidos = async (req, res) => {
    try {
        const { usuarioId } = req.query;

        if (!esObjectId(String(usuarioId))) {
            throw fallo("El ID del usuario no es valido");
        }

        const pedidos = await Pedido.find({ usuario: usuarioId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            mensaje: "Historial de pedidos obtenido correctamente",
            totalPedidos: pedidos.length,
            pedidos
        });

    } catch (error) {
        return responderError(res, error, "No se pudo consultar el historial");
    }
};

const listarTodosLosPedidos = async (req, res) => {
    try {
        const filtro = {};

        if (req.query.estado) {
            if (!ESTADOS.includes(req.query.estado)) {
                throw fallo("Estado no valido");
            }
            filtro.estado = req.query.estado;
        }

        const pedidos = await Pedido.find(filtro).sort({ createdAt: -1 });

        return res.status(200).json({
            mensaje: "Pedidos obtenidos correctamente",
            totalPedidos: pedidos.length,
            pedidos
        });

    } catch (error) {
        return responderError(res, error, "Error al obtener los pedidos");
    }
};

const cambiarEstadoPedido = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body || {};

        if (!esObjectId(id)) {
            throw fallo("El ID del pedido no es valido");
        }

        if (!ESTADOS.includes(estado)) {
            return res.status(400).json({
                mensaje: "Estado no valido",
                estadosPermitidos: ESTADOS
            });
        }

        const actual = await Pedido.findById(id);

        if (!actual) throw fallo("Pedido no encontrado", 404);

        const permitidos = TRANSICIONES[actual.estado];

        if (!permitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: "No se puede cambiar de " + actual.estado + " a " + estado,
                estadosPermitidos: permitidos
            });
        }

        const pedido = await Pedido.findOneAndUpdate(
            { _id: id, estado: actual.estado },
            { estado },
            { returnDocument: "after", runValidators: true }
        );

        if (!pedido) {
            throw fallo("El pedido fue modificado por otra persona, intenta de nuevo", 409);
        }

        if (estado === "cancelado") {
            await devolverStock(pedido.items);
        }

        return res.status(200).json({
            mensaje: "Estado actualizado correctamente",
            pedido
        });

    } catch (error) {
        return responderError(res, error, "No se pudo cambiar el estado");
    }
};

module.exports = {
    crearPedido,
    listarMisPedidos,
    listarTodosLosPedidos,
    cambiarEstadoPedido
};
