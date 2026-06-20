const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

const allowedTypes = ['income', 'expense'];

const listTransactions = asyncHandler(async (req, res) => {
  const { category, type, startDate, endDate, search } = req.query;
  const params = [req.user.id];
  const conditions = ['user_id = ?'];

  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }
  if (type) {
    conditions.push('type = ?');
    params.push(type);
  }
  if (startDate) {
    conditions.push('transaction_date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('transaction_date <= ?');
    params.push(endDate);
  }
  if (search) {
    conditions.push('(category LIKE ? OR description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  const [rows] = await pool.query(
    `SELECT id, transaction_date, category, description, amount, type, created_at
     FROM transactions
     WHERE ${conditions.join(' AND ')}
     ORDER BY transaction_date DESC, id DESC`,
    params
  );

  res.json({ transactions: rows });
});

const createTransaction = asyncHandler(async (req, res) => {
  const { transaction_date, category, description, amount, type } = req.body;

  if (!transaction_date || !category || !amount || !type) {
    res.status(400);
    throw new Error('Date, category, amount and type are required');
  }
  if (!allowedTypes.includes(type)) {
    res.status(400);
    throw new Error('Type must be income or expense');
  }

  const [result] = await pool.query(
    `INSERT INTO transactions (user_id, transaction_date, category, description, amount, type)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, transaction_date, category, description || '', Math.abs(Number(amount)), type]
  );

  const [rows] = await pool.query('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [result.insertId, req.user.id]);
  res.status(201).json({ transaction: rows[0] });
});

const updateTransaction = asyncHandler(async (req, res) => {
  const { transaction_date, category, description, amount, type } = req.body;
  if (type && !allowedTypes.includes(type)) {
    res.status(400);
    throw new Error('Type must be income or expense');
  }

  const [existing] = await pool.query('SELECT id FROM transactions WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!existing.length) {
    res.status(404);
    throw new Error('Transaction not found');
  }

  await pool.query(
    `UPDATE transactions
     SET transaction_date = COALESCE(?, transaction_date),
         category = COALESCE(?, category),
         description = COALESCE(?, description),
         amount = COALESCE(?, amount),
         type = COALESCE(?, type)
     WHERE id = ? AND user_id = ?`,
    [transaction_date || null, category || null, description ?? null, amount ? Math.abs(Number(amount)) : null, type || null, req.params.id, req.user.id]
  );

  const [rows] = await pool.query('SELECT * FROM transactions WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.json({ transaction: rows[0] });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const [result] = await pool.query('DELETE FROM transactions WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!result.affectedRows) {
    res.status(404);
    throw new Error('Transaction not found');
  }
  res.json({ message: 'Transaction deleted successfully' });
});

module.exports = { listTransactions, createTransaction, updateTransaction, deleteTransaction };
