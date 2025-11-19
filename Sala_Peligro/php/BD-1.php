<?php
$servidor = "localhost";
$usuario = "root";
$password = "";
$database = "sala_peligro";

// Conectar
$conexion = new mysqli($servidor, $usuario, $password);
if ($conexion->connect_error) {
    die("Error de conexión: " . $conexion->connect_error);
}

// Comprobar si la base de datos existe, y si no existe la crea
$sql = "SHOW DATABASES LIKE '$database'";
$comprobar = $conexion->query( $sql);
if ($conexion->connect_error) {
    die("Error al comprobar la tabla incidencias: " . $conexion->error);
}

if ($comprobar->num_rows <= 0) {

    // Crear y conectar con la base de datos sala_peligro
    $sql = "CREATE DATABASE $database";
    $conexion->query($sql) or die("Error al crear la base de datos");
    $conexion->select_db($database);

    // Crear tablas con la inserción de datos
    $sql = "
    -- Crear tablas
    CREATE TABLE usuarios (
        id_usuario INT AUTO_INCREMENT PRIMARY KEY,
        apodo VARCHAR(50) NOT NULL,
        nombre_real VARCHAR(100) NOT NULL,
        nivel INT CHECK (nivel BETWEEN 1 AND 5),
        afiliacion VARCHAR(50)
    );

    CREATE TABLE docentes (
        id_docente INT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        contrasena VARCHAR(100) NOT NULL,
        nivel INT CHECK (nivel BETWEEN 1 AND 5)
    );

    CREATE TABLE admin (
        id_admin INT AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        contrasena VARCHAR(100) NOT NULL
    );

    CREATE TABLE amenazas (
        id_amenaza INT AUTO_INCREMENT PRIMARY KEY,
        tipo ENUM('enemigo', 'entorno') NOT NULL,
        nombre VARCHAR(100) NOT NULL,
        dificultad INT CHECK (dificultad BETWEEN 1 AND 5)
    );

    CREATE TABLE reservas (
        id_reserva INT AUTO_INCREMENT PRIMARY KEY,
        id_usuario INT,
        id_docente INT,
        fecha_hora DATETIME NOT NULL,
        sesion_especial BOOLEAN DEFAULT FALSE,
        objetivo_entrenamiento TEXT,
        evaluacion_prevista BOOLEAN DEFAULT FALSE,
        FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
        FOREIGN KEY (id_docente) REFERENCES docentes(id_docente)
    );

    CREATE TABLE reserva_amenazas (
        id INT AUTO_INCREMENT PRIMARY KEY,
        id_reserva INT,
        id_amenaza INT,
        rol ENUM('principal', 'secundaria') DEFAULT 'secundaria',
        intensidad INT CHECK (intensidad BETWEEN 1 AND 10),
        FOREIGN KEY (id_reserva) REFERENCES reservas(id_reserva),
        FOREIGN KEY (id_amenaza) REFERENCES amenazas(id_amenaza)
    );


    -- Insertar usuarios
    INSERT INTO usuarios (apodo, nombre_real, nivel, afiliacion) VALUES
    ('Jubilee', 'Júbilo Lee', 1, 'X-Men'),
    ('Shadowcat', 'Kitty Pryde', 2, 'X-Men'),
    ('Nightcrawler', 'Kurt Wagner', 3, 'X-Men'),
    ('Cyclops', 'Scott Summers', 4, 'X-Men'),
    ('Wolverine', 'Logan', 5, 'X-Men'),
    ('Rogue', 'Anna Marie', 4, 'X-Men'),
    ('Iceman', 'Bobby Drake', 3, 'X-Men'),
    ('Colossus', 'Piotr Rasputin', 4, 'X-Men'),
    ('Beast', 'Hank McCoy', 5, 'X-Men'),
    ('Magik', 'Illyana Rasputin', 3, 'Nuevos Mutantes');


    -- Insertar docentes
    INSERT INTO docentes (id_docente, nombre, contrasena, nivel) VALUES
    (101, 'Profesor X', 'xavier123', 5),
    (102, 'Tormenta', 'ororo456', 4),
    (103, 'Jean Grey', 'phoenix789', 5),
    (104, 'Bestia', 'hank321', 5),
    (105, 'Cíclope', 'opticblast', 4),
    (106, 'Emma Frost', 'diamondmind', 5),
    (107, 'Logan', 'snikt!', 5),
    (108, 'Coloso', 'metalman', 4),
    (109, 'Gambito', 'aceofspades', 3),
    (110, 'Bishop', 'timecop', 4);


    -- Insertar administradores
    INSERT INTO admin (nombre, contrasena) VALUES
    ('Magneto', 'polaritylord'),
    ('Hope', 'highmutant'),
    ('Franklin', 'dreammaker'),
    ('Apocalipsis', 'en_sabah_nur');


    -- Insertar amenazas
    INSERT INTO amenazas (tipo, nombre, dificultad) VALUES
    ('enemigo', 'Centinela', 5),
    ('enemigo', 'Dientes de Sable', 4),
    ('enemigo', 'Mística', 3),
    ('enemigo', 'Juggernaut', 4),
    ('enemigo', 'Apocalipsis', 5),
    ('enemigo', 'Pyro', 2),
    ('entorno', 'Disparos automáticos', 3),
    ('entorno', 'Trampas láser', 4),
    ('entorno', 'Explosiones controladas', 3),
    ('entorno', 'Campo de gravedad variable', 5);


    -- Insertar reservas con más información
    INSERT INTO reservas (id_usuario, id_docente, fecha_hora, sesion_especial, objetivo_entrenamiento, evaluacion_prevista) VALUES
    (1, NULL, '2025-11-20 10:00:00', FALSE, 'Evasión básica', FALSE),
    (2, 102, '2025-11-20 11:00:00', TRUE, 'Combate cuerpo a cuerpo', TRUE),
    (3, NULL, '2025-11-20 12:00:00', FALSE, 'Teletransportación en entorno hostil', FALSE),
    (4, 103, '2025-11-21 09:00:00', TRUE, 'Liderazgo en combate', TRUE),
    (5, 105, '2025-11-21 10:00:00', FALSE, 'Resistencia física', FALSE),
    (6, 104, '2025-11-21 11:00:00', TRUE, 'Trabajo en equipo', TRUE),
    (7, NULL, '2025-11-22 08:00:00', FALSE, 'Control de hielo en combate', FALSE),
    (8, 110, '2025-11-22 09:00:00', TRUE, 'Defensa contra múltiples enemigos', TRUE),
    (9, NULL, '2025-11-22 11:00:00', FALSE, 'Transformación y evasión', FALSE),
    (10, 106, '2025-11-22 12:00:00', TRUE, 'Magia ofensiva y defensiva', TRUE),
    (1, 107, '2025-11-23 08:00:00', TRUE, 'Reflejos ante ataques sorpresa', TRUE),
    (2, NULL, '2025-11-23 09:00:00', FALSE, 'Fase de reconocimiento en terreno hostil', FALSE),
    (3, 106, '2025-11-23 11:00:00', TRUE, 'Combate acrobático y evasión', TRUE),
    (4, NULL, '2025-11-23 12:00:00', FALSE, 'Prueba de liderazgo sin apoyo docente', FALSE),
    (5, 102, '2025-11-24 08:00:00', TRUE, 'Simulación de emboscada', TRUE),
    (6, NULL, '2025-11-24 09:00:00', FALSE, 'Control de poderes en estrés extremo', FALSE),
    (7, 101, '2025-11-24 11:00:00', TRUE, 'Tácticas de infiltración', TRUE),
    (8, 102, '2025-11-24 12:00:00', FALSE, 'Defensa contra enemigos invisibles', FALSE),
    (9, 103, '2025-11-25 08:00:00', TRUE, 'Simulación de rescate de rehenes', TRUE),
    (10, NULL, '2025-11-25 09:00:00', FALSE, 'Prueba de resistencia mental', FALSE);


    -- Insertar amenazas en reservas con más información
    INSERT INTO reserva_amenazas (id_reserva, id_amenaza, rol, intensidad) VALUES
    (1, 1, 'principal', 7),
    (1, 7, 'secundaria', 5),
    (2, 2, 'principal', 8),
    (2, 8, 'secundaria', 6),
    (3, 3, 'principal', 6),
    (4, 4, 'principal', 9),
    (4, 9, 'secundaria', 5),
    (5, 5, 'principal', 10),
    (6, 6, 'principal', 7),
    (6, 10, 'secundaria', 8),
    (11, 6, 'principal', 7),
    (11, 7, 'secundaria', 5),
    (12, 3, 'principal', 6),
    (12, 8, 'secundaria', 4),
    (13, 1, 'principal', 8),
    (13, 9, 'secundaria', 6),
    (14, 4, 'principal', 7),
    (15, 5, 'principal', 9),
    (15, 10, 'secundaria', 8),
    (16, 1, 'principal', 10),
    (17, 3, 'principal', 5),
    (17, 7, 'secundaria', 4),
    (18, 6, 'principal', 6),
    (19, 2, 'principal', 7),
    (19, 8, 'secundaria', 5),
    (20, 5, 'principal', 9),
    (20, 9, 'secundaria', 6);

    ";

    if ($conexion->multi_query($sql)) {
        while ($conexion->next_result()) {;}
        // echo "Base de datos creada y actualizada correctamente.";
    } else {
        // echo "Error: {$conexion->error}";
    }
} else {
    //para no tener que seleccionar la BD en cada conexión
    $conexion->select_db($database);
}

?>