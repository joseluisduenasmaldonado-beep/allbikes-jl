const { Router } = require('express');
const ctrl = require('../controllers/reservas.controller');
const h = require('../middlewares/asyncHandler');
const { limitarFormulario, soloAdmin } = require('../middlewares/seguridad');

const router = Router();

router.get('/', soloAdmin, h(ctrl.listar));
router.post('/', limitarFormulario(), h(ctrl.crear));
router.patch('/:id/estado', soloAdmin, h(ctrl.cambiarEstado));
router.delete('/:id', soloAdmin, h(ctrl.eliminar));

module.exports = router;
