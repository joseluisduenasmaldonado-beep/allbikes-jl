const { Router } = require('express');
const ctrl = require('../controllers/bicicletas.controller');
const h = require('../middlewares/asyncHandler');

const router = Router();

router.get('/', h(ctrl.listar));
router.get('/:id', h(ctrl.obtener));
router.post('/', h(ctrl.crear));
router.put('/:id', h(ctrl.actualizar));
router.delete('/:id', h(ctrl.eliminar));

module.exports = router;
