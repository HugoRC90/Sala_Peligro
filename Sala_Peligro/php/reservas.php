<?php
session_start();
//le decimos al JS que le vamos a devolver un JSON
header('Content-Type: application/json; charset=utf-8');

include('BD-1.php');

//creamos las variables que envía JS registro_sesion en el formData
$id_usuario = isset($_POST['id_usuario']) ? (int) $_POST['id_usuario'] : 0;
$id_docente = isset($_POST['id_docente']) ? (int) $_POST['id_docente'] : 0;
$fecha_hora = isset($_POST['fecha_hora']) ? $_POST['fecha_hora'] : '';
$ahora = time(); //tiempo actual en timestamp 15051551515165 segundos...
$sesion_especial = isset($_POST['sesion_especial']) ? (int) $_POST['sesion_especial'] : 0;
$objetivo = isset($_POST['objetivo']) ? $conexion->real_escape_string(trim($_POST['objetivo'])) : '';
$evaluacion_prevista = isset($_POST['evaluacion_prevista']) ? (int) $_POST['evaluacion_prevista'] : 0;
$amenazas_json = isset($_POST['amenazas_json']) ? $_POST['amenazas_json'] : null;

//comprobamos que hay sesion iniciada y si no:
if (!isset($_SESSION['rol'])) {
    echo json_encode(['status' => 'error', 'message' => 'Usuario no autentificado']);
    exit;
    $conexion->close();
}

//Si el que está logueado es un docente, y no se ha enviado id_docente (o viene como 0), asumimos que el docente que crea la reserva es el propio usuario de sesión
if ($_SESSION['rol'] === 'docente' && $id_docente <= 0) {
    // $_SESSION['id'] contiene el id del docente logueado
    $id_docente = (int) $_SESSION['id'];
}


//validaciones back
if ($id_usuario <= 0 && $id_docente <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'Usuario o docente inválido']);
    exit; //paramos la ejecución si se da un error (endpoint)
    $conexion->close();
}
if (empty($fecha_hora)) {
    echo json_encode(['status' => 'error', 'message' => 'Fecha/hora vacía']);
    exit;
    $conexion->close();
}
$fecha_hora_ts = strtotime($fecha_hora); //convertimos la fecha seleccionada en un timestamp en segundos
if (!$fecha_hora_ts) {
    echo json_encode(['status' => 'error', 'message' => 'Fecha/Hora inválida']);
    exit;
    $conexion->close();
}
if ($fecha_hora_ts < $ahora) {
    echo json_encode(['status' => 'error', 'message' => 'No puedes crear sesiones en el pasado.']);
    exit;
    $conexion->close();
}

// comprobar formato básico YYYY-MM-DD HH:MM:SS. preg_match comprueba si un string coincide con una expresión regular (regex)
if (!preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/', $fecha_hora)) { //4 digitos - 2 dígitos - 2 dígitos ESPACIO 2 dígitos : 2 dígitos : 2 dígitos
    echo json_encode(['status' => 'error', 'message' => 'Formato fecha/hora inválido']);
    exit;
    $conexion->close();
}


//Validación de la hora entre las 08 y las 20 horas sin minutos
$hora_parte = substr($fecha_hora, 11, 5); //cogemos desde la posición 11, 5 caracteres (HH:MM)
list($hora, $minutos) = explode(':', $hora_parte);
//casteo
$hora = (int)$hora;
$minutos = (int)$minutos;
//solo horas entre 8 y 20
if ($hora < 8 || $hora > 20) {
    echo json_encode(['status' => 'error', 'message' => 'La hora debe estar entre las 08:00 y las 20:00']);
    exit;
    $conexion->close();
}
//minutos distintos de 0
if ($minutos !== 0) {
    echo json_encode(['status' => 'error', 'message' => 'La hora debe ser en punto (minutos 00)']);
    exit;
    $conexion->close();
}

