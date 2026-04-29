const express = require('express')
const router = express.Router()  
const { listarAlunos, buscarAluno, criarAluno, atualizarAluno, deleteAluno } = require('./alunos') // fazendo minha requisicao do componente alunos, pegando todas as funcoes;
const { autenticar } = require('./middlewares.js')
const db = require('./.env/pg')

router.get('/', async (req, res) => {
  try{
    const result = await db.query('SELECT * FROM alunos ORDER BY id ASC')
    res.json(result.rows.map(({ password, ...aluno }) => aluno))
  } catch (err) {
    console.error(err)
    res.status(500).send('Erro ao buscar alunos')
  }
})

router.get('/:id', async(req, res) => {
  const {id} = req.params;
  try {
    const result = await db.query('SELECT * FROM alunos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Aluno nao encontrado!' })
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(503).send("Erro no servidor");
  }
});

router.post('/', autenticar, async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email) {
    return res.status(400).send("nome e email sao obrigatorios.");
  }

  const query = ` 
    INSERT INTO alunos (name, email, password)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;
  try {
    const result = await db.query(query, [name, email, password]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err); 
    res.status(500).send("Erro no servidor");
    }
  });

router.put('/:id', autenticar, async (req, res) => {
  const  {id} = req.params;
  const { name, email } = req.body;

  try {
    const currentAlunoResult = await db.query(
      'SELECT * FROM alunos WHERE id = $1',
      [id],
    );
    if (currentAlunoResult.rows.length === 0) {
      return res.status(404).send("tarefa nao encontrada.");
    }

    const currentAluno = currentAlunoResult.rows[0];

    const newName = name || currentAluno.name;
    const newEmail = email || currentAluno.email;

    const updateQuery = `
      UPDATE alunos
      SET name = $1, email = $2
      WHERE id = $3
      RETURNING *;
    `;
    const values = [newName, newEmail, id];

    const result = await db.query(updateQuery, values);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro no servidor");
  }
});
// DELETE
router.delete('/:id', autenticar, async (req, res) => {
  const idAluno = Number(req.params.id)

  try {
    const result = await db.query(
      "DELETE FROM alunos WHERE id = $1 RETURNING *", [idAluno],
    );

    if (result.rows.length === 0) {
      return res.status(404).send("tarefa nao encontrada.");
    }

    res.status(204).send();
  } catch {err} {
    console.error(err);
    res.status(500).send("Erro no servidor");
  }
});
module.exports = router