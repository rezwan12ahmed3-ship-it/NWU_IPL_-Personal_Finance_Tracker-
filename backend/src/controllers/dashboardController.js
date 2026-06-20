const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

const summary = asyncHandler(async (req, res) => {
  const [totals] = await pool.query(
    `SELECT
       COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS totalIncome,
       COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS totalExpense
     FROM transactions
     WHERE user_id = ?`,
    [req.user.id]
  );

  const totalIncome = Number(totals[0].totalIncome);
  const totalExpense = Number(totals[0].totalExpense);

  const [monthly] = await pool.query(
    `SELECT DATE_FORMAT(transaction_date, '%b') AS month,
            SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
            SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
     FROM transactions
     WHERE user_id = ?
     GROUP BY DATE_FORMAT(transaction_date, '%Y-%m'), DATE_FORMAT(transaction_date, '%b')
     ORDER BY MIN(transaction_date)
     LIMIT 6`,
    [req.user.id]
  );

  const [categoryExpense] = await pool.query(
    `SELECT category, SUM(amount) AS amount
     FROM transactions
     WHERE user_id = ? AND type = 'expense'
     GROUP BY category
     ORDER BY amount DESC`,
    [req.user.id]
  );

  res.json({
    totals: {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
    },
    monthly,
    categoryExpense,
  });
});

module.exports = { summary };
