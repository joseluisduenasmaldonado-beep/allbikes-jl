const { Router } = require('express');
const ctrl = require('../controllers/ordenes.controller');
const h = require('../middlewares/asyncHandler');

const router = Router();

router.get('/', h(ctrl.listar));
router.get('/:id', h(ctrl.obtener));
router.post('/', h(ctrl.crear));
router.patch('/:id/estado', h(ctrl.cambiarEstado));
router.delete('/:id', h(ctrl.eliminar));

module.exports = router;
