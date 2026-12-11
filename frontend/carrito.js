function crearItemCarrito(producto) {
    const articulo = document.createElement("article");
    articulo.className = "cart-item";

    const imagen = document.createElement("img");
    imagen.src = producto.imagen || "https://placehold.co/100x100?text=Producto";
    imagen.alt = producto.nombre;

    const informacion = document.createElement("div");
    informacion.className = "cart-item-info";

    const nombre = document.createElement("h3");
    nombre.textContent = producto.nombre;

    const precio = document.createElement("p");
    precio.textContent = "Precio: " + formatoPrecio(producto.precio, producto.moneda);

    const control = document.createElement("div");
    control.className = "quantity-control";

    const disminuir = document.createElement("button");
    disminuir.type = "button";
    disminuir.textContent = "-";
    disminuir.setAttribute("aria-label", "Disminuir cantidad");
    disminuir.addEventListener("click", () => cambiarCantidad(producto.id, -1));

    const cantidad = document.createElement("span");
    cantidad.textContent = producto.cantidad;

    const aumentar = document.createElement("button");
    aumentar.type = "button";
    aumentar.textContent = "+";
    aumentar.setAttribute("aria-label", "Aumentar cantidad");
    aumentar.addEventListener("click", () => cambiarCantidad(producto.id, 1));

    control.append(disminuir, cantidad, aumentar);

    const eliminar = document.createElement("button");
    eliminar.type = "button";
    eliminar.className = "btn-remove";
    eliminar.textContent = "Eliminar";
    eliminar.addEventListener("click", () => eliminarProducto(producto.id));

    informacion.append(nombre, precio, control, eliminar);
    articulo.append(imagen, informacion);
    return articulo;
}

function mostrarCarrito() {
    const lista = document.getElementById("lista-carrito");
    const vacio = document.getElementById("carrito-vacio");
    const boton = document.getElementById("btn-realizar-pedido");
    const carrito = leerCarrito();

    lista.replaceChildren();

    vacio.hidden = carrito.length > 0;
    lista.hidden = carrito.length === 0;
    boton.disabled = carrito.length === 0;

    carrito.forEach(producto => lista.appendChild(crearItemCarrito(producto)));
    calcularTotal();
}

function cambiarCantidad(id, cambio) {
    const carrito = leerCarrito();
    const producto = carrito.find(item => item.id === id);

    if (!producto) return;

    const nuevaCantidad = producto.cantidad + cambio;

    if (nuevaCantidad < 1) {
        eliminarProducto(id);
        return;
    }

    if (producto.stock !== null && nuevaCantidad > producto.stock) {
        alert("No hay suficiente stock disponible.");
        return;
    }

    producto.cantidad = nuevaCantidad;
    guardarCarrito(carrito);
    mostrarCarrito();
}

function eliminarProducto(id) {
    guardarCarrito(leerCarrito().filter(producto => producto.id !== id));
    mostrarCarrito();
}

function calcularTotal() {
    const totales = {};

    leerCarrito().forEach(producto => {
        const moneda = producto.moneda || "USD";
        totales[moneda] = (totales[moneda] || 0) +
            Number(producto.precio) * Number(producto.cantidad);
    });

    const resumen = Object.entries(totales)
        .map(([moneda, total]) => formatoPrecio(total, moneda))
        .join(" + ") || formatoPrecio(0);

    document.getElementById("subtotal").textContent = resumen;
    document.getElementById("total").textContent = resumen;
}

async function realizarPedido() {
    const carrito = leerCarrito();
    const boton = document.getElementById("btn-realizar-pedido");

    if (carrito.length === 0) {
        alert("Tu carrito está vacío.");
        return;
    }

    boton.disabled = true;
    boton.textContent = "Procesando...";

    try {
        const respuesta = await fetch(NEXATECH.apiPedidos, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                usuarioId: NEXATECH.usuarioId,
                productos: carrito.map(producto => ({
                    productoId: producto.id,
                    cantidad: producto.cantidad
                }))
            })
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            alert(resultado.mensaje || "No se pudo realizar el pedido.");
            return;
        }

        guardarCarrito([]);
        alert("¡Pedido realizado correctamente!");
        window.location.href = "mis-pedidos.html";
    } catch (error) {
        console.error("Error al realizar el pedido:", error);
        alert("No se pudo conectar con el servidor.");
    } finally {
        boton.textContent = "Realizar pedido";
        mostrarCarrito();
    }
}

document.addEventListener("DOMContentLoaded", () => {
    mostrarCarrito();
    document.getElementById("btn-realizar-pedido").addEventListener("click", realizarPedido);
});
