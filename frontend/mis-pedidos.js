function formatoPrecio(valor, moneda = "DOP") {
    return new Intl.NumberFormat("es-DO", { style: "currency", currency: moneda })
        .format(Number(valor) || 0);
}

function formatoFecha(fecha) {
    const d = new Date(fecha);
    return Number.isNaN(d.getTime())
        ? "Fecha no disponible"
        : d.toLocaleString("es-DO", { dateStyle: "medium", timeStyle: "short" });
}

function mostrarMensaje(texto, esError = false) {
    const elemento = document.getElementById("mensaje");
    elemento.textContent = texto;
    elemento.className = esError ? "mensaje-error" : "";
    elemento.style.display = "block";
}

function crearTarjeta(pedido) {
    const moneda = pedido.moneda || "DOP";

    const tarjeta = document.createElement("article");
    tarjeta.className = "pedido";

    const cabecera = document.createElement("div");
    cabecera.className = "pedido-cabecera";

    const info = document.createElement("div");
    const titulo = document.createElement("h3");
    titulo.textContent = "Pedido #" + pedido._id;
    const fecha = document.createElement("p");
    fecha.textContent = "Fecha: " + formatoFecha(pedido.createdAt || pedido.fecha);
    info.append(titulo, fecha);

    const estado = document.createElement("span");
    estado.className = "estado estado-" + pedido.estado;
    estado.textContent = pedido.estado;
    cabecera.append(info, estado);

    const tabla = document.createElement("table");
    tabla.className = "productos";
    tabla.innerHTML = "<thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>";

    const cuerpo = document.createElement("tbody");
    (pedido.items || []).forEach(item => {
        const fila = document.createElement("tr");
        [
            item.nombre,
            item.cantidad,
            formatoPrecio(item.precio, moneda),
            formatoPrecio(item.precio * item.cantidad, moneda)
        ].forEach(valor => {
            const celda = document.createElement("td");
            celda.textContent = valor;
            fila.appendChild(celda);
        });
        cuerpo.appendChild(fila);
    });
    tabla.appendChild(cuerpo);

    const total = document.createElement("p");
    total.className = "pedido-total";
    total.textContent = "Total: " + formatoPrecio(pedido.total, moneda);

    tarjeta.append(cabecera, tabla, total);
    return tarjeta;
}

function crearVacio() {
    const vacio = document.createElement("div");
    vacio.className = "vacio";
    vacio.innerHTML = "<h3>Aún no tienes pedidos</h3><p>Cuando realices una compra, aparecerá aquí.</p><a class=\"btn-primary\" href=\"productos.html\">Ver productos</a>";
    return vacio;
}

async function cargarPedidos() {
    const boton = document.getElementById("btn-actualizar");
    const lista = document.getElementById("lista-pedidos");

    boton.disabled = true;
    boton.textContent = "Cargando...";
    lista.replaceChildren();
    document.getElementById("mensaje").style.display = "none";

    try {
        const respuesta = await fetch(
            NEXATECH.apiPedidos + "/mis-pedidos?usuarioId=" + encodeURIComponent(NEXATECH.usuarioId)
        );
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            throw new Error(resultado.mensaje || "No se pudo obtener el historial.");
        }

        const pedidos = resultado.pedidos || [];

        if (pedidos.length === 0) {
            lista.appendChild(crearVacio());
        } else {
            pedidos.forEach(pedido => lista.appendChild(crearTarjeta(pedido)));
            mostrarMensaje("Se encontraron " + pedidos.length + " pedido(s) en tu historial.");
        }
    } catch (error) {
        console.error("Error al cargar el historial:", error);
        mostrarMensaje(
            "No se pudo cargar el historial. Comprueba que el servidor esté funcionando en " +
            NEXATECH.apiPedidos.replace("/pedidos", "") + ".",
            true
        );
    } finally {
        boton.disabled = false;
        boton.textContent = "Actualizar historial";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-actualizar").addEventListener("click", cargarPedidos);
    cargarPedidos();
});
