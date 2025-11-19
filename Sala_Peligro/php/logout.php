<?php
session_start();

$_SESSION = array(); //vaciamos el array de sesion con la información

session_destroy(); //destruimos la sesion en servidor

header('Content-Type: application/json; charset=utf-8');
echo json_encode(['status' => 'success', 'message' => 'Sesión cerrada']);

?>