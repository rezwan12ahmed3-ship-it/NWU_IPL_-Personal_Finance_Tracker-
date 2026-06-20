const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

const listBudgets = asyncHandler(async (req, res) => {
  const month = req.query.month || currentMonth();

  const [rows] = await pool.query(
    `SELECT b.id, b.category, b.amount AS budget,
            COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount ELSE 0 END), 0) AS spent,
            b.month
     FROM budgets b
     LEFT JOIN transactions t
       ON t.user_id = b.user_id
      AND t.category = b.category
      AND DATE_FORMAT(t.transaction_date, '%Y-%m') = b.month
     WHERE b.user_id = ? AND b.month = ?
     GROUP BY b.id, b.category, b.amount, b.month
     ORDER BY b.category`,
    [req.user.id, month]
  );

  const budgets = rows.map((row) => {
    const remaining = Number(row.budget) - Number(row.spent);
    const percentage = Number(row.budget) > 0 ? Math.round((Number(row.spent) / Number(row.budget)) * 100) : 0;
    let status = 'Healthy';
    if (percentage >= 100) status = 'Neutral';
    if (percentage > 100) status = 'Over Budget';
    return { ...row, remaining, percentage, status };
  });

  res.json({ month, budgets });
});

const saveBudget = asyncHandler(async (req, res) => {
  const { category, amount, month } = req.body;
  const budgetMonth = month || currentMonth();

  if (!category || !amount) {
    res.status(400);
    throw new Error('Category and amount are required');
  }

  await pool.query(
    `INSERT INTO budgets (user_id, category, amount, month)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE amount = VALUES(amount)`,
    [req.user.id, category, Number(amount), budgetMonth]
  );

  res.status(201).json({ message: 'Budget saved successfully' });
});

const deleteBudget = asyncHandler(async (req, res) => {
  const [result] = await pool.query('DELETE FROM budgets WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!result.affectedRows) {
    res.status(404);
    throw new Error('Budget not found');
  }
  res.json({ message: 'Budget deleted successfully' });
});

module.exports = { listBudgets, saveBudget, deleteBudget };
