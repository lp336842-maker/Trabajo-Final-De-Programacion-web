// Proteccion temporal para rutas de administrador mediante ADMIN_KEY.
// Cuando el modulo de autenticacion (JWT + roles) este integrado, reemplazar este
// middleware por el de verificacion de token y rol "admin".
module.exports = (req, res, next) => {
    const clave = process.env.ADMIN_KEY;

    if (!clave) {
        return res.status(500).json({
            mensaje: "ADMIN_KEY no esta configurada en el servidor"
        });
    }

    if (req.get("x-admin-key") !== clave) {
        return res.status(403).json({
            mensaje: "Acceso permitido solo a administradores"
        });
    }

    next();
};
