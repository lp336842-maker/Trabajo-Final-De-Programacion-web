const CATEGORIAS_TECNOLOGIA = ["smartphones", "laptops", "tablets", "mobile-accessories"];
const NOMBRES_CATEGORIA = {
    smartphones: "Celulares",
    laptops: "Laptops",
    tablets: "Tablets",
    "mobile-accessories": "Accesorios tecnológicos"
};
const API_CATEGORIAS = "https://dummyjson.com/products/category/";

let productosCargados = [];

function formatoUSD(precio) {
    return formatoPrecio(precio, "USD");
}

async function cargarProductosTecnologicos() {
    const estado = document.getElementById("estado-carga");
    const catalogo = document.getElementById("catalogo-productos");

    estado.textContent = "Cargando celulares, laptops, tablets y accesorios...";
    catalogo.replaceChildren();

    try {
        const respuestas = await Promise.all(
            CATEGORIAS_TECNOLOGIA.map(categoria =>
                fetch(API_CATEGORIAS + encodeURIComponent(categoria))
            )
        );

        if (respuestas.some(respuesta => !respuesta.ok)) {
            throw new Error("No se pudieron obtener todas las categorías.");
        }

        const resultados = await Promise.all(respuestas.map(respuesta => respuesta.json()));
        productosCargados = resultados.flatMap(resultado => resultado.products || []);

        if (productosCargados.length === 0) {
            estado.textContent = "No se encontraron productos tecnológicos.";
            return;
        }

        estado.textContent =
            productosCargados.length + " productos disponibles. Precios de referencia en USD.";
        aplicarFiltros();
    } catch (error) {
        console.error("Error al conectar con DummyJSON:", error);
        estado.textContent =
            "No se pudieron cargar los productos. Comprueba tu conexión a Internet e inténtalo de nuevo.";
    }
}

function aplicarFiltros() {
    const termino = document.getElementById("buscador").value.trim().toLowerCase();
    const categoria = document.getElementById("filtro-categoria").value;

    const filtrados = productosCargados.filter(producto =>
        (!categoria || producto.category === categoria) &&
        (!termino ||
            producto.title.toLowerCase().includes(termino) ||
            producto.description.toLowerCase().includes(termino))
    );

    mostrarProductos(filtrados);
}

function crearTarjetaProducto(producto) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "product-card";

    const imagen = document.createElement("img");
    imagen.src = producto.thumbnail;
    imagen.alt = producto.title;
    imagen.loading = "lazy";

    const contenido = document.createElement("div");
    contenido.className = "product-info";

    const categoria = document.createElement("span");
    categoria.className = "category";
    categoria.textContent = NOMBRES_CATEGORIA[producto.category] || producto.category;

    const titulo = document.createElement("h3");
    titulo.textContent = producto.title;

    const descripcion = document.createElement("p");
    descripcion.className = "description";
    descripcion.textContent = producto.description;

    const precio = document.createElement("p");
    precio.className = "price";
    precio.textContent = formatoUSD(producto.price);

    const stock = document.createElement("p");
    stock.className = "stock";
    stock.textContent = "Disponibles: " + producto.stock;

    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = "Agregar al carrito";
    boton.disabled = producto.stock <= 0;
    boton.addEventListener("click", () => {
        agregarAlCarrito({
            id: "dummy-" + producto.id,
            nombre: producto.title,
            precio: producto.price,
            imagen: producto.thumbnail,
            stock: producto.stock,
            moneda: "USD"
        });
    });

    contenido.append(categoria, titulo, descripcion, precio, stock, boton);
    tarjeta.append(imagen, contenido);
    return tarjeta;
}

function mostrarProductos(productos) {
    const catalogo = document.getElementById("catalogo-productos");
    catalogo.replaceChildren();

    if (!productos.length) {
        catalogo.textContent = "No hay productos en esta búsqueda.";
        return;
    }

    productos.forEach(producto => catalogo.appendChild(crearTarjetaProducto(producto)));
}

document.addEventListener("DOMContentLoaded", () => {
    cargarProductosTecnologicos();
    document.getElementById("buscador").addEventListener("input", aplicarFiltros);
    document.getElementById("filtro-categoria").addEventListener("change", aplicarFiltros);
});
