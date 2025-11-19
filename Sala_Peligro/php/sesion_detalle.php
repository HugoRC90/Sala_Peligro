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

$id_reserva = isset($_GET['id_reserva']) ? (int)$_GET['id_reserva'] : 0;
if ($id_reserva <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'ID de reserva no válido']);
    exit;
    $conexion->close();
}

// Datos principales de la reserva con SUBCONSULTAS
$sql = " SELECT id_reserva, id_usuario, id_docente, fecha_hora, sesion_especial, objetivo_entrenamiento, evaluacion_prevista,
        (SELECT apodo FROM usuarios WHERE usuarios.id_usuario = reservas.id_usuario) AS usuario,
        (SELECT nivel FROM usuarios WHERE usuarios.id_usuario = reservas.id_usuario) AS nivel_usuario,
        (SELECT nombre FROM docentes WHERE docentes.id_docente = reservas.id_docente) AS docente
    FROM reservas WHERE id_reserva = $id_reserva LIMIT 1"; //asegurarnos que solo devuelve una fila

$resultado = $conexion->query($sql);

if (!$resultado || $resultado->num_rows === 0) {
    echo json_encode(['status' => 'error', 'message' => 'Reserva no encontrada']);
    exit;
    $conexion->close();
}

$sesion = $resultado->fetch_assoc();

//comprobar permisos para ver
$puede_ver = false;
if ($rol_sesion === 'admin') {
    $puede_ver = true;
} elseif ($rol_sesion === 'docente') {
    if ((int)$sesion['id_docente'] === $id_sesion) {
        $puede_ver = true;
    }
}

if (!$puede_ver) {
    echo json_encode(['status' => 'error', 'message' => 'No tienes permiso para ver esta sesión']);
    exit;
    $conexion->close();
}

//vemos si la sesión es pasada o futura
$es_pasada   = (strtotime($sesion['fecha_hora']) < time());
$es_especial = ((int)$sesion['sesion_especial'] === 1);

//permisos de edición y borrado
$puede_editar = false;
$puede_borrar = false;

if (!$es_pasada && !$es_especial) {
    if ($rol_sesion === 'admin') {
        $puede_editar = true;
        $puede_borrar = true;
    } elseif ($rol_sesion === 'docente' && (int)$sesion['id_docente'] === $id_sesion) {
        $puede_editar = true;
        $puede_borrar = true;
    }
}

//Amenazas de la sesión con SUBCONSULTAS
// OJO: en la tabla amenazas la columna se llama 'dificultad' (1–5).
// La devolvemos con el alias 'nivel' para que el JS pueda usar a.nivel.
$sqlAmenazas = "SELECT ra.id, ra.id_amenaza, ra.rol, ra.intensidad,
        (SELECT nombre FROM amenazas WHERE amenazas.id_amenaza = ra.id_amenaza) AS nombre,
        (SELECT dificultad FROM amenazas WHERE amenazas.id_amenaza = ra.id_amenaza) AS nivel
    FROM reserva_amenazas ra WHERE ra.id_reserva = $id_reserva";

$resAmenazas = $conexion->query($sqlAmenazas);

$amenazas = [];
if ($resAmenazas) {
    while ($filaA = $resAmenazas->fetch_assoc()) {
        //array de arrays en JSON para el js con la info de la amenaza
        $amenazas[] = ['id_amenaza' => (int)$filaA['id_amenaza'],'nombre' => $filaA['nombre'],
            'rol' => $filaA['rol'],'intensidad' => (int)$filaA['intensidad'],'nivel' => (int)$filaA['nivel']];
    }
}
//array de arrays con la infor de la reserva y amenazas
$respuesta = ['status' => 'success','sesion' => [ 'id_reserva' => (int)$sesion['id_reserva'],'fecha_hora' => $sesion['fecha_hora'],
        'usuario' => $sesion['usuario'], 'nivel_usuario' => (int)$sesion['nivel_usuario'],'docente' => $sesion['docente'],
        'sesion_especial' => (int)$sesion['sesion_especial'],'objetivo' => $sesion['objetivo_entrenamiento'], 'evaluacion_prevista' => (int)$sesion['evaluacion_prevista'],
        'amenazas' => $amenazas,'puede_editar' => $puede_editar,'puede_borrar' => $puede_borrar]];

echo json_encode($respuesta);

$conexion->close();
