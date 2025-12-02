<?php
include "conexao.php"; // contém $pdo

$nome  = $_POST["nome"];
$email = $_POST["email"];
$senha = $_POST["senha"];

// 🔐 Criptografar a senha
$senha_hash = password_hash($senha, PASSWORD_DEFAULT);

// Inserir no banco
$stmt = $pdo->prepare("
    INSERT INTO usuarios (nome, email, senha_hash)
    VALUES (?, ?, ?)
");

if ($stmt->execute([$nome, $email, $senha_hash])) {
    echo "Usuário cadastrado com sucesso!";
} else {
    echo "Erro ao cadastrar usuário.";
}
