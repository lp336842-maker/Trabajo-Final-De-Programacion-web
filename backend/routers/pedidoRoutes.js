const express = require("express");
const router = express.Router();
const soloAdmin = require("../middleware/soloAdmin");

const {
    crearPedido,
    listarMisPedidos,
    listarTodosLosPedidos,
    cambiarEstadoPedido
} = require("../controllers/pedidoController");

router.post("/", crearPedido);
router.get("/mis-pedidos", listarMisPedidos);
router.get("/", soloAdmin, listarTodosLosPedidos);
router.put("/:id/estado", soloAdmin, cambiarEstadoPedido);

module.exports = router;
