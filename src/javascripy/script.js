console.log("script.js cargado");

document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("modal");
  const modalInfo = document.getElementById("modalInfo");
  const inputToken = document.getElementById("token");
  const inputEmail = document.getElementById("email");
  const btnStart = document.getElementById("btnStart");
  const selIdioma = document.getElementById("selIdioma");
  const bandera = document.getElementById("bandera");
  const contFooter = document.getElementById("footerColumnas");

  const infoTitulo = document.getElementById("infoTitulo");
  const infoTexto = document.getElementById("infoTexto");
  const infoLista = document.getElementById("infoLista");
  const infoPrecio = document.getElementById("infoPrecio");
  const infoAccion = document.getElementById("infoAccion");

  if (!modal || !btnStart) {
    console.error("Falta el modal o el botón btnStart en el HTML");
    return;
  }

  let datos = null;                                   // todo el JSON
  let idioma = localStorage.getItem("idioma") || "en";

  const T = (clave) => datos?.idiomas?.[idioma]?.textos?.[clave] ?? "";

  function mostrar(id, texto, tipo) {
    const el = document.getElementById(id);
    el.textContent = texto;
    el.className = "msg " + tipo;
  }

  fetch("./src/data/data.json")
    .then(r => r.json())
    .then(d => {
      datos = d;
      if (!datos.idiomas[idioma]) idioma = "en";
      Object.keys(datos.idiomas).forEach(clave => {
        const op = document.createElement("option");
        op.value = clave;
        op.textContent = datos.idiomas[clave].etiqueta;
        selIdioma.appendChild(op);
      });
      selIdioma.value = idioma;

      aplicarIdioma();
    })
    .catch(err => {
      console.error("No se pudo cargar el JSON:", err);
    });

  function aplicarIdioma() {
    const L = datos.idiomas[idioma];
    document.documentElement.lang = idioma;

    document.querySelectorAll("[data-i18n]").forEach(el => {
      const txt = L.textos[el.dataset.i18n];
      if (txt !== undefined) el.innerHTML = txt;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => {
      const txt = L.textos[el.dataset.i18nPh];
      if (txt !== undefined) el.placeholder = txt;
    });

    bandera.src = L.bandera;
    renderFooter(L);
    localStorage.setItem("idioma", idioma);
  }

  selIdioma.addEventListener("change", () => {
    idioma = selIdioma.value;
    aplicarIdioma();
  });

  function renderFooter(L) {
    contFooter.innerHTML = "";
    L.footer.forEach(col => {
      const div = document.createElement("div");
      const h = document.createElement("h4");
      h.textContent = col.titulo;
      div.appendChild(h);

      col.links.forEach(texto => {
        const a = document.createElement("a");
        a.href = "#";
        a.textContent = texto;
        a.addEventListener("click", e => {
          e.preventDefault();
          abrirInfo({ titulo: texto, texto: T("enConstruccion") });
        });
        div.appendChild(a);
      });
      contFooter.appendChild(div);
    });
  }

  function abrirInfo({ titulo, texto, lista = [], precio = "", accion = false }) {
    infoTitulo.textContent = titulo;
    infoTexto.textContent = texto;
    infoLista.innerHTML = "";
    lista.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      infoLista.appendChild(li);
    });
    infoPrecio.textContent = precio;
    infoAccion.textContent = T("planAccion");
    infoAccion.style.display = accion ? "" : "none";
    modalInfo.classList.add("abierto");
  }

  function cerrarInfo() {
    modalInfo.classList.remove("abierto");
  }

  function abrirPlan(id) {
    if (!datos) return;
    const p = datos.idiomas[idioma].planes.find(pl => pl.id === id);
    if (!p) return;
    abrirInfo({
      titulo: p.nombre,
      texto: p.detalle,
      lista: p.caracteristicas,
      precio: p.precio,
      accion: true
    });
  }

  document.getElementById("btnPorQue").addEventListener("click", () => {
    abrirInfo({ titulo: T("burbujaTitulo"), texto: T("porQueTexto") });
  });

  document.querySelectorAll(".plan").forEach(a => {
    a.addEventListener("click", e => {
      e.preventDefault();
      abrirPlan(a.dataset.id);
    });
  });

  document.getElementById("infoCerrar").addEventListener("click", cerrarInfo);
  infoAccion.addEventListener("click", () => {
    cerrarInfo();
    abrirModal();
  });
  modalInfo.addEventListener("click", e => { if (e.target === modalInfo) cerrarInfo(); });

  function abrirModal() {
    modal.classList.add("abierto");
    inputToken.focus();
  }

  function cerrarModal() {
    modal.classList.remove("abierto");
    inputToken.value = "";
    inputEmail.value = "";
    mostrar("msgToken", "", "");
    mostrar("msgEmail", "", "");
  }

  btnStart.addEventListener("click", abrirModal);
  document.getElementById("btnCancel").addEventListener("click", cerrarModal);

  modal.addEventListener("click", e => {

    if (e.target.closest("a")) {
      e.preventDefault();
      abrirPlan("premium");
      return;
    }
    if (e.target === modal) cerrarModal();
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      cerrarInfo();
      cerrarModal();
    }
  });

  function validarToken() {
    const token = inputToken.value.trim().toUpperCase();
    const tokens = datos?.tokens ?? [];

    if (token === "") {
      mostrar("msgToken", T("msgTokenVacio"), "error");
    } else if (tokens.includes(token)) {
      mostrar("msgToken", T("msgTokenOk"), "ok");
      setTimeout(cerrarModal, 1500);
    } else {
      mostrar("msgToken", T("msgTokenError"), "error");
    }
  }
  document.getElementById("btnContinue").addEventListener("click", validarToken);
  inputToken.addEventListener("keydown", e => { if (e.key === "Enter") validarToken(); });

  document.getElementById("btnBuy").addEventListener("click", () => {
    alert(T("buyAlert"));
  });

  document.getElementById("btnSignup").addEventListener("click", () => {
    const email = inputEmail.value.trim();
    const valido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (valido) {
      mostrar("msgEmail", T("msgEmailOk"), "ok");
    } else {
      mostrar("msgEmail", T("msgEmailError"), "error");
    }
  });
});