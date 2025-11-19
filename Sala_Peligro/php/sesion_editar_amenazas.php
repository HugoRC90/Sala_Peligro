<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

include('BD-1.php');

if (!isset($_SESSION['rol'])) {
    echo json_encode(['status' => 'error', 'message' => 'Usuario no autentificado']);
    exit;
    $conexion->close();
}

$rol_sesion = $_SESSION['rol'];
$id_sesion  = isset($_SESSION['id']) ? (int)$_SESSION['id'] : 0;

$id_reserva = isset($_POST['id_reserva']) ? (int)$_POST['id_reserva'] : 0;
$amenazas_json = isset($_POST['amenazas_json']) ? $_POST['amenazas_json'] : '';

if ($id_reserva <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'ID de reserva no válido']);
    exit;
    $conexion->close();
}

if ($amenazas_json === '') {
    echo json_encode(['status' => 'error', 'message' => 'No se han recibido amenazas']);
    exit;
    $conexion->close();
}

//comprobamos reserva LIMITaso a una línea
$sql = "SELECT id_reserva, id_docente, fecha_hora, sesion_especial
    FROM reservas WHERE id_reserva = $id_reserva LIMIT 1";

$resultado = $conexion->query($sql);

if (!$resultado || $resultado->num_rows === 0) {
    echo json_encode(['status' => 'error', 'message' => 'Reserva no encontrada']);
    exit;
    $conexion->close();
}

$sesion = $resultado->fetch_assoc();

$es_pasada   = (strtotime($sesion['fecha_hora']) < time());
$es_especial = ((int)$sesion['sesion_especial'] === 1);

if ($es_pasada || $es_especial) {
    echo json_encode(['status' => 'error', 'message' => 'Esta sesión no se puede editar']);
    exit;
    $conexion->close();
}

$puede_editar = false;
if ($rol_sesion === 'admin') {
    $puede_editar = true;
} elseif ($rol_sesion === 'docente' && (int)$sesion['id_docente'] === $id_sesion) {
    $puede_editar = true;
}

if (!$puede_editar) {
    echo json_encode(['status' => 'error', 'message' => 'No tienes permiso para editar esta sesión']);
    exit;
    $conexion->close();
}

$amenazas = json_decode($amenazas_json, true);
if (!is_array($amenazas)) {
    echo json_encode(['status' => 'error', 'message' => 'Formato de amenazas incorrecto']);
    exit;
    $conexion->close();
}

//borrar amenazas anteriores
$sqlBorrar = "DELETE FROM reserva_amenazas WHERE id_reserva = $id_reserva";
$conexion->query($sqlBorrar);

// Insertar nuevas amenazas como reservas.php
foreach ($amenazas as $a) {
    $id_amenaza = isset($a['id_amenaza']) ? (int)$a['id_amenaza'] : 0;
    $rol = isset($a['rol']) ? $conexion->real_escape_string($a['rol']) : '';
    $intensidad = isset($a['intensidad']) ? (int)$a['intensidad'] : 0;

    if ($id_amenaza <= 0 || $rol === '' || $intensidad <= 0) {
        continue; //por si alguna amenaza concreta tiene datos inválidos que siga con las demás
    }

    $sqlIns = " INSERT INTO reserva_amenazas (id_reserva, id_amenaza, rol, intensidad)
        VALUES ($id_reserva, $id_amenaza, '$rol', $intensidad)";
    $conexion->query($sqlIns);
}

echo json_encode(['status' => 'success']);

$conexion->close();
