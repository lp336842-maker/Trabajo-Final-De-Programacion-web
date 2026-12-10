// Luis angel Pimentel Clase 2024-2573

const mongoose = require ('mongoose');

// este es el esquema de los productos que 
// estan incluidos en el pedido

const detallePedidoSchema = new mongoose.Schema({
    producto: {
        type: 
        mongoose.Schema.Types.ObjectId,
        ref: 'Producto',
        required: true
       },
       
       nombreProducto: {
         type: String,
         required: true,
         trim: true       
       },

       cantidad: {
          type: Number,
          required: true,
          min: 1,
          validate: {
                validator: Number.isInteger,
                message: "La cantidad Tiene que ser solo de un numero entero"
          }
       },

          precioUnitario: {
                type: Number,
                required: true,
                min: 0
          },

          subtotal: {
                type: Number,
                default: 0,
                min: 0
          }
});
          
// este es el esquema del pedido que se va a realizar

const pedidoSchema = new mongoose.Schema({

    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Usuario",
        required: true
    },

    productos: {
        type: [detallePedidoSchema],
        required: true,
        validate: {
            validator: function(productos) {
                return productos.length > 0;
            },
            message: "El pedido debe contener al menos un producto"
        }
    },

    total: {
        type: Number,
        default: 0,
        min: 0
    },

    estado: {
        type: String,
        enum: [
            "pendiente",
            "confirmado",
            "procesando",
            "enviado",
            "entregado",
            "cancelado"
        ],
        default: "pendiente"
    },

    direccionEntrega: {
        type: String,
        trim: true,
        default: ""
    },

    metodoPago: {
        type: String,
        trim: true,
        default: ""
    }

}, {
    timestamps: true,
    versionKey: false
});

// Calcular subtotales y total automáticamente
pedidoSchema.pre("validate", function() {

    if (this.productos && this.productos.length > 0) {

        this.productos.forEach(producto => {
            producto.subtotal =
                producto.cantidad * producto.precioUnitario;
        });

        this.total = this.productos.reduce(
            (acumulado, producto) =>
                acumulado + producto.subtotal,
            0
        );
    }

});

// este es el indice para facilitar las consultas por usuario y estado del pedido

pedidoSchema.index({ usuario: 1, createdAt: -1 });

pedidoSchema.index({ estado: 1,});

// Crear el modelo de Pedido

const pedido = mongoose.model("Pedido", pedidoSchema);

// aqui seria la exportacion del modelo pedido


module.exports = pedido;

