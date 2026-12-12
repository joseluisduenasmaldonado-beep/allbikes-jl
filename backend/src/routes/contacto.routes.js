const { Router } = require('express');
const ctrl = require('../controllers/contacto.controller');
const h = require('../middlewares/asyncHandler');
const { limitarFormulario } = require('../middlewares/seguridad');

const router = Router();

router.post('/', limitarFormulario(), h(ctrl.crear));
router.get('/', h(ctrl.listar));

module.exports = router;
