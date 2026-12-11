const express = require('express');
const router = express.Router();

const {
    obtenerProductos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require('../controllers/productoController');

// RUTAS PÚBLICAS - Catálogo
// Ver todos los productos - con búsqueda y filtro
// Ejemplo: /productos?buscar=iphone&categoria=Celulares
router.get('/', obtenerProductos);

// Ver un producto por ID - para el detalle
router.get('/:id', obtenerProductoPorId);

// RUTAS DE ADMINISTRADOR - Gestión de productos
// NOTA: La protección con JWT la agregará el Integrante 1
// Por ahora quedan abiertas para que puedas probar tu parte

// Crear un producto
router.post('/', crearProducto);

// Editar un producto
router.put('/:id', actualizarProducto);

// Eliminar un producto
router.delete('/:id', eliminarProducto);

module.exports = router;
