function leerCarrito() {
    try {
        const datos = JSON.parse(localStorage.getItem(NEXATECH.claveCarrito));
        return Array.isArray(datos) ? datos : [];
    } catch (error) {
        return [];
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem(NEXATECH.claveCarrito, JSON.stringify(carrito));
}

function formatoPrecio(valor, moneda = "USD") {
    return new Intl.NumberFormat("es-DO", {
        style: "currency",
        currency: moneda
    }).format(Number(valor) || 0);
}

function agregarAlCarrito(producto) {
    const precio = Number(producto.precio);
    const stock = Number(producto.stock);

    if (!producto.id || !producto.nombre || !Number.isFinite(precio) || precio <= 0) {
        alert("Los datos del producto no son válidos.");
        return false;
    }

    const carrito = leerCarrito();
    const id = String(producto.id);
    const existente = carrito.find(item => item.id === id);

    if (existente) {
        if (Number.isFinite(stock) && existente.cantidad >= stock) {
            alert("No hay más unidades disponibles.");
            return false;
        }
        existente.cantidad += 1;
    } else {
        if (Number.isFinite(stock) && stock < 1) {
            alert("Este producto no tiene existencias.");
            return false;
        }
        carrito.push({
            id,
            nombre: producto.nombre,
            precio,
            imagen: producto.imagen || "",
            stock: Number.isFinite(stock) ? stock : null,
            moneda: producto.moneda || "USD",
            cantidad: 1
        });
    }

    guardarCarrito(carrito);
    alert(producto.nombre + " se agregó al carrito.");
    return true;
}
