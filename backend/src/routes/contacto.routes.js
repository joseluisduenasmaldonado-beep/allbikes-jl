const { Router } = require('express');
const ctrl = require('../controllers/contacto.controller');
const h = require('../middlewares/asyncHandler');

const router = Router();

router.post('/', h(ctrl.crear));
router.get('/', h(ctrl.listar));

module.exports = router;
