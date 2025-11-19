//cuando se carga la página obtenemos los usuarios desde php y estblecemos las fechas seleccionables.
document.addEventListener("DOMContentLoaded", () => {
  //vuelta al login si no se ha logueado
  fetch("../php/session_info.php")
    .then(function (response) {
      return response.json();
    })
    .then(function (datos) {
      if (!datos.logged) {
        window.location.href = "login.html";
        return;
      }
    });

  fetch("../php/session_info.php")
    .then((response) => response.json())
    .then((info) => {
      if (info.logged === true) {
        document.body.dataset.rol = info.rol; //ya sea docente o admin

        //mostramos nombre y rol en el html
        const elementoNombre = document.getElementById("user_nombre");
        const elementoRol = document.getElementById("user_rol");
        if (elementoNombre) {
          elementoNombre.textContent = info.nombre;
        }
        if (elementoRol) {
          elementoRol.textContent =
            info.rol.charAt(0).toUpperCase() + info.rol.slice(1); //para ponerlo en mayúscula la primera letra (manda narices que no haya un método directo)
        }

        //manejamos el boton logout
        const logoutBtn = document.getElementById("btn_logout");
        if (logoutBtn) {
          logoutBtn.addEventListener("click", () => {
            fetch("../php/logout.php", {
              method: "POST",
            })
              .then((r) => r.json())
              .then((response) => {
                if (response.status === "success") {
                  window.location.href = "/Sala_Peligro/html/login.html";
                } else {
                  alert("No se pudo cerrar sesión");
                }
              })
              .catch((error) => {
                console.log("Error al cerrar sesion", error);
                alert("Error al cerrar sesión. Observar consola");
              });
          });
        }
      } else {
        document.body.dataset.rol = "";

        //limpiamos la cabecera si no se pudo hacer login
        const nombreEl = document.getElementById("user_nombre");
        const rolEl = document.getElementById("user_rol");
        if (nombreEl) {
          nombreEl.textContent = "";
        }
        if (rolEl) {
          rolEl.textContent = "";
        }
      }
      manejadorDeRoles(); //la llamamos ahora pero se desarrolla luego. Sirve para los checkbox de Sesión Especial según el rol.
    })
    .catch((error) => {
      console.error("No se pudo hacer fetch a session.info:", error);
      document.body.dataset.rol = "";
    });

  //rellenamos el select con los usuarios (incluyendo al Docente si está logueado)
  fetch("../php/usuarios.php")
    .then((response) => response.json())
    .then((data) => {
      const select = document.getElementById("seleccionar_usuario");
      data.forEach((usuario) => {
        const option = document.createElement("option");
        option.value = usuario.id_usuario;
        option.textContent = `${usuario.apodo} - ${usuario.nivel}`;
        option.dataset.nivel = usuario.nivel; //línea necesaria para poder comparar luego el nivel del usuario con el de las amenazas
        select.appendChild(option);
      });

      fetch("../php/session_info.php") //metemos el nombre del docente en el select
        .then((r) => r.json())
        .then((info) => {
          if (info.logged === true && info.rol === "docente" && info.id) {
            //si está logueado, si el rol es docente y si tiene id de docente:
            const select = document.getElementById("seleccionar_usuario");
            // Comprobamos que no exista ya alguna opción con este valor
            const optValue = `docente_${info.id}`; // formato especial para detectar después

            const opt = document.createElement("option");
            opt.value = optValue; // valor no numérico para distinguirlo
            opt.textContent = `${info.nombre} (yo - docente)`; //texto visible en el select
            opt.dataset.nivel = info.nivel; //ponemos el nivel en data-nivel
            //lo añadimos al principio del select
            select.insertBefore(opt, select.firstChild);
          }
        });
    })
    .catch((err) => console.error("Error al cargar los usuarios", err));

  //amenazas
  const usuarioSelect = document.getElementById("seleccionar_usuario");
  const amenazasDisponibles = document.getElementById("amenazas_disponibles");
  const amenazasSeleccionadas = document.getElementById(
    "amenazas_seleccionadas"
  );

  //función que aplica color/clase a una amenaza
  function aplicarClaseSegunNivel(divAmenaza, nivelUsuario) {
    const nivelAmenaza = parseInt(divAmenaza.dataset.nivel || "0", 10); //si no hay nivel definido, le pone un 0. Si lo hay los castea a int en base 10
    // quitamos posibles clases previas
    divAmenaza.classList.remove("nivel-alt", "nivel-ok");
    if (nivelAmenaza > nivelUsuario) {
      divAmenaza.classList.add("nivel-alt"); //borde rojo en css
    } else {
      divAmenaza.classList.add("nivel-ok"); //borde gris en css
    }
  }

  //función que recorre todas las amenazas disponibles y las colorea
  function colorearAmenazasSegunUsuario() {
    const usuarioSeleccionado = document.getElementById("seleccionar_usuario");
    const nivelUsuario = parseInt(
      usuarioSeleccionado.selectedOptions[0]?.dataset.nivel || "0",
      10
    );
    // recorremos TODOS los hijos (.amenaza) y le aplicamos la clase correspondiente
    const amenazas = amenazasDisponibles.querySelectorAll(".amenaza");
    amenazas.forEach((amenaza) => {
      aplicarClaseSegunNivel(amenaza, nivelUsuario);
    });
  }

  fetch("../php/amenazas.php")
    .then((res) => res.json())
    .then((amenazas) => {
      //amenzas es el array
      amenazas.forEach((amenaza) => {
        //creamos por cada amenaza un div de clase amenaza
        const div = document.createElement("div");
        div.className = "amenaza";
        div.dataset.id = amenaza.id_amenaza; //respetamos el id
        div.dataset.nivel = amenaza.nivel;
        div.textContent = `${amenaza.nombre} (Nivel: ${amenaza.nivel})`;
        //metemos el div con la amenaza dentro del div de amenazasDisponibles
        amenazasDisponibles.appendChild(div);
      });
      //una vez añadidas, las coloreamos según el nivel del usuario seleccionado
      colorearAmenazasSegunUsuario();
    })
    .catch((error) => {
      console.error("No se pudieron cargar las amenazas", error);
    });

  //si cambiamos el usuario volvemos a colorear las amenazas
  usuarioSelect.addEventListener("change", () => {
    colorearAmenazasSegunUsuario();
  });

  //listener de click en el contenedor de las amenazas disponibles
  amenazasDisponibles.addEventListener("click", (e) => {
    const target = e.target; //elemento exacto en el que se hace click
    if (!target.classList.contains("amenaza")) return; // solo respondemos si la clase del div CONTIENE la palabra "amenaza", por lo que nos sirve para los dos div

    if (target.style.display === "none") return; //Si ya está oculto y se hace click en él, no pasa nada.

    const opcionSeleccionada =
      usuarioSelect.options[usuarioSelect.selectedIndex];
    const nivelUsuario = parseInt(opcionSeleccionada.dataset.nivel || "0", 10);

    //nivel de la amenaza
    const nivelAmenaza = parseInt(target.dataset.nivel || "0", 10);

    //No tocamos target.style.border, dejamos que el CSS mande.
    //clonamos el div (con sus hijos si los tuviera) para pasarlo a seleccionadas
    const clon = target.cloneNode(true);

    // nos aseguramos de que el clon tiene la clase amenaza y las de nivel correctas
    clon.classList.add("amenaza-seleccionada");
    clon.classList.add("amenaza");

    // limpiamos posibles clases de nivel anteriores en el clon
    clon.classList.remove("nivel-alt", "nivel-ok");
    if (nivelAmenaza > nivelUsuario) {
      clon.classList.add("nivel-alt"); // borde rojo
    } else {
      clon.classList.add("nivel-ok"); // borde gris
    }

    //guardamos el id y el nivel en el clon
    clon.dataset.id = target.dataset.id;
    clon.dataset.nivel = target.dataset.nivel;

    //añadims los inputs dentro del clon (intensidad, principal y botón quitar)
    const intensidad = document.createElement("input");
    intensidad.type = "number";
    intensidad.min = 1;
    intensidad.max = 10;
    intensidad.value = 5; //por defecto
    intensidad.style.width = "40px"; //para que no salga tan pequeño

    //validación en blur de la intensidad. Doble validación.
    intensidad.addEventListener("blur", () => {
      let valor = parseInt(intensidad.value, 10);

      if (isNaN(valor) || valor < 1 || valor > 10) {
        alert("La intensidad debe estar entre 1 y 10.");
        intensidad.value = 5; // valor por defecto si se pasa o se queda corto
      }
    });

    const principal = document.createElement("input");
    principal.type = "checkbox";
    principal.title = "Marcar como amenaza principal"; //al pasr el ratón por encima

    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.textContent = "Quitar";

    //cuando marcamos un checkbox de principal se desmarca el de los demás
    principal.addEventListener("change", () => {
      if (principal.checked) {
        const otros = amenazasSeleccionadas.querySelectorAll(
          "input[type=checkbox]"
        );
        //recorremos todos los checkbox dentro de amenazas seleccionadas (que no son el que marcamos) y los descheckeamos (esa palabra no existe...)
        otros.forEach((checkB) => {
          if (checkB !== principal) {
            checkB.checked = false;
          }
        });
      }
    });

    //botón quitar
    quitar.addEventListener("click", () => {
      //buscamos el original por dataset.id en el contenedor disponibles
      const id = clon.dataset.id;
      const original = amenazasDisponibles.querySelector(
        `.amenaza[data-id="${id}"]`
      );
      if (original) {
        original.style.display = ""; // quitamos display none y vuelve a verse
      } //y borramos el clon
      clon.remove();
      //recoloreamos por si hizo falta
      colorearAmenazasSegunUsuario();
    });
    //metemos los input y las label en el div
    const labelIntensidad = document.createElement("label");
    labelIntensidad.textContent = "Intensidad: ";
    labelIntensidad.appendChild(intensidad);

    const labelPrincipal = document.createElement("label");
    labelPrincipal.textContent = " Principal: ";
    labelPrincipal.appendChild(principal);

    clon.appendChild(labelIntensidad);
    clon.appendChild(labelPrincipal);
    clon.appendChild(quitar);

    // ocultamos la amenaza original
    target.style.display = "none";

    // añadimos al contenedor de seleccionadas
    amenazasSeleccionadas.appendChild(clon);
  });

  //fecha
  const fechaInput = document.getElementById("fecha");
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0"); //mes en base 0. Por eso el +1
  const dia = String(hoy.getDate()).padStart(2, "0"); //padStar convierte el número a string y, si es de una cifra, le añade un 0 a la izquierda
  const minStr = `${anio}-${mes}-${dia}`; //AAAA-MM-DD formato para el html. Dios sabrá por qué
  //fecha máxima 7 días
  const maxDate = new Date(hoy);
  maxDate.setDate(hoy.getDate() + 7);
  const anio2 = maxDate.getFullYear();
  const mes2 = String(maxDate.getMonth() + 1).padStart(2, "0");
  const dia2 = String(maxDate.getDate()).padStart(2, "0");
  const maxStr = `${anio2}-${mes2}-${dia2}`;

  //establecemos la fecha mínima y maxíma en el html
  fechaInput.min = minStr;
  fechaInput.max = maxStr;

  //manejamos los elementos que aparecen en pantalla según el rol
  function manejadorDeRoles() {
    const role = document.body.dataset.rol || "";
    const elSesionEsp = document.getElementById("sesion_especial");
    const elSesionEva = document.getElementById("evaluacion_prevista");

    // Si los elementos no están en DOM, no hacemos nada (evita excepciones)
    if (!elSesionEsp || !elSesionEva) {
      return;
    }

    //Si no es docente, no aparecen sesión especial ni evaluable como checkables y se desmarcan.
    if (role !== "docente") {
      elSesionEsp.checked = false;
      elSesionEsp.disabled = true;

      elSesionEva.checked = false;
      elSesionEva.disabled = true;
    } else {
      //si es docente SÍ aparece Sesión especial y Evaluable NO sale si NO está marcada sesionEspecial.
      elSesionEsp.disabled = false;
      elSesionEva.disabled = !elSesionEsp.checked;
    }
    //listener (si SesionEsp está marcado, sesionEvaluable existe, de lo contrario, no)
    elSesionEsp.addEventListener("change", () => {
      if (elSesionEsp.checked) {
        elSesionEva.disabled = false;
      } else {
        elSesionEva.checked = false;
        elSesionEva.disabled = true;
      }
    });
  }
  //función para validar campos vacíos en los input required
  function validarCampoVacio(campo, mensaje) {
    if (!campo) return;

    if (campo.value.trim() === "") {
      campo.classList.add("error"); //clase para pintar el borde de rojo del input
      campo.setCustomValidity(mensaje); //método para que el navegador considere el campo vacío al tratar de enviarlo y muestre ese mensaje.
    } else {
      campo.classList.remove("error");
      campo.setCustomValidity(""); //no hay error
    }
  }

  const campoUsuario = document.getElementById("seleccionar_usuario");
  const campoFecha = document.getElementById("fecha");
  const campoHora = document.getElementById("hora");
  //cuando deja de haber foco (blur) llamamos a la función con el mensaje de cada uno. En CSS le damos color
  if (campoUsuario) {
    campoUsuario.addEventListener("blur", function () {
      validarCampoVacio(campoUsuario, "Debes seleccionar un usuario");
    });
  }

  if (campoFecha) {
    campoFecha.addEventListener("blur", function () {
      validarCampoVacio(campoFecha, "Debes seleccionar una fecha");
    });
  }

  if (campoHora) {
    campoHora.addEventListener("blur", function () {
      validarCampoVacio(campoHora, "Debes seleccionar una hora");
    });
  }
});

