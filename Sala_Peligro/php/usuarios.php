<?php
include("BD-1.php");
$database = 'sala_peligro';

$sql = "SELECT id_usuario, apodo, nivel FROM usuarios ORDER BY nivel";

$resultado = $conexion->query($sql);

$usuarios = array();
while($row = $resultado->fetch_assoc()){
    $usuarios[] = $row;
}

header('Content-Type: application/json');
echo json_encode($usuarios);
?>