const router = require('express').Router();
const c = require('../controllers/resourceController');

// '/summary' must be declared before '/:id', otherwise "summary" is treated as an id.
router.get('/summary', c.summary);
router.route('/').get(c.list).post(c.create);
router.route('/:id').put(c.update).delete(c.remove);

module.exports = router;