//comprobamos la disponibilidad
$fecha_hora_escaped = $conexion->real_escape_string($fecha_hora);
$sql = "SELECT id_reserva FROM reservas WHERE fecha_hora = '$fecha_hora_escaped'";
$comprobar = $conexion->query($sql);
if ($comprobar === false) {
    //query falló por alguna razón inesperada
    echo json_encode(['status' => 'error', 'message' => 'Error comprobando disponibilidad: ' . $conexion->error]);
    exit;
    $conexion->close();
}
if ($comprobar->num_rows > 0) {
    echo json_encode(['status' => 'error', 'message' => 'Esa fecha y hora ya están reservadas']);
    exit;
    $conexion->close();
}

//comprobamos que la reserva está hecha por un docente (si se marcó sesión especial)
if ($sesion_especial == 1) {
    if (!isset($_SESSION['rol']) || $_SESSION['rol'] !== 'docente') {
        echo json_encode(['status' => 'error', 'message' => 'Solo los docentes pueden marcar Sesión Especial']);
        exit;
        $conexion->close();
    }
}

//comprobamos que sesion evaluable no esté marcada si sesión especial no lo está
if ($evaluacion_prevista == 1 && $sesion_especial != 1) {
    echo json_encode(['status' => 'error', 'message' => 'Una sesión solo puede ser evaluable si es Sesión Especial']);
    exit;
    $conexion->close();
}
//hacemos que si es 0 el id se convierta en NULL para el insert
$id_usuario_sql = $id_usuario > 0 ? $id_usuario : 'NULL';
$id_docente_sql = $id_docente > 0 ? $id_docente : 'NULL';

//Insertamos la reserva
$sql = "INSERT INTO reservas (id_usuario, id_docente, fecha_hora, sesion_especial, objetivo_entrenamiento, evaluacion_prevista)
    VALUES ($id_usuario_sql, $id_docente_sql, '$fecha_hora_escaped', $sesion_especial, '$objetivo', $evaluacion_prevista)";
if (!$conexion->query($sql)) {
    echo json_encode(['status' => 'error', 'message' => 'Error al insertar la reserva: ' . $conexion->error]);
    exit;
    $conexion->close();
}
//guardamos en una variable el valor del id (autoincrement) de la reserva recién realizada
//Tras el insert, obtenemos el id de la inserción en la tabla reservas
$id_reserva = $conexion->insert_id;

//si hay amenazas, las insertamos en la tabla de reserva_amenazas
$amenazas_insertadas = [];
if ($amenazas_json) {
    $array = json_decode($amenazas_json, true); //true para que devuelva un array asociativo para recorrer con foreach
    if ($array === null && json_last_error() !== JSON_ERROR_NONE) {
        // JSON inválido
        echo json_encode(['status' => 'error', 'message' => 'Formato JSON de amenazas inválido']);
        exit;
        $conexion->close();
    }
    if (is_array($array)) {
        foreach ($array as $amenaza) {
            $id_amenaza = isset($amenaza['id_amenaza']) ? (int)$amenaza['id_amenaza'] : 0;
            $rol = isset($amenaza['rol']) ? $conexion->real_escape_string($amenaza['rol']) : 'secundaria';
            $intensidad = isset($amenaza['intensidad']) ? (int)$amenaza['intensidad'] : 5;
            if ($id_amenaza <= 0) continue;
            $sql = "INSERT INTO reserva_amenazas (id_reserva, id_amenaza, rol, intensidad) VALUES ($id_reserva, $id_amenaza, '$rol', $intensidad)";
            if ($conexion->query($sql)) {
                $amenazas_insertadas[] = $conexion->insert_id;
            }
        }
    }
}

//respondemos succes
echo json_encode(['status' => 'success', 'message' => 'Reserva creada', 'id_reserva' => $id_reserva, 'amenazas_insertadas' => $amenazas_insertadas]);

$conexion->close();
