<?php
session_start();
include "conexao.php";

$email = $_POST["email"];
$senha = $_POST["senha"];

// busca usuário
$stmt = $pdo->prepare("SELECT * FROM usuarios WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    echo "Usuário não encontrado.";
    exit;
}

// verificar senha
if (password_verify($senha, $user["senha_hash"])) {

    // cria sessão
    $_SESSION["user_id"] = $user["id"];
    $_SESSION["email"] = $user["email"];

    echo "Login realizado com sucesso!";
} else {
    echo "Senha incorreta.";
}
