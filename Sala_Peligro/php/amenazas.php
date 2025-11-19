<?php
include("BD-1.php");

$sql = "SELECT id_amenaza, nombre, dificultad AS nivel FROM amenazas ORDER BY nombre";
$comprobar = $conexion->query($sql);

$amenazas = array();
while ($tupla = $comprobar->fetch_assoc()) {
    //claves normalizadas para el JS (nivel en lugar de dificultad)
    $amenazas[] = array(
        'id_amenaza' => (int)$tupla['id_amenaza'],
        'nombre' => $tupla['nombre'],
        'nivel' => (int)$tupla['nivel']
    );
}

header('Content-Type: application/json; charset=utf-8');
echo json_encode($amenazas);

$conexion->close();
