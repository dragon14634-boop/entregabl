const pool = require('../config/db');

exports.createTramite = async (req, res) => {
  try {
    const { tipo, titulo, descripcion } = req.body;
    const id_usuario = req.user.id;
    const [result] = await pool.query('INSERT INTO tramites (id_usuario, tipo, titulo, descripcion) VALUES (?, ?, ?, ?)',
      [id_usuario, tipo, titulo, descripcion]);
    res.json({ id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error servidor' });
  }
};

exports.getMisTramites = async (req, res) => {
  try {
    const id_usuario = req.user.id;
    const [rows] = await pool.query('SELECT * FROM tramites WHERE id_usuario = ? ORDER BY creado_en DESC', [id_usuario]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error servidor' });
  }
};

// Admin: obtener trámites por estado, ordenados por prioridad desc
exports.getTramitesAdmin = async (req, res) => {
  try {
    const estado = req.query.estado; // opcional
    let sql = 'SELECT t.*, u.nombre as ciudadano FROM tramites t JOIN users u ON u.id = t.id_usuario';
    const params = [];
    if (estado) {
      sql += ' WHERE t.estado = ?';
      params.push(estado);
    }
    sql += ' ORDER BY prioridad DESC, creado_en DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error servidor' });
  }
};

exports.marcarLeido = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('UPDATE tramites SET estado = ? WHERE id = ?', ['Leído', id]);
    await pool.query('INSERT INTO tramite_historial (id_tramite, estado, nota) VALUES (?, ?, ?)', [id, 'Leído', 'Marcado como leído por admin']);
    res.json({ message: 'Marcado como leído' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error servidor' });
  }
};

exports.responderTramite = async (req, res) => {
  try {
    const { id } = req.params;
    const { respuesta } = req.body;
    await pool.query('UPDATE tramites SET respuesta = ?, estado = ? WHERE id = ?', [respuesta, 'Respondido', id]);
    await pool.query('INSERT INTO tramite_historial (id_tramite, estado, nota) VALUES (?, ?, ?)', [id, 'Respondido', respuesta]);
    res.json({ message: 'Respondido' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error servidor' });
  }
};

// Endpoint para actualizar prioridad (calculada externamente por modelo)
exports.updatePrioridad = async (req, res) => {
  try {
    const { id, prioridad } = req.body;
    await pool.query('UPDATE tramites SET prioridad = ? WHERE id = ?', [prioridad, id]);
    res.json({ message: 'Prioridad actualizada' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error servidor' });
  }
};
