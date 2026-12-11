const API_URL = 'http://localhost:3000/productos';

let productosEjemplo = [
    { _id: '1', nombre: 'iPhone 15 Pro', descripcion: 'Pantalla 6.1" Super Retina, Chip A17 Pro, Cámara 48MP', precio: 59999, categoria: 'Celulares', stock: 15, imagen: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500' },
    { _id: '2', nombre: 'Samsung Galaxy S24', descripcion: 'Pantalla AMOLED 6.2", Cámara 50MP, 256GB', precio: 47999, categoria: 'Celulares', stock: 22, imagen: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500' },
    { _id: '3', nombre: 'MacBook Air M2', descripcion: 'Chip M2, 8GB RAM, 256GB SSD, Pantalla 13.6"', precio: 74999, categoria: 'Computadoras', stock: 8, imagen: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500' },
    { _id: '4', nombre: 'HP Pavilion 15', descripcion: 'Intel Core i5, 8GB RAM, 512GB SSD, 15.6"', precio: 42999, categoria: 'Computadoras', stock: 12, imagen: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500' },
    { _id: '5', nombre: 'Sony WH-1000XM5', descripcion: 'Cancelación de ruido, 30h batería, Bluetooth', precio: 18999, categoria: 'Accesorios', stock: 18, imagen: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' },
    { _id: '6', nombre: 'AirPods Pro 2', descripcion: 'Cancelación activa, Estuche MagSafe, USB-C', precio: 12999, categoria: 'Accesorios', stock: 25, imagen: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=500' },
    { _id: '7', nombre: 'iPad Air', descripcion: 'Chip M1, Pantalla 10.9", 64GB, WiFi', precio: 34999, categoria: 'Computadoras', stock: 10, imagen: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500' },
    { _id: '8', nombre: 'Xiaomi Redmi Note 13', descripcion: 'Cámara 108MP, Pantalla AMOLED, 256GB', precio: 12999, categoria: 'Celulares', stock: 20, imagen: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500' }
];

let productosActuales = [...productosEjemplo];
let categoriaActual = '';

document.addEventListener('DOMContentLoaded', () => {
    cargarProductos();
})

async function cargarProductos() {
    try {
        const res = await fetch(API_URL);
        if (res.ok) {
            const data = await res.json();
            if (data.length > 0) productosActuales = data;
        }
    } catch { console.log('Usando datos de ejemplo - MongoDB pendiente'); }
    mostrarProductos(productosActuales);
    mostrarListaAdmin();
}

function mostrarProductos(lista) {
    document.getElementById('catalogo').style.display = 'block';
    document.getElementById('detalle').style.display = 'none';
    document.getElementById('admin').style.display = 'none';

    document.getElementById('resultadoTexto').textContent = `Mostrando ${lista.length} productos`;
    const cont = document.getElementById('listaProductos');
    if (lista.length === 0) { cont.innerHTML = '<p>No se encontraron productos.</p>'; return; }

    cont.innerHTML = lista.map(p => `
        <div class="tarjeta">
            <img src="${p.imagen}" onclick="verDetalle('${p._id}')" onerror="this.src='https://via.placeholder.com/400x200?text=NexaTech'">
            <div class="tarjeta-contenido">
                <span class="badge-cat">${p.categoria}</span>
                <h3>${p.nombre}</h3>
                <p class="desc">${p.descripcion}</p>
                <p class="precio">RD$ ${p.precio.toLocaleString()}</p>
                <p class="stock ${p.stock === 0 ? 'agotado' : ''}">${p.stock > 0 ? '● En stock' : '● Agotado'} • ${p.stock} disponibles</p>
                <button class="btn-carrito" onclick="agregarCarrito('${p.nombre}')">Agregar al carrito</button>
            </div>
        </div>
    `).join('');
}

function buscarProductos() {
    const texto = document.getElementById('buscarInput').value.toLowerCase();
    let f = productosActuales.filter(p => p.nombre.toLowerCase().includes(texto) || p.descripcion.toLowerCase().includes(texto));
    if (categoriaActual) f = f.filter(p => p.categoria === categoriaActual);
    mostrarProductos(f);
}

function filtrarCategoria(categoria, btn) {
    categoriaActual = categoria;
    document.querySelectorAll('.filtro').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    document.getElementById('buscarInput').value = '';
    if (!categoria) mostrarProductos(productosActuales);
    else mostrarProductos(productosActuales.filter(p => p.categoria === categoria));
}

function ordenarProductos() {
    const valor = document.getElementById('ordenar').value;
    let copia = [...productosActuales];
    if (valor === 'menor') copia.sort((a,b) => a.precio - b.precio);
    if (valor === 'mayor') copia.sort((a,b) => b.precio - a.precio);
    if (valor === 'nombre') copia.sort((a,b) => a.nombre.localeCompare(b.nombre));
    if (categoriaActual) copia = copia.filter(p => p.categoria === categoriaActual);
    mostrarProductos(copia);
}

function verDetalle(id) {
    const p = productosActuales.find(x => x._id === id);
    if (!p) return;
    document.getElementById('catalogo').style.display = 'none';
    document.getElementById('admin').style.display = 'none';
    document.getElementById('detalle').style.display = 'block';

    document.getElementById('detalleProducto').innerHTML = `
        <div class="detalle-grid">
            <div><img src="${p.imagen}" alt="${p.nombre}"></div>
            <div class="detalle-info">
                <p class="breadcrumb">Inicio / Catálogo / ${p.categoria}</p>
                <span class="badge-cat">${p.categoria}</span>
                <h2>${p.nombre}</h2>
                <p class="estrellas">★★★★★ <span style="color:#666">(4.8) • 124 reseñas</span></p>
                <p>${p.descripcion}</p>
                <p class="precio-grande">RD$ ${p.precio.toLocaleString()}</p>
                <p class="stock">● En stock • ${p.stock} disponibles</p>
                <div class="cantidad">
                    <span>Cantidad:</span>
                    <button onclick="cambiarCant(-1)">-</button>
                    <span id="cant">1</span>
                    <button onclick="cambiarCant(1)">+</button>
                </div>
                <button class="btn-agregar-detalle" onclick="agregarCarrito('${p.nombre}')">Agregar al carrito</button>
                <button class="btn-comprar">Comprar ahora</button>
                <div class="especs">
                    <p><strong>Especificaciones:</strong></p>
                    <p>✓ Categoría: ${p.categoria}</p>
                    <p>✓ Garantía: 1 año</p>
                    <p>✓ Envío gratis en Santo Domingo</p>
                    <p>✓ Devolución 30 días</p>
                </div>
            </div>
        </div>
    `;
    window.scrollTo(0,0);
}

let cantidadActual = 1;
function cambiarCant(n) {
    cantidadActual = Math.max(1, cantidadActual + n);
    document.getElementById('cant').textContent = cantidadActual;
}
function volverCatalogo() { mostrarProductos(productosActuales); }
function agregarCarrito(nombre) { alert(`✅ ${nombre} agregado al carrito - Lo conecta el Integrante 3`); }

// ADMIN
function mostrarAdmin() {
    document.getElementById('catalogo').style.display = 'none';
    document.getElementById('detalle').style.display = 'none';
    document.getElementById('admin').style.display = 'block';
    mostrarListaAdmin();
}
function mostrarListaAdmin() {
    const c = document.getElementById('listaAdmin');
    if (!c) return;
    c.innerHTML = productosActuales.map(p => `
        <div class="item-admin">
            <span><strong>${p.nombre}</strong> - RD$ ${p.precio.toLocaleString()} - ${p.categoria} - Stock: ${p.stock}</span>
            <div>
                <button class="btn-editar" onclick="editarProducto('${p._id}')">Editar</button>
                <button class="btn-eliminar" onclick="eliminarProducto('${p._id}', '${p.nombre}')">Eliminar</button>
            </div>
        </div>
    `).join('');
}
document.getElementById('formProducto').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('productoId').value;
    const producto = {
        nombre: document.getElementById('nombre').value,
        descripcion: document.getElementById('descripcion').value,
        precio: parseFloat(document.getElementById('precio').value),
        categoria: document.getElementById('categoria').value,
        stock: parseInt(document.getElementById('stock').value),
        imagen: document.getElementById('imagen').value
    };
    try {
        const url = id ? `${API_URL}/${id}` : API_URL;
        const res = await fetch(url, { method: id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(producto) });
        if (!res.ok) throw new Error('Sin backend');
        alert('✅ Guardado en MongoDB');
    } catch {
        if (id) { const i = productosActuales.findIndex(p => p._id === id); productosActuales[i] = { ...producto, _id: id }; }
        else productosActuales.push({ ...producto, _id: Date.now().toString() });
        alert('✅ Guardado (modo ejemplo - pendiente MongoDB)');
    }
    limpiarFormulario(); mostrarProductos(productosActuales); mostrarListaAdmin();
});
function editarProducto(id) {
    const p = productosActuales.find(x => x._id === id);
    document.getElementById('productoId').value = p._id;
    document.getElementById('nombre').value = p.nombre;
    document.getElementById('descripcion').value = p.descripcion;
    document.getElementById('precio').value = p.precio;
    document.getElementById('categoria').value = p.categoria;
    document.getElementById('stock').value = p.stock;
    document.getElementById('imagen').value = p.imagen;
    window.scrollTo(0,0);
}
async function eliminarProducto(id, nombre) {
    if (!confirm(`¿Eliminar ${nombre}?`)) return;
    try { await fetch(`${API_URL}/${id}`, { method: 'DELETE' }); } catch {}
    productosActuales = productosActuales.filter(p => p._id !== id);
    mostrarListaAdmin(); mostrarProductos(productosActuales);
    alert('✅ Producto eliminado');
}
function limpiarFormulario() {
    document.getElementById('formProducto').reset();
    document.getElementById('productoId').value = '';
}
// --- NAVEGACIÓN SUPERIOR ---
function quitarActiveNav() {
    document.querySelectorAll('header nav a').forEach(a => a.classList.remove('active'));
}
// --- NAVEGACIÓN INICIO / CATALOGO ---
function quitarActiveNav() {
    document.querySelectorAll('header nav a').forEach(a => a.classList.remove('active'));
}
function irInicio(el) {
    quitarActiveNav(); el.classList.add('active');
    document.getElementById('inicio').style.display = 'block';
    document.getElementById('catalogo').style.display = 'none';
    document.getElementById('detalle').style.display = 'none';
    document.getElementById('admin').style.display = 'none';
    const destacados = productosActuales.slice(0, 4);
    const cont = document.getElementById('destacados');
    cont.innerHTML = destacados.map(p => `
        <div class="tarjeta">
            <img src="${p.imagen}" onclick="verDetalle('${p._id}')">
            <div class="tarjeta-contenido">
                <span class="badge-cat">${p.categoria}</span>
                <h3>${p.nombre}</h3>
                <p class="precio">RD$ ${p.precio.toLocaleString()}</p>
                <button class="btn-carrito" onclick="agregarCarrito('${p.nombre}')">Agregar al carrito</button>
            </div>
        </div>
    `).join('');
    window.scrollTo(0,0);
}
function irCatalogo(el) {
    if (el) { quitarActiveNav(); el.classList.add('active'); }
    document.getElementById('inicio').style.display = 'none';
    document.getElementById('catalogo').style.display = 'block';
    document.getElementById('detalle').style.display = 'none';
    document.getElementById('admin').style.display = 'none';
    mostrarProductos(productosActuales);
}
function irCatalogoYFiltrar(categoria) {
    const linkCatalogo = document.querySelector('header nav a:nth-child(2)');
    irCatalogo(linkCatalogo);
    const btnFiltro = document.querySelector(`.filtro[data-cat="${categoria}"]`);
    filtrarCategoria(categoria, btnFiltro);
}

function irOfertas(el) {
    quitarActiveNav(); el.classList.add('active');
    alert('🔥 Ofertas: Esta parte la hará otro integrante o es visual por ahora');
    volverCatalogo();
}
function irCuenta(el) {
    quitarActiveNav(); el.classList.add('active');
    alert('👤 Mi Cuenta: Esta parte es del Integrante 1 - Login / Registro');
    volverCatalogo();
}

// --- PAGINACIÓN ---
let paginaActual = 1;
const porPagina = 4;

function cambiarPagina(pag) {
    paginaActual = pag;
    document.querySelectorAll('.paginacion button').forEach(b => b.classList.remove('active'));
    const btn = document.getElementById('pag' + pag);
    if (btn) btn.classList.add('active');

    // Mostrar solo 4 productos por página
    let lista = productosActuales;
    if (categoriaActual) lista = lista.filter(p => p.categoria === categoriaActual);

    const inicio = (pag - 1) * porPagina;
    const fin = inicio + porPagina;
    const pagina = lista.slice(inicio, fin);

    // Reusamos mostrarProductos pero sin resetear página
    const cont = document.getElementById('listaProductos');
    document.getElementById('catalogo').style.display = 'block';
    document.getElementById('detalle').style.display = 'none';
    document.getElementById('admin').style.display = 'none';
    document.getElementById('resultadoTexto').textContent = `Mostrando ${pagina.length} de ${lista.length} productos - Página ${pag}`;

    cont.innerHTML = pagina.map(p => `
        <div class="tarjeta">
            <img src="${p.imagen}" onclick="verDetalle('${p._id}')" onerror="this.src='https://via.placeholder.com/400x200?text=NexaTech'">
            <div class="tarjeta-contenido">
                <span class="badge-cat">${p.categoria}</span>
                <h3>${p.nombre}</h3>
                <p class="desc">${p.descripcion}</p>
                <p class="precio">RD$ ${p.precio.toLocaleString()}</p>
                <p class="stock">● En stock • ${p.stock} disponibles</p>
                <button class="btn-carrito" onclick="agregarCarrito('${p.nombre}')">Agregar al carrito</button>
            </div>
        </div>
    `).join('');
    window.scrollTo(0,0);
}