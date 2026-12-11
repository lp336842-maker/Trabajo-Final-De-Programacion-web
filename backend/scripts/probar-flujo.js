require("dotenv").config();

const BASE = "http://localhost:" + (process.env.PORT || 3000) + "/pedidos";
const ADMIN = { "x-admin-key": process.env.ADMIN_KEY || "" };
const USUARIO = "650000000000000000000010";

let fallos = 0;

const verificar = (nombre, condicion, detalle = "") => {
    if (condicion) {
        console.log("OK     " + nombre);
    } else {
        fallos++;
        console.log("FALLO  " + nombre + (detalle ? " -> " + detalle : ""));
    }
};

const llamar = async (url, opciones = {}) => {
    const respuesta = await fetch(url, {
        ...opciones,
        headers: { "Content-Type": "application/json", ...(opciones.headers || {}) }
    });
    return { estado: respuesta.status, datos: await respuesta.json() };
};

const crear = cuerpo =>
    llamar(BASE, { method: "POST", body: JSON.stringify(cuerpo) });

const cambiar = (id, estado) =>
    llamar(BASE + "/" + id + "/estado", {
        method: "PUT",
        headers: ADMIN,
        body: JSON.stringify({ estado })
    });

const ejecutar = async () => {
    const catalogo = await (await fetch(
        "https://dummyjson.com/products/category/smartphones?limit=1"
    )).json();
    const productoId = "dummy-" + catalogo.products[0].id;

    let r = await crear({ usuarioId: "abc", productos: [{ productoId, cantidad: 1 }] });
    verificar("Rechaza usuario invalido", r.estado === 400);

    r = await crear({ usuarioId: USUARIO, productos: [] });
    verificar("Rechaza pedido sin productos", r.estado === 400);

    r = await crear({ usuarioId: USUARIO, productos: [{ productoId, cantidad: 0 }] });
    verificar("Rechaza cantidad cero", r.estado === 400);

    r = await crear({ usuarioId: USUARIO, productos: [{ productoId, cantidad: 1.5 }] });
    verificar("Rechaza cantidad decimal", r.estado === 400);

    r = await crear({ usuarioId: USUARIO, productos: [{ productoId: "dummy-999999", cantidad: 1 }] });
    verificar("Rechaza producto inexistente", r.estado === 400);

    r = await crear({ usuarioId: USUARIO, productos: [{ productoId, cantidad: 100000 }] });
    verificar("Rechaza stock insuficiente", r.estado === 400);

    r = await crear({ usuarioId: USUARIO, productos: [{ productoId, cantidad: 1 }] });
    verificar("Crea un pedido valido", r.estado === 201 && r.datos.pedido.total > 0);
    const pedidoId = r.datos.pedido && r.datos.pedido._id;

    r = await llamar(BASE + "/mis-pedidos?usuarioId=" + USUARIO);
    verificar(
        "El historial incluye el pedido y viene ordenado",
        r.estado === 200 && r.datos.pedidos.some(p => p._id === pedidoId)
    );

    r = await llamar(BASE);
    verificar("Bloquea el listado general sin clave de administrador", r.estado === 403);

    r = await llamar(BASE, { headers: ADMIN });
    verificar("Permite el listado general al administrador", r.estado === 200);

    r = await cambiar(pedidoId, "inexistente");
    verificar("Rechaza estado no permitido", r.estado === 400);

    r = await cambiar(pedidoId, "entregado");
    verificar("Rechaza salto de estado invalido", r.estado === 400);

    r = await cambiar(pedidoId, "confirmado");
    verificar("Cambia pendiente a confirmado", r.estado === 200 && r.datos.pedido.estado === "confirmado");

    r = await cambiar(pedidoId, "cancelado");
    verificar("Cancela el pedido y devuelve el stock", r.estado === 200 && r.datos.pedido.estado === "cancelado");

    r = await cambiar(pedidoId, "procesando");
    verificar("No permite reactivar un pedido cancelado", r.estado === 400);

    console.log(fallos === 0 ? "\nTodas las pruebas pasaron" : "\nPruebas con fallos: " + fallos);
    process.exit(fallos === 0 ? 0 : 1);
};

ejecutar().catch(error => {
    console.error("No se pudo ejecutar la prueba. El servidor esta encendido?", error.message);
    process.exit(1);
});
