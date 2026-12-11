const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
    producto: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Producto",
        required: true
    },
    nombre: { type: String, required: true, trim: true },
    precio: { type: Number, required: true, min: 0.01 },
    cantidad: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isInteger,
            message: "La cantidad debe ser un numero entero"
        }
    }
});

const pedidoSchema = new mongoose.Schema({
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Usuario",
        required: true
    },
    items: {
        type: [itemSchema],
        required: true,
        validate: {
            validator: items => items.length > 0,
            message: "El pedido debe contener al menos un producto"
        }
    },
    moneda: { type: String, enum: ["DOP", "USD"], default: "DOP" },
    total: { type: Number, default: 0, min: 0 },
    estado: {
        type: String,
        enum: ["pendiente", "confirmado", "procesando", "enviado", "entregado", "cancelado"],
        default: "pendiente"
    }
}, { timestamps: true });

pedidoSchema.pre("validate", function () {
    const suma = this.items.reduce(
        (acumulado, item) => acumulado + item.precio * item.cantidad,
        0
    );
    this.total = Math.round(suma * 100) / 100;
});

pedidoSchema.index({ usuario: 1, createdAt: -1 });
pedidoSchema.index({ estado: 1 });

module.exports = mongoose.model("Pedido", pedidoSchema);
