const { Router } = require('express');
const ctrl = require('../controllers/reservas.controller');
const h = require('../middlewares/asyncHandler');
const { limitarFormulario } = require('../middlewares/seguridad');

const router = Router();

router.get('/', h(ctrl.listar));
router.post('/', limitarFormulario(), h(ctrl.crear));
router.patch('/:id/estado', h(ctrl.cambiarEstado));
router.delete('/:id', h(ctrl.eliminar));

module.exports = router;
