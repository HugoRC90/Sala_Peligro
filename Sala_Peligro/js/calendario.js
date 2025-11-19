document.addEventListener("DOMContentLoaded", function () {
  const userNombre = document.getElementById("user_nombre");
  const userRol = document.getElementById("user_rol");
  const btnLogout = document.getElementById("btn_logout");
  const btnIrRegistro = document.getElementById("btn_ir_registro");

  const contCalendario = document.getElementById("calendario_noviembre");
  const spanDiaSeleccionado = document.getElementById("dia_seleccionado");
  const divListaSesionesDia = document.getElementById("lista_sesiones_dia");
  const divDetalleSesion = document.getElementById("detalle_sesion");

  // Boton logout
  if (btnLogout) {
    btnLogout.addEventListener("click", () => {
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
  //botón volver a registro de sesión
  if (btnIrRegistro) {
    btnIrRegistro.addEventListener("click", function () {
      window.location.href = "registro_sesion.html";
    });
  }

  //Vuelta al login si no se ha logueado
  fetch("../php/session_info.php")
    .then(function (response) {
      return response.json();
    })
    .then(function (datos) {
      if (!datos.logged) {
        window.location.href = "login.html";
        return;
      }

      if (userNombre) userNombre.textContent = datos.nombre;
      if (userRol)
        userRol.textContent =
          datos.rol.charAt(0).toUpperCase() + datos.rol.slice(1); //En mayúscula la primera letra

      crearCalendarioNoviembre();
      cargarSesionesNoviembre();
    })
    .catch(function (error) {
      console.error("Error en session_info:", error);
    });

  //Creamos los 35 días (5 semanas) para noviembre 2025 (incluyendo finales de octubre)
  function crearCalendarioNoviembre() {
    contCalendario.innerHTML = "";

    // 1 de noviembre de 2025
    const inicio = new Date(2025, 10, 1); // mes 10 = noviembre
    const diaSemana = inicio.getDay(); // 0=Domingo ... 6=Sábado

    // Convertimos a esquema Lunes=1 ... Domingo=7
    const diaSemanaLunes = diaSemana === 0 ? 7 : diaSemana;
    const primerDia = diaSemanaLunes - 1; // días a restar para ir al lunes de esa semana

    // Fecha del lunes de la primera semana que pinta el calendario
    const fechaInicio = new Date(2025, 10, 1 - primerDia);

    for (let i = 0; i < 35; i++) {
      const fecha = new Date(
        fechaInicio.getFullYear(),
        fechaInicio.getMonth(),
        fechaInicio.getDate() + i
      );

      const anio = fecha.getFullYear();
      const mes = fecha.getMonth(); // 0..11
      const dia = fecha.getDate();

      const mesTexto = String(mes + 1).padStart(2, "0"); //ciudado con el mes +1
      const diaTexto = String(dia).padStart(2, "0");
      const fechaStr = anio + "-" + mesTexto + "-" + diaTexto;
      //creamos el div del día con la clase
      const divDia = document.createElement("div");
      divDia.className = "dia_calendario";
      divDia.dataset.fecha = fechaStr;
      //aplicamos otra clase a los días que no son de noviembre(10)
      if (mes !== 10) {
        // Si no es noviembre (10), marcamos como otro mes
        divDia.classList.add("otro_mes");
      }
      //creamos el div del día y le metemos el número del día
      const divNumero = document.createElement("div");
      divNumero.className = "numero_dia";
      divNumero.textContent = dia;
      //creamos el div para las sesiones y le ponemos la clase
      const divSesiones = document.createElement("div");
      divSesiones.className = "sesiones_dia";
      //metemos en el div el div del dia y el de las sesiones
      divDia.appendChild(divNumero);
      divDia.appendChild(divSesiones);

      //click en el día -> lista abajo
      divDia.addEventListener("click", function () {
        seleccionarDia(fechaStr);
      });

      contCalendario.appendChild(divDia);
    }
  }

  //Cargar sesiones de noviembre y meterlas en los días
  function cargarSesionesNoviembre() {
    spanDiaSeleccionado.textContent = "";
    divListaSesionesDia.innerHTML = "";
    divDetalleSesion.innerHTML = "";

    // Pedimos NOVIEMBRE del año actual al PHP
    const yearActual = new Date().getFullYear();
    //hacemos fetch a calendario_resumen pero de este año y del mes 11
    fetch("../php/calendario_resumen.php?anio=" + yearActual + "&mes=11")
      .then(function (respuesta) {
        return respuesta.json();
      })
      .then(function (datos) {
        if (datos.status !== "success") {
          console.error("Error en calendario_resumen:", datos.message);
          return;
        }
        //cogemos las sesiones del día SI EXISTEn, si no, un array vacío
        const sesiones = datos.sesiones || [];
        //y ahora recorremos cada sesion
        sesiones.forEach(function (sesion) {
          const fecha = sesion.fecha; // "2025-11-20"
          const hora = sesion.hora; // "10:00"
          const usuario = sesion.usuario;
          const especial =
            sesion.sesion_especial === 1 || sesion.sesion_especial === "1";
          //la doble ! convierte el puede_ver_detalle en un booleano sin invertirlo para usarlo luego---
          const puedeVer = !!sesion.puede_ver_detalle;

          //esta constante busca un elemento de la clase dia_calendario y que tenga de atributo la fecha que le indico en la constante fecha
          const divDia = contCalendario.querySelector(
            '.dia_calendario[data-fecha="' + fecha + '"]'
          );
          if (!divDia) return;

          const contSesiones = divDia.querySelector(".sesiones_dia");
          //creamos el elemento, le ponemos la clase y le ponemos de dato el id de la reserva
          const linea = document.createElement("div");
          linea.className = "sesion_resumen";
          linea.dataset.idReserva = sesion.id_reserva;
          // --- aquí y mostrar información de un tipo u otro dependiendo de si es true o false
          if (puedeVer) {
            let texto = hora + " " + usuario;
            if (especial) {
              texto += " (Sesión Especial)";
            }
            linea.textContent = texto;
          } else {
            linea.textContent = hora + " Sala Reservada";
          }

          linea.addEventListener("click", function (evento) {
            evento.stopPropagation(); // para que no salte el click del día y solo el de la sesion. Imprescindible para que no salten los dos
            verDetalleSesion(sesion.id_reserva);
          });
          //y metemos el div dentro
          contSesiones.appendChild(linea);
        });
      })
      .catch(function (error) {
        console.error("Error al cargar sesiones noviembre:", error);
      });
  }

  //Mostramos la lista de sesiones del día que se le pasa por parámetro
  function seleccionarDia(fechaStr) {
    //actualizamos el texto del span creado debajo del calendario
    spanDiaSeleccionado.textContent = fechaStr;
    //y limpiamos las zonas de debajo
    divListaSesionesDia.innerHTML = "";
    divDetalleSesion.innerHTML = "";
    //seleccionamos el vid de todo el calendario, seleccionamos los del dia y les quitamos el dia_seleccionado para que quite el borde especial en el CSS
    const todosDias = contCalendario.querySelectorAll(".dia_calendario");
    todosDias.forEach(function (d) {
      d.classList.remove("dia_seleccionado");
    });
    //le ponemos la clase día seleccionado para pintar el div en el cSS
    const divDia = contCalendario.querySelector(
      '.dia_calendario[data-fecha="' + fechaStr + '"]'
    );
    if (divDia) {
      divDia.classList.add("dia_seleccionado");
    } else {
      //por si no encuentra el día
      return;
    }
    //buscamos dentro de ese día todas las sesiones_resumen que metimos antes y si no hay pone mensaje
    const sesionesDia = divDia.querySelectorAll(".sesion_resumen");
    if (sesionesDia.length === 0) {
      divListaSesionesDia.textContent = "No hay sesiones para este día.";
      return;
    }
    //si SÍ hay sesiones creamos un div para el resumen, le ponemos la clase, copiamos el mismo texto que tiene el calendario y el id_reserva
    sesionesDia.forEach(function (ses) {
      const linea = document.createElement("div");
      linea.className = "sesion_resumen_lista";
      linea.textContent = ses.textContent;
      linea.dataset.idReserva = ses.dataset.idReserva;
      //si pinchamos en una sesioon, llamamos a verDetalleSesion con el id de la reserva para cargarla
      linea.addEventListener("click", function () {
        verDetalleSesion(ses.dataset.idReserva);
      });
      //y añadimos la línea creada al div de id=lista_sesiones del html
      divListaSesionesDia.appendChild(linea);
    });
  }

  //Ver detalle de una sesión con parámetro de la reserva
  function verDetalleSesion(idReserva) {
    divDetalleSesion.innerHTML = "";

    fetch("../php/sesion_detalle.php?id_reserva=" + idReserva)
      .then(function (r) {
        return r.json();
      })
      .then(function (datos) {
        if (datos.status !== "success") {
          divDetalleSesion.textContent =
            datos.message || "Error al cargar detalle";
          return;
        }

        const s = datos.sesion;

        const fechaHora = s.fecha_hora;
        const usuario = s.usuario;
        const nivelUsuario = s.nivel_usuario;
        const docente = s.docente || "";
        const objetivo = s.objetivo;
        const especial = s.sesion_especial === 1 || s.sesion_especial === "1"; //por si el php devuelve numero o un string
        const evaluacion =
          s.evaluacion_prevista === 1 || s.evaluacion_prevista === "1";
        const amenazas = s.amenazas || [];
        //boleanos
        const puedeEditar = !!s.puede_editar;
        const puedeBorrar = !!s.puede_borrar;

        // Limpiamos
        divDetalleSesion.innerHTML = "";

        //Creamos los "p" con los datos
        const p1 = document.createElement("p");
        p1.textContent = "Fecha y hora: " + fechaHora;

        // Solo mostramos el usuario si existe de verdad (sesiones de alumno) y no si es Docente
        if (usuario && usuario !== "null") {
          const p2 = document.createElement("p");
          let textoUsuario = "Usuario: " + usuario;

          // si tiene nivel válido (>0), lo mostramos
          if (nivelUsuario && nivelUsuario > 0) {
            textoUsuario += " (nivel " + nivelUsuario + ")";
          }

          p2.textContent = textoUsuario;
          divDetalleSesion.appendChild(p2);
        }

        // Docente
        const p3 = document.createElement("p");
        p3.textContent = "Docente: " + (docente || "N/A");

        const p4 = document.createElement("p");
        p4.textContent = "Objetivo: " + (objetivo || "");

        const p5 = document.createElement("p");
        p5.textContent = "Sesión especial: " + (especial ? "Sí" : "No");

        const p6 = document.createElement("p");
        p6.textContent = "Evaluación prevista: " + (evaluacion ? "Sí" : "No");

        const hAmenazas = document.createElement("h3");
        hAmenazas.textContent = "Amenazas de la sesión:";
        //lista de amenazas
        const ulAmenazas = document.createElement("ul");
        //recorremos el array de las amenazas
        amenazas.forEach(function (a) {
          //creamos un li por cada una con su información
          const li = document.createElement("li");
          li.textContent = a.nombre +" (nivel " + a.nivel +", rol " +a.rol +", intensidad " + a.intensidad + ")";
          ulAmenazas.appendChild(li);
        });
        //metemos todo en el div padre
        divDetalleSesion.appendChild(p1);
        // divDetalleSesion.appendChild(p2); Si existe, lo metemos antes.
        divDetalleSesion.appendChild(p3);
        divDetalleSesion.appendChild(p4);
        divDetalleSesion.appendChild(p5);
        divDetalleSesion.appendChild(p6);
        divDetalleSesion.appendChild(hAmenazas);
        divDetalleSesion.appendChild(ulAmenazas);

        //bloque de edición de amenazas (solo si se puede editar)
        if (puedeEditar) {
          construirEditorAmenazas(s.id_reserva, nivelUsuario, amenazas);
        }

        //notón de borrar sesion (si se puede borrar)
        if (puedeBorrar) {
          //si puede borrar creamos un div con su clase
          const divBotones = document.createElement("div");
          divBotones.className = "botones_sesion";
          //creamos el botón y su función
          const btnBorrar = document.createElement("button");
          btnBorrar.textContent = "Eliminar sesión";
          btnBorrar.addEventListener("click", function () {
            //confirmación que devuelve true o false
            if (!confirm("¿Seguro que quieres eliminar esta sesión?")) {
              return;
            } //si pulsa aceptar, borramos la sesión
            borrarSesion(s.id_reserva);
          });
          //metemos el botón en el div de botones y el div de botones en los detalles d ela sesion
          divBotones.appendChild(btnBorrar);

          divDetalleSesion.appendChild(divBotones);
        }
      })
      .catch(function (error) {
        console.error("Error en sesion_detalle:", error);
        divDetalleSesion.textContent =
          "Error al cargar el detalle de la sesión.";
      });
  }

  // Editor de amenazas tipo registro_sesion: disponibles vs seleccionadas
  function construirEditorAmenazas(idReserva, nivelUsuario, amenazasSesion) {
    //div
    const editor = document.createElement("div");
    editor.id = "editor_amenazas";
    //título
    const h3Edit = document.createElement("h3");
    h3Edit.textContent = "Editar amenazas";
    editor.appendChild(h3Edit);
    //p con info
    const info = document.createElement("p");
    info.textContent =
      "Puedes añadir o quitar amenazas, cambiar la intensidad e indicar cuál es la principal (solo una).";
    editor.appendChild(info);

    //Creamos el doble contenedor
    //contenedor general
    const contDoble = document.createElement("div");
    contDoble.id = "contenedor_edicion_amenazas";
    //contenedor disponibles
    const colDisponibles = document.createElement("div");
    colDisponibles.id = "amenazas_disponibles_editar";

    //amenazas disponibles
    const tituloDisp = document.createElement("h4");
    tituloDisp.textContent = "Amenazas disponibles";
    colDisponibles.appendChild(tituloDisp);

    const listaDisp = document.createElement("div");
    listaDisp.className = "lista_amenazas_disponibles";
    colDisponibles.appendChild(listaDisp);

    //seleccionadas
    const colSeleccionadas = document.createElement("div");
    colSeleccionadas.id = "amenazas_seleccionadas_editar";

    const tituloSel = document.createElement("h4");
    tituloSel.textContent = "Amenazas seleccionadas";
    colSeleccionadas.appendChild(tituloSel);

    const listaSel = document.createElement("div");
    listaSel.className = "lista_amenazas_seleccionadas";
    colSeleccionadas.appendChild(listaSel);

    //metemos los dos div en el contenedor doble
    contDoble.appendChild(colDisponibles);
    contDoble.appendChild(colSeleccionadas);

    //y el contenedor doble en el general
    editor.appendChild(contDoble);

    // Mapa para saber qué amenazas ya están en la sesión.Mejor que un array para poder acceder por el id directamente
    const mapaSesion = {};
    amenazasSesion.forEach(function (a) {
      mapaSesion[a.id_amenaza] = a; // guardamos rol, intensidad, nivel, etc.
    });

    // Cargar amenazas disponibles desde el PHP
    fetch("../php/amenazas.php")
      .then(function (r) {
        return r.json();
      })
      .then(function (datos) {
        //si no viene en forma de array
        if (!Array.isArray(datos)) {
          console.error("Formato inesperado de amenazas.php", datos);
          return;
        }

        datos.forEach(function (am) {
          const idAmenaza = parseInt(am.id_amenaza, 10);
          const nombre = am.nombre;
          const nivelAmenaza = parseInt(am.nivel, 10); //nivel fijo (1-5)

          //Creamos el div base de la amenaza
          const divAmenaza = document.createElement("div");
          divAmenaza.className = "amenaza"; //nombre
          divAmenaza.dataset.idAmenaza = idAmenaza;
          divAmenaza.dataset.nivel = nivelAmenaza;

          //Les ponemos la clase para pintarlas con CSS
          divAmenaza.classList.remove("nivel-alt", "nivel-ok");
          if (nivelAmenaza > nivelUsuario) {
            divAmenaza.classList.add("nivel-alt"); //rojo
          } else {
            divAmenaza.classList.add("nivel-ok"); //borde gris
          }

          const spanNombre = document.createElement("span");
          spanNombre.textContent = nombre + " (nivel " + nivelAmenaza + ")";
          divAmenaza.appendChild(spanNombre);

          //guardamos en una constante las amenazas de una sesion concreta por el id
          const amenazaEnSesion = mapaSesion[idAmenaza];
          //cuando tenemos una amenaza concreta
          if (amenazaEnSesion) {
            //le ponemos la clase
            divAmenaza.classList.add("amenaza-seleccionada");

            //chekbox principal
            const labelPrincipal = document.createElement("label");
            const chkPrincipal = document.createElement("input");
            chkPrincipal.type = "checkbox";
            chkPrincipal.className = "chk-principal"; //con guión!!!. no _
            //la marcamos si ya viene como principal
            if (amenazaEnSesion.rol === "principal") {
              chkPrincipal.checked = true;
            }
            //desmarcamos las demás
            chkPrincipal.addEventListener("change", function () {
              if (chkPrincipal.checked) {
                // desmarca todas las demás
                const todos = listaSel.querySelectorAll(".chk-principal");
                todos.forEach(function (c) {
                  if (c !== chkPrincipal) {
                    c.checked = false;
                  }
                });
              }
            });
            //metemos los elememtos en sus padres
            labelPrincipal.appendChild(chkPrincipal);
            labelPrincipal.appendChild(document.createTextNode(" Principal"));
            divAmenaza.appendChild(labelPrincipal);

            //Input intensidad 1–10
            const labelInt = document.createElement("label");
            const inputInt = document.createElement("input");
            inputInt.type = "number";
            inputInt.min = "1";
            inputInt.max = "10";
            inputInt.value = amenazaEnSesion.intensidad;
            inputInt.className = "input_intensidad_amenaza";
            labelInt.appendChild(document.createTextNode(" Intensidad: "));
            labelInt.appendChild(inputInt);
            divAmenaza.appendChild(labelInt);

            //botón quitar
            const btnQuitar = document.createElement("button");
            btnQuitar.textContent = "Quitar";
            btnQuitar.addEventListener("click", function () {
              // Al quitar, lo pasamos a disponibles (sin inputs ni checkbox)
              divAmenaza.remove();
              const nuevo = crearAmenazaDisponible(
                idAmenaza,
                nombre,
                nivelAmenaza,
                nivelUsuario,
                listaSel
              );
              listaDisp.appendChild(nuevo);
            });
            divAmenaza.appendChild(btnQuitar);

            listaSel.appendChild(divAmenaza);
          } else {
            // No está en la sesión , asi que va a la columna de disponibles
            const divDisp = crearAmenazaDisponible(
              idAmenaza,
              nombre,
              nivelAmenaza,
              nivelUsuario,
              listaSel
            );
            listaDisp.appendChild(divDisp);
          }
        });
      })
      .catch(function (error) {
        console.error("Error al cargar amenazas:", error);
      });

    //boton guardar cambios
    const btnGuardar = document.createElement("button");
    btnGuardar.textContent = "Guardar cambios de amenazas";
    btnGuardar.addEventListener("click", function () {
      guardarCambiosAmenazas(idReserva);
    });

    editor.appendChild(btnGuardar);

    divDetalleSesion.appendChild(editor);
  }

  //función para crear una amenaza en la columna de disponibles, con su clik para pasarla a seleccionadas
  function crearAmenazaDisponible(
    idAmenaza,
    nombre,
    nivelAmenaza,
    nivelUsuario,
    listaSel
  ) {
    const divAmenaza = document.createElement("div");
    divAmenaza.className = "amenaza";
    divAmenaza.dataset.idAmenaza = idAmenaza;
    divAmenaza.dataset.nivel = nivelAmenaza;

    // les ponemos las clases para pintarlas con cSS
    if (nivelAmenaza > nivelUsuario) {
      divAmenaza.classList.add("nivel-alt");
    } else {
      divAmenaza.classList.add("nivel-ok");
    }

    const spanNombre = document.createElement("span");
    spanNombre.textContent = nombre + " (nivel " + nivelAmenaza + ")";
    divAmenaza.appendChild(spanNombre);

    //Al hacer click, la pasamos a seleccionadas con checkbox + intensidad + quitar
    divAmenaza.addEventListener("click", function () {
      //para evitar duplicados: si ya está seleccionada no la añadimos de nuevo
      const yaExiste = listaSel.querySelector(
        '.amenaza-seleccionada[data-id-amenaza="' + idAmenaza + '"]'
      );
      if (yaExiste) return;

      const divSel = document.createElement("div");
      //le ponemos las dos clases
      divSel.className = "amenaza amenaza-seleccionada";
      divSel.dataset.idAmenaza = idAmenaza;
      divSel.dataset.nivel = nivelAmenaza;
      //añadimos la clase para color
      if (nivelAmenaza > nivelUsuario) {
        divSel.classList.add("nivel-alt");
      } else {
        divSel.classList.add("nivel-ok");
      }

      const spanSel = document.createElement("span");
      spanSel.textContent = nombre + " (nivel " + nivelAmenaza + ")";
      divSel.appendChild(spanSel);

      //checkbox principal con el control para marcar solo una
      const labelPrincipal = document.createElement("label");
      const chkPrincipal = document.createElement("input");
      chkPrincipal.type = "checkbox";
      chkPrincipal.className = "chk-principal";

      chkPrincipal.addEventListener("change", function () {
        if (chkPrincipal.checked) {
          const todos = listaSel.querySelectorAll(".chk-principal");
          todos.forEach(function (c) {
            if (c !== chkPrincipal) {
              c.checked = false;
            }
          });
        }
      });

      labelPrincipal.appendChild(chkPrincipal);
      labelPrincipal.appendChild(document.createTextNode(" Principal"));
      divSel.appendChild(labelPrincipal);

      //intensidad con 5 por defecto
      const labelInt = document.createElement("label");
      const inputInt = document.createElement("input");
      inputInt.type = "number";
      inputInt.min = "1";
      inputInt.max = "10";
      inputInt.value = 5;
      inputInt.className = "input_intensidad_amenaza";
      labelInt.appendChild(document.createTextNode(" Intensidad: "));
      labelInt.appendChild(inputInt);
      divSel.appendChild(labelInt);

      //botón quitar
      const btnQuitar = document.createElement("button");
      btnQuitar.textContent = "Quitar";
      btnQuitar.addEventListener("click", function () {
        divSel.remove();
        //y volvemos a crearla como disponible
        const deNuevo = crearAmenazaDisponible(
          idAmenaza,
          nombre,
          nivelAmenaza,
          nivelUsuario,
          listaSel
        );
        const contDisp = document.querySelector(
          "#amenazas_disponibles_editar .lista_amenazas_disponibles"
        );
        //Si existe, lo metemos
        if (contDisp) {
          contDisp.appendChild(deNuevo);
        }
      });
      divSel.appendChild(btnQuitar);

      listaSel.appendChild(divSel);

      //y eliminmamos la de disponibles (esta misma)
      divAmenaza.remove();
    });
    //devolvemos el div ocn la amenaza
    return divAmenaza;
  }
  //funcion para guardar los cambios
  function guardarCambiosAmenazas(idReserva) {
    //seleccionamos las filas con las clases seleccionadas
    const filas = document.querySelectorAll(
      "#amenazas_seleccionadas_editar .amenaza-seleccionada"
    );
    const listaAmenazas = [];

    if (filas.length > 0) {
      // Comprobamos que haya una principal
      const hayPrincipalMarcada = !!document.querySelector(
        "#amenazas_seleccionadas_editar .chk-principal:checked"
      );
      if (!hayPrincipalMarcada) {
        alert("Debes marcar una amenaza como Principal.");
        return;
      }
    }
    //recorremos las amenazas
    filas.forEach(function (fila) {
      const idAmenaza = parseInt(fila.dataset.idAmenaza, 10);
      const chkPrincipal = fila.querySelector(".chk-principal");
      const inputInt = fila.querySelector(".input_intensidad_amenaza");
      //si existe y esta marcada : o no
      const rol =
        chkPrincipal && chkPrincipal.checked ? "principal" : "secundaria";
      let intensidad = inputInt ? parseInt(inputInt.value, 10) : 0;

      // Si la intensidad no es un número, o está fuera de rango, la corregimos
      if (!intensidad || isNaN(intensidad)) {
        intensidad = 5; // valor por defecto
      } else {
        if (intensidad < 1) intensidad = 1; //mínima
        if (intensidad > 10) intensidad = 10; //máxima
      }

      //validacion por si no existe id (intensidad ya está corregida)
      if (!idAmenaza) {
        return;
      }
      //metemos la amenaza en el array
      listaAmenazas.push({
        id_amenaza: idAmenaza,
        rol: rol,
        intensidad: intensidad,
      });
    });
    //metemos un confirm por si deja el array vaciío sin amenazas
    if (listaAmenazas.length === 0) {
      if (
        !confirm(
          "Has dejado la sesión sin amenazas. ¿Seguro que quieres guardar así?"
        )
      ) {
        return;
      }
    }

    // Construimos manualmente el cuerpo de la petición
    const cuerpo =
      "id_reserva=" +
      idReserva +
      "&amenazas_json=" +
      JSON.stringify(listaAmenazas);
    //fetch a sedion editar amenazas
    fetch("../php/sesion_editar_amenazas.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: cuerpo,
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (respuesta) {
        if (respuesta.status !== "success") {
          alert(
            "No se han podido guardar los cambios: " + (respuesta.message || "")
          );
          return;
        } else {
          alert("Amenazas actualizadas correctamente.");
          //recargamos el detalle para ver la nueva configuración
          verDetalleSesion(idReserva);
        }
      })
      .catch(function (error) {
        console.error("Error al guardar amenazas:", error);
        alert("Error al guardar las amenazas.");
      });
  }

  //Borrar sesión
  function borrarSesion(idReserva) {
    fetch("../php/sesion_eliminar.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "id_reserva=" + idReserva,
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (datos) {
        if (datos.status !== "success") {
          alert("No se ha podido borrar la sesión: " + (datos.message || ""));
          return;
        }
        alert("Sesión borrada correctamente.");
        //creamos el calendario y lo rellenamos con las sesiones
        crearCalendarioNoviembre();
        cargarSesionesNoviembre();
        //vaciamos los elementos de las sesiones
        divDetalleSesion.innerHTML = "";
        divListaSesionesDia.innerHTML = "";
        spanDiaSeleccionado.textContent = "";
      })
      .catch(function (error) {
        console.error("Error al borrar sesión:", error);
        alert("Error al borrar la sesión.");
      });
  }
});
