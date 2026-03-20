const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'sua_senha',
    database: 'financeiro'
});

db.connect(err => {
    if (err) {
        console.error('Erro ao conectar ao MySQL:', err);
        return;
    }
    console.log('Conectado ao MySQL');
});

// Login
app.post('/login', (req, res) => {
    const { email, senha } = req.body;
    
    db.query(
        'SELECT * FROM usuarios WHERE email = ? AND senha = ?',
        [email, senha],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            if (results.length > 0) {
                const usuario = results[0];
                res.json({
                    success: true,
                    usuario: {
                        id: usuario.id,
                        nome: usuario.nome,
                        email: usuario.email
                    }
                });
            } else {
                res.json({ success: false, message: 'E-mail ou senha inválidos' });
            }
        }
    );
});

// Cadastro de usuário
app.post('/usuario', (req, res) => {
    const { nome, email, senha } = req.body;
    
    db.query(
        'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
        [nome, email, senha],
        (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    res.status(400).json({ error: 'E-mail já cadastrado' });
                } else {
                    res.status(500).json({ error: err.message });
                }
                return;
            }
            
            res.json({ success: true, id: result.insertId });
        }
    );
});

// Listar contas do usuário
app.get('/contas', (req, res) => {
    const usuarioId = req.query.usuario_id;
    
    db.query(
        'SELECT * FROM contas WHERE usuario_id = ? ORDER BY data_cadastro DESC',
        [usuarioId],
        (err, results) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            res.json(results);
        }
    );
});

// Cadastrar conta
app.post('/contas', (req, res) => {
    const { descricao, valor, tipo, usuario_id } = req.body;
    
    db.query(
        'INSERT INTO contas (descricao, valor, tipo, usuario_id) VALUES (?, ?, ?, ?)',
        [descricao, valor, tipo, usuario_id],
        (err, result) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            res.json({ success: true, id: result.insertId });
        }
    );
});

// Excluir conta
app.delete('/contas/:id', (req, res) => {
    const id = req.params.id;
    
    db.query(
        'DELETE FROM contas WHERE id = ?',
        [id],
        (err, result) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            res.json({ success: true });
        }
    );
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});