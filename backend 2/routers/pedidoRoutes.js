// Luis Angel Pimentel Clase 2024-2573
const express = require("express");
const router = express.Router();

const {
    crearPedido,
    listarMisPedidos,
    listarTodosLosPedidos,
    cambiarEstadoPedido
} = require("../controllers/pedidoController");

router.post("/", crearPedido);

router.get("/mis-pedidos", listarMisPedidos);

router.get("/", listarTodosLosPedidos);

router.put("/:id/estado", cambiarEstadoPedido);

module.exports = router;