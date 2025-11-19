<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

include('BD-1.php');
//operadores ternarios para evitar errores
$usuario = isset($_POST['usuario']) ? $conexion->real_escape_string(trim($_POST['usuario'])) : '';
$pass = isset($_POST['pass']) ? $conexion->real_escape_string($_POST['pass']) : '';
//validación vacíos
if ($usuario === '' || $pass === ''){
    echo json_encode(['status' => 'error', 'message' => 'Usuario y/o contraeña vacíos']);
    exit;
}

//tabla admin
$sql = "SELECT id_admin, nombre FROM admin WHERE nombre = '$usuario' AND contrasena = '$pass'";
$comprobar = $conexion->query($sql);
if($comprobar->num_rows>0){
    $fila = $comprobar->fetch_assoc();
    //creamos la sesión si existe coincidencia en la tabla
    $_SESSION['rol'] = 'admin';
    $_SESSION['id'] = (int)$fila['id_admin']; //cast
    $_SESSION['nombre'] = $fila['nombre'];
    echo json_encode(['status' => 'success', 'message' => 'Login admin correcto', 'rol' => 'admin']);
    exit;
    $conexion->close();
}

//tabla docentes
$sql = "SELECT id_docente, nombre, nivel FROM docentes WHERE nombre = '$usuario' AND contrasena = '$pass'";
$comprobar = $conexion->query($sql);
if($comprobar->num_rows>0){
    $fila = $comprobar->fetch_assoc();
    //creamos la sesión si existe coincidencia en la tabla
    $_SESSION['rol'] = 'docente';
    $_SESSION['id'] = (int)$fila['id_docente'];
    $_SESSION['nombre'] = $fila['nombre'];
    $_SESSION['nivel'] = (int)$fila['nivel']; 
    echo json_encode(['status' => 'success', 'message' => 'Login docente correcto', 'rol' => 'docente']);
    exit;
    $conexion->close();
}

//si no coincide en ninguna tabla
echo json_encode(['status' => 'error', 'message' => 'Usuario y/o contraseña incorrecto']);
$conexion->close();
?>