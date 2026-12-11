
const express = require('express');
const router = express.Router();

const {
    registrar,
    login
} = require('../controllers/authControllers');

const verificarToken = require('../middleware/verificarToken');
const verificarRol = require('../middleware/verificarRol');
// Ruta para registrar un cliente
router.post('/registro', registrar);

// Ruta para iniciar sesión
router.post('/login', login);

// Ruta protegida para usuarios autenticados
router.get('/perfil', verificarToken, (req, res) => {
    res.status(200).json({
        mensaje: 'Acceso autorizado',
        usuario: req.usuario
    });
});

// Ruta exclusiva para administradores
router.get('/admin', verificarToken, verificarRol('admin'), (req, res) => {
    res.status(200).json({
        mensaje: 'Acceso de administrador autorizado'
    });
});

module.exports = router;
