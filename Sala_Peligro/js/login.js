document.addEventListener("DOMContentLoaded", () => {
  const fondo = document.getElementById("login_fondo");
  const inputUsuario = document.getElementById("usuario");
  const inputPassword = document.getElementById("pass");
  const form = document.getElementById("form_login");
  const msg = document.getElementById("msg");

  // Cambiar las clases para plicar fondos distintos segun el foco o escribir
  function setFondo(clase) {
    fondo.classList.remove(
      "bg-inicio",
      "bg-usuario",
      "bg-password-focus",
      "bg-password-input"
    );
    fondo.classList.add(clase);
  }

  // Imagen inicial
  setFondo("bg-inicio");

  // Foco en usuario
  if (inputUsuario) {
    inputUsuario.addEventListener("focus", () => {
      setFondo("bg-usuario");
    });
  }

  // Foco e input en contraseña
  if (inputPassword) {
    inputPassword.addEventListener("focus", () => {
      setFondo("bg-password-focus");
    });

    inputPassword.addEventListener("input", () => {
      setFondo("bg-password-input");
    });
  }
  //elementos vacíos para el mensaje de error.
  const errorUsuario = document.getElementById("error_usuario");
  const errorPass = document.getElementById("error_pass");
  // Funciones de validación en BLUR
  function validarUsuario() {
    const valor = inputUsuario.value.trim();
    if (valor === "") {
      errorUsuario.textContent = "Debes introducir un nombre de usuario.";
      return false;
    } else {
      errorUsuario.textContent = "";
      return true;
    }
  }

  function validarPassword() {
    const valor = inputPassword.value;
    if (valor === "") {
      errorPass.textContent = "Debes introducir una contraseña.";
      return false;
    } else {
      errorPass.textContent = "";
      return true;
    }
  }

  //Listeners de blur
  if (inputUsuario) {
    inputUsuario.addEventListener("blur", validarUsuario);
  }
  if (inputPassword) {
    inputPassword.addEventListener("blur", validarPassword);
  }

  //login
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    msg.textContent = "";
    //sin espacios
    const usuario = inputUsuario.value.trim();
    const pass = inputPassword.value.trim();
    //creamos le fomrdata
    const formData = new FormData();
    formData.append("usuario", usuario);
    formData.append("pass", pass);
    //fetch a login para comprobarlo
    fetch("../php/login.php", {
      method: "POST",
      body: formData,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          window.location.href = "/Sala_Peligro/html/registro_sesion.html";
        } else {
          msg.textContent = "Acceso fallido";
        }
      })
      .catch((error) => {
        console.error("Error en login:", error);
        msg.textContent = "Error de comunicación en el fetch";
      });
  });
});
