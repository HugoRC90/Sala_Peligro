<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

if (isset($_SESSION['rol'])) {
    $resp = ['logged' => true, 'rol' => $_SESSION['rol'], 'id' => (int)($_SESSION['id']), 'nombre' => $_SESSION['nombre']];
    if (isset($_SESSION['nivel'])) { //SOLO docentes, los admin no tienen nivel y lo añadimos a la respuesta
        $resp['nivel'] = (int)$_SESSION['nivel'];
    }
    echo json_encode($resp);
} else {
    echo json_encode(['logged' => false]);
}
