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
if ($id_reserva <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'ID de reserva no válido']);
    exit;
    $conexion->close();
}

// Cargar la reserva limitada a 1 linea
$sql = "SELECT id_reserva, id_docente, fecha_hora, sesion_especial
    FROM reservas WHERE id_reserva = $id_reserva LIMIT 1";

$resultado = $conexion->query($sql);

if (!$resultado || $resultado->num_rows === 0) {
    echo json_encode(['status' => 'error', 'message' => 'Reserva no encontrada']);
    exit;
    $conexion->close();
}

$sesion = $resultado->fetch_assoc();

//comprobamos condiciones
$es_pasada   = (strtotime($sesion['fecha_hora']) < time()); //convrtimos la fecha a tiempo de timestamp y lo compara con el timestam de ahora (time) para ver si es en el pasado
$es_especial = ((int)$sesion['sesion_especial'] === 1);

if ($es_pasada || $es_especial) {
    echo json_encode(['status' => 'error', 'message' => 'Esta sesión no se puede borrar']);
    exit;
    $conexion->close();
}

// Permisos
$puede_borrar = false;
if ($rol_sesion === 'admin') {
    $puede_borrar = true;
} elseif ($rol_sesion === 'docente' && (int)$sesion['id_docente'] === $id_sesion) {
    $puede_borrar = true;
}

if (!$puede_borrar) {
    echo json_encode(['status' => 'error', 'message' => 'No tienes permiso para borrar esta sesión']);
    exit;
    $conexion->close();
}

//borramos amenazas asociadas
$sqlBorrarAmenazas = "DELETE FROM reserva_amenazas WHERE id_reserva = $id_reserva";
$conexion->query($sqlBorrarAmenazas);

//y borramos la reserva
$sqlBorrarReserva = "DELETE FROM reservas WHERE id_reserva = $id_reserva";
if ($conexion->query($sqlBorrarReserva)) {
    echo json_encode(['status' => 'success']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Error al borrar la reserva']);
}

$conexion->close();
