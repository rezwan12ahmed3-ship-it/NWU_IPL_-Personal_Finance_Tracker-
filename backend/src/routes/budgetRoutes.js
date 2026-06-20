const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { listBudgets, saveBudget, deleteBudget } = require('../controllers/budgetController');

router.use(protect);
router.route('/').get(listBudgets).post(saveBudget);
router.delete('/:id', deleteBudget);

module.exports = router;