//Al enviar el formulario realizamos las validaciones
const form = document.getElementById("form_registro");
form.addEventListener("submit", (e) => {
  e.preventDefault(); //evitamos que se ejecute la accion por defecto
  //usuario
  const usuario = document.getElementById("seleccionar_usuario").value;
  //fecha y hora
  const fecha = document.getElementById("fecha").value;
  const hora = document.getElementById("hora").value;

  const fechaHora = new Date(fecha + "T" + hora); //Maldita T en formato JS
  const ahora = new Date();
  //compropbamos si la sesión es anterior a la hora actual
  if (fechaHora < ahora) {
    alert("No puedes crear una sesión en el pasado, cariño mío");
    return;
  }
  //sesion especial. Si existe el elemento devuelve 1 (checked) o 0 (si no esta checked o no existe)
  const sesionEspecial = document.getElementById("sesion_especial")
    ? document.getElementById("sesion_especial").checked
      ? 1
      : 0
    : 0;
  //Objetivo. Devuelve el valor del textarea sin espacios al principio y al final(.trim). Si no existe devuelve una cadena vacía
  const objetivo = document.getElementById("objetivo")
    ? document.getElementById("objetivo").value.trim()
    : "";
  //evaluación. Igual que sesion especial. Devuelve 1 si esta checked y 0 si no lo está o no existe.
  const evaluacionPrevista = document.getElementById("evaluacion_prevista")
    ? document.getElementById("evaluacion_prevista").checked
      ? 1
      : 0
    : 0;

  //alerts
  if (!usuario) {
    alert("Seleccione un usuario");
    return;
  }
  if (!fecha || !hora) {
    alert("Tienes que seleccionar hora y fecha");
    return;
  }

  //formato estandar de DATETIME en MYSQL. Hay que añadir los segundos. Para enviar al servidor
  const fechaHoraSQL = fecha + " " + hora + ":00";

  //FormData
  const formData = new FormData();
  formData.append("funcion", "crearReserva");

  if (typeof usuario === "string" && usuario.startsWith("docente_")) {
    //si hay un docente (porque es un string y es 'docente')
    const docenteId = parseInt(usuario.split("_")[1], 10); //partimos el string con el _ (docente_3) y coge el segundo elemento [1], el id, y lo caste a int (base 10)
    formData.append("id_usuario", 0); //indicamos que no hay usuario normal
    formData.append("id_docente", docenteId); //enviamos el id_docente
  } else {
    formData.append("id_usuario", usuario); // usuario normal (id_usuario)
    formData.append("id_docente", 0); // no hay docente
  }

  formData.append("fecha_hora", fechaHoraSQL);
  formData.append("sesion_especial", sesionEspecial ? "1" : "0");
  formData.append("objetivo", objetivo);
  formData.append("evaluacion_prevista", evaluacionPrevista ? "1" : "0");

  // recoger amenazas seleccionadas desde el contenedor #amenazas_seleccionadas
  // (solo las que están en seleccionadas para evitar duplicados)
  const amenazasElementos = document.querySelectorAll(
    "#amenazas_seleccionadas .amenaza-seleccionada"
  );
  if (amenazasElementos.length > 0) {
    const amenazasArray = [];

    amenazasElementos.forEach((elemento) => {
      // id de amenaza (lo guardamos en data-id del div/clon)
      const id = parseInt(elemento.dataset.id || "0", 10);

      // buscamos el input de intensidad dentro del clon (si existe)
      const intensidadInput = elemento.querySelector('input[type="number"]');
      // si no hay input, intentamos leer un data-intensidad en el clon; por defecto 5
      let intensidad = intensidadInput
        ? parseInt(intensidadInput.value, 10) || 5
        : parseInt(elemento.dataset.intensidad || "5", 10) || 5;

      // forzamos que la intensidad esté entre 1 y 10
      if (intensidad < 1) {
        intensidad = 1;
      } else if (intensidad > 10) {
        intensidad = 10;
      }
      

      // buscamos el checkbox de "principal" dentro del clon (si existe)
      // rol será 'principal' o 'secundaria'
      const principalInput = elemento.querySelector('input[type="checkbox"]');
      const rol =
        principalInput && principalInput.checked ? "principal" : "secundaria";

      // Solo añadimos si id válido (>0)
      if (id > 0) {
        amenazasArray.push({
          id_amenaza: id,
          rol: rol,
          intensidad: intensidad,
        });
      }
    });

    // adjuntamos el JSON al formData
    formData.append("amenazas_json", JSON.stringify(amenazasArray)); //Lo metemos en el formData en formato JSON
  }

  //observamos qué enviamos exactamente al servidor en el formData para depurar errores.
  for (const elemento of formData.entries()) {
    console.log(elemento[0] + ": " + elemento[1]);
  }
  //hacemos el fetch a reservas para guardar la reserva
  fetch("../php/reservas.php", {
    method: "POST",
    body: formData,
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.status == "success") {
        alert("Reserva creada con éxito");
        console.log("Respuesta servidor:", data);
        //reiniciamos el formmulario
        form.reset();
      } else {
        alert("Error:" + data.message);
        console.error(data);
      }
    })
    .catch((error) => {
      console.error("Error en el fetch de reservas", error);
      alert("Error de comunicación con el servidor. Observa la consola.");
    });
});

//función para recoger las amenzas seleccionadas y construir un json para meter en el formData
function obtenerAmenazasSeleccionadas() {
  const lista = [];
  const seleccionadas = document.querySelectorAll(
    "#amenazas_seleccionadas .amenaza-seleccionada"
  );

  seleccionadas.forEach((div) => {
    const id = parseInt(div.dataset.id, 10);
    const intensidad = parseInt(
      div.querySelector('input[type="number"]').value,
      10
    );
    const principal = div.querySelector('input[type="checkbox"]').checked;
    lista.push({ id, intensidad, principal });
  });

  return lista;
}
//boton calendario
document.getElementById("calendario").addEventListener("click", () => {
  window.location.href = "calendario.html";
});
