const { Router } = require('express');
const ctrl = require('../controllers/contacto.controller');
const h = require('../middlewares/asyncHandler');
const { limitarFormulario, soloAdmin } = require('../middlewares/seguridad');

const router = Router();

router.post('/', limitarFormulario(), h(ctrl.crear));
router.get('/', soloAdmin, h(ctrl.listar));

module.exports = router;
