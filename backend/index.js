require("dotenv").config({ path: __dirname + "/.env" });

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();

app.use(cors());
app.use(express.json());

// Conexão com PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.DB_PORT,
});

// -------------------- AUTOCOMPLETE (BANCO) --------------------
app.get("/produtos", async (req, res) => {
  const q = (req.query.q || "").toLowerCase();

  try {
    const result = await pool.query(
      `SELECT id, nome, modelo, preco
       FROM produtos
       WHERE LOWER(nome) LIKE $1
       ORDER BY nome ASC
       LIMIT 5`,
      [`%${q}%`]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Erro ao buscar produtos:", err);
    res.status(500).json({ error: "Erro ao consultar produtos" });
  }
});

// -------------------- SALVAR FORMULÁRIO --------------------
app.post("/form", async (req, res) => {
  const { nome, email, idade, produto_id } = req.body;

  try {
    await pool.query(
      `INSERT INTO usuarios (nome, email, idade, produto_id)
       VALUES ($1, $2, $3, $4)`,
      [nome, email, idade, produto_id || null]
    );

    res.json({ message: "Formulário salvo com sucesso!" });
  } catch (err) {
    console.error("Erro ao salvar usuário:", err);
    res.status(500).json({ error: "Erro ao salvar dados" });
  }
});

app.listen(process.env.BACKEND_PORT || 3000, () => {
  console.log("🚀 Backend rodando em http://localhost:3000");
});
