const mongoose = require("mongoose");

const productoSchema = new mongoose.Schema({
    dummyId: { type: String, required: true, unique: true },
    nombre: { type: String, required: true },
    precio: { type: Number, required: true, min: 0.01 },
    stock: { type: Number, required: true, min: 0 },
    categoria: {
        type: String,
        required: true,
        enum: ["smartphones", "laptops", "tablets", "mobile-accessories"]
    },
    moneda: { type: String, enum: ["USD", "DOP"], default: "USD" }
});

module.exports = mongoose.model("Producto", productoSchema);
