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

$anio  = isset($_GET['anio']) ? (int)$_GET['anio'] : 0;
$mes = isset($_GET['mes']) ? (int)$_GET['mes'] : 0;

//por defecto ponemos año 2025 y noviembre
if ($anio <= 0)  $anio  = (int)date('Y');
if ($mes <= 0) $mes = 11;

//query con subconsultas
$sql = "SELECT id_reserva, id_usuario, id_docente, fecha_hora, sesion_especial, evaluacion_prevista,
        (SELECT apodo FROM usuarios WHERE usuarios.id_usuario = reservas.id_usuario) AS usuario_normal, 
        (SELECT nombre FROM docentes WHERE docentes.id_docente = reservas.id_docente) AS docente_nombre 
        FROM reservas WHERE YEAR(fecha_hora) = $anio AND MONTH(fecha_hora) = $mes ORDER BY fecha_hora";

$resultado = $conexion->query($sql);
$sesiones = [];

if ($resultado) {
    while ($fila = $resultado->fetch_assoc()) {
        $fecha_hora = $fila['fecha_hora']; // YYYY-MM-DD HH:MM:SS
        $fecha = substr($fecha_hora, 0, 10); //desde el indice 0, 10 caracteres
        $hora  = substr($fecha_hora, 11, 5); //desde el índice 11, 5 caracteres

        //permisos: admin ve todo, docente solo sus sesiones
        $puede_ver_detalle = false;
        if ($rol_sesion === 'admin') {
            $puede_ver_detalle = true;
        } elseif ($rol_sesion === 'docente') {
            if ((int)$fila['id_docente'] === $id_sesion) {
                $puede_ver_detalle = true;
            }
        }
        $nombre_usuario = $fila['usuario_normal'];
        if ($nombre_usuario === null || $nombre_usuario === '') {
            $nombre_usuario = $fila['docente_nombre'];
        }
        //array de arrays con todas las reservas en formato json para el JS
        $sesiones[] = [
            'id_reserva' => (int)$fila['id_reserva'],
            'fecha' => $fecha,
            'hora' => $hora,
            'sesion_especial' => (int)$fila['sesion_especial'],
            'evaluacion_prevista' => (int)$fila['evaluacion_prevista'],
            'usuario' => $nombre_usuario,
            'puede_ver_detalle'  => $puede_ver_detalle
        ];
    }
}

echo json_encode(['status' => 'success', 'sesiones' => $sesiones]);

$conexion->close();
