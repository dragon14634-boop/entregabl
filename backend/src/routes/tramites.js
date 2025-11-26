const express = require('express');
const router = express.Router();
const tramitesController = require('../controllers/tramitesController');
const authMiddleware = require('../middlewares/authMiddleware');

// rutas protegidas
router.post('/', authMiddleware, tramitesController.createTramite);
router.get('/mios', authMiddleware, tramitesController.getMisTramites);

// admin
router.get('/admin', authMiddleware, tramitesController.getTramitesAdmin);
router.put('/marcar-leido/:id', authMiddleware, tramitesController.marcarLeido);
router.put('/responder/:id', authMiddleware, tramitesController.responderTramite);
router.put('/update-prioridad', authMiddleware, tramitesController.updatePrioridad);

module.exports = router;
