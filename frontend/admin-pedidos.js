const TRANSICIONES = {
    pendiente: ["confirmado", "cancelado"],
    confirmado: ["procesando", "cancelado"],
    procesando: ["enviado", "cancelado"],
    enviado: ["entregado"],
    entregado: [],
    cancelado: []
};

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
    elemento.style.display = texto ? "block" : "none";
}

function claveGuardada() {
    return sessionStorage.getItem(NEXATECH.claveAdmin) || "";
}

function cabeceras() {
    return { "Content-Type": "application/json", "x-admin-key": claveGuardada() };
}

function mostrarPanel(visible) {
    document.getElementById("acceso").hidden = visible;
    document.getElementById("filtros").hidden = !visible;
    if (!visible) document.getElementById("lista-pedidos").replaceChildren();
}

function cerrarSesion(texto) {
    sessionStorage.removeItem(NEXATECH.claveAdmin);
    mostrarPanel(false);
    mostrarMensaje(texto, Boolean(texto));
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
    const meta = document.createElement("p");
    meta.className = "pedido-meta";
    meta.textContent = "Usuario: " + pedido.usuario + " | " + formatoFecha(pedido.createdAt);
    info.append(titulo, meta);

    const estado = document.createElement("span");
    estado.className = "estado estado-" + pedido.estado;
    estado.textContent = pedido.estado;
    cabecera.append(info, estado);

    const tabla = document.createElement("table");
    tabla.className = "productos";
    tabla.innerHTML = "<thead><tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>";

    const cuerpo = document.createElement("tbody");
    pedido.items.forEach(item => {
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

    const acciones = document.createElement("div");
    acciones.className = "pedido-acciones";

    const total = document.createElement("p");
    total.className = "pedido-total";
    total.textContent = "Total: " + formatoPrecio(pedido.total, moneda);

    acciones.appendChild(total);

    const siguientes = TRANSICIONES[pedido.estado] || [];

    if (siguientes.length > 0) {
        const cambio = document.createElement("div");
        cambio.className = "cambiar-estado";

        const selector = document.createElement("select");
        selector.setAttribute("aria-label", "Nuevo estado del pedido");
        siguientes.forEach(valor => {
            const opcion = document.createElement("option");
            opcion.value = valor;
            opcion.textContent = valor;
            selector.appendChild(opcion);
        });

        const boton = document.createElement("button");
        boton.type = "button";
        boton.textContent = "Actualizar estado";
        boton.addEventListener("click", () => cambiarEstado(pedido._id, selector.value, boton));

        cambio.append(selector, boton);
        acciones.appendChild(cambio);
    }

    tarjeta.append(cabecera, tabla, acciones);
    return tarjeta;
}

async function cargarPedidos() {
    const lista = document.getElementById("lista-pedidos");
    const estado = document.getElementById("filtro-estado").value;
    const consulta = estado ? "?estado=" + encodeURIComponent(estado) : "";

    mostrarMensaje("");

    try {
        const respuesta = await fetch(NEXATECH.apiPedidos + consulta, { headers: cabeceras() });
        const resultado = await respuesta.json();

        if (respuesta.status === 403 || respuesta.status === 500) {
            cerrarSesion(resultado.mensaje || "Clave de administrador incorrecta.");
            return;
        }

        if (!respuesta.ok) throw new Error(resultado.mensaje);

        mostrarPanel(true);
        lista.replaceChildren();

        if (resultado.pedidos.length === 0) {
            mostrarMensaje("No hay pedidos para mostrar.");
            return;
        }

        resultado.pedidos.forEach(pedido => lista.appendChild(crearTarjeta(pedido)));
        mostrarMensaje("Pedidos encontrados: " + resultado.pedidos.length);
    } catch (error) {
        console.error("Error al cargar los pedidos:", error);
        mostrarMensaje("No se pudo conectar con el servidor.", true);
    }
}

async function cambiarEstado(id, estado, boton) {
    boton.disabled = true;

    try {
        const respuesta = await fetch(NEXATECH.apiPedidos + "/" + id + "/estado", {
            method: "PUT",
            headers: cabeceras(),
            body: JSON.stringify({ estado })
        });
        const resultado = await respuesta.json();

        if (!respuesta.ok) {
            mostrarMensaje(resultado.mensaje || "No se pudo cambiar el estado.", true);
            boton.disabled = false;
            return;
        }

        await cargarPedidos();
        mostrarMensaje("Estado actualizado a " + estado + ".");
    } catch (error) {
        console.error("Error al cambiar el estado:", error);
        mostrarMensaje("No se pudo conectar con el servidor.", true);
        boton.disabled = false;
    }
}

function entrar() {
    const campo = document.getElementById("clave-admin");
    const clave = campo.value.trim();

    if (!clave) {
        mostrarMensaje("Escribe la clave de administrador.", true);
        return;
    }

    sessionStorage.setItem(NEXATECH.claveAdmin, clave);
    campo.value = "";
    cargarPedidos();
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btn-entrar").addEventListener("click", entrar);
    document.getElementById("clave-admin").addEventListener("keydown", evento => {
        if (evento.key === "Enter") entrar();
    });
    document.getElementById("btn-actualizar").addEventListener("click", cargarPedidos);
    document.getElementById("filtro-estado").addEventListener("change", cargarPedidos);
    document.getElementById("btn-salir").addEventListener("click", () => cerrarSesion(""));

    if (claveGuardada()) cargarPedidos();
});
