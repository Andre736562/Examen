
   /*VARIABLES GLOBALES Y ELEMENTOS DEL DOM*/
// Arrays para almacenar la información de la aplicación
var nodos = [];
var conexiones = [];

// Elementos de la Sección 1: Nodos
var inputNodo = document.getElementById("inputNodo");
var btnAgregarNodo = document.getElementById("btnAgregarNodo");
var listaNodos = document.getElementById("listaNodos");

// Elementos de la Sección 2: Conexiones
var selectOrigenConexion = document.getElementById("selectOrigenConexion");
var selectDestinoConexion = document.getElementById("selectDestinoConexion");
var inputDistancia = document.getElementById("inputDistancia");
var btnAgregarConexion = document.getElementById("btnAgregarConexion");
var cuerpoTablaConexiones = document.getElementById("cuerpoTablaConexiones");

// Elementos de la Sección 3: Buscar Ruta
var selectOrigenRuta = document.getElementById("selectOrigenRuta");
var selectDestinoRuta = document.getElementById("selectDestinoRuta");
var btnBuscarRuta = document.getElementById("btnBuscarRuta");
var resultadoRuta = document.getElementById("resultadoRuta");

// Elemento para mensajes generales
var contenedorMensaje = document.getElementById("mensaje");


   /*FUNCIONES AUXILIARES (MENSAJES Y DESPLEGABLES)*/


// Muestra un mensaje de éxito o error en la pantalla
function mostrarMensaje(texto, tipo) {
  contenedorMensaje.innerHTML = "<p class='" + tipo + "'>" + texto + "</p>";
  
  // Borrar el mensaje automáticamente después de 5 segundos
  setTimeout(function() {
    contenedorMensaje.innerHTML = "";
  }, 5000);
}

// Actualiza todos los select (dropdowns) cuando se agrega un nodo
function actualizarSelects() {
  var opciones = "<option value=''>-- Seleccione --</option>";
  
  for (var i = 0; i < nodos.length; i++) {
    opciones += "<option value='" + nodos[i] + "'>" + nodos[i] + "</option>";
  }
  
  selectOrigenConexion.innerHTML = opciones;
  selectDestinoConexion.innerHTML = opciones;
  selectOrigenRuta.innerHTML = opciones;
  selectDestinoRuta.innerHTML = opciones;
}



   /*1. GESTIÓN DE NODOS*/


btnAgregarNodo.addEventListener("click", function () {
  var nombreNodo = inputNodo.value.trim();

  // Validación: No vacío
  if (nombreNodo === "") {
    mostrarMensaje("Error: El nombre del nodo no puede estar vacío.", "error");
    return;
  }

  // Validación: No duplicados
  if (nodos.includes(nombreNodo)) {
    mostrarMensaje("Error: El nodo '" + nombreNodo + "' ya está registrado.", "error");
    return;
  }

  // Agregar al array
  nodos.push(nombreNodo);

  // Actualizar la lista visual en el HTML
  if (nodos.length === 1) {
    listaNodos.innerHTML = ""; // Limpiar el mensaje de "Todavía no hay nodos"
  }
  
  var nuevoLi = document.createElement("li");
  nuevoLi.textContent = nombreNodo;
  listaNodos.appendChild(nuevoLi);

  // Actualizar los selectores de las conexiones y rutas
  actualizarSelects();

  // Limpiar el input y mostrar éxito
  inputNodo.value = "";
  mostrarMensaje("Nodo '" + nombreNodo + "' agregado con éxito.", "exito");
});


   /*2. GESTIÓN DE CONEXIONES*/


btnAgregarConexion.addEventListener("click", function () {
  var origen = selectOrigenConexion.value;
  var destino = selectDestinoConexion.value;
  var distancia = parseFloat(inputDistancia.value);

  // Validaciones de campos obligatorios
  if (origen === "" || destino === "" || isNaN(distancia)) {
    mostrarMensaje("Error: Debe seleccionar origen, destino y una distancia válida.", "error");
    return;
  }

  // Validación: No conectar consigo mismo
  if (origen === destino) {
    mostrarMensaje("Error: El nodo origen y destino no pueden ser iguales.", "error");
    return;
  }

  // Validación: Distancia mayor que cero
  if (distancia <= 0) {
    mostrarMensaje("Error: La distancia debe ser un valor mayor a 0.", "error");
    return;
  }

  // Validación: No duplicar la misma conexión dirigida
  var yaExiste = buscarConexion(origen, destino);
  if (yaExiste !== null) {
    mostrarMensaje("Error: Ya existe una conexión directa de " + origen + " hacia " + destino + ".", "error");
    return;
  }

  // Guardar en el array de conexiones
  conexiones.push({
    origen: origen,
    destino: destino,
    distancia: distancia
  });

  // Limpiar la fila de "Todavía no hay conexiones" si es la primera
  var filaVacia = document.getElementById("filaVacia");
  if (filaVacia) {
    filaVacia.remove();
  }

  // Agregar la nueva fila a la tabla
  var nuevaFila = document.createElement("tr");
  nuevaFila.innerHTML = "<td>" + origen + "</td><td>" + destino + "</td><td>" + distancia + " Km</td>";
  cuerpoTablaConexiones.appendChild(nuevaFila);

  // Limpiar campos
  selectOrigenConexion.value = "";
  selectDestinoConexion.value = "";
  inputDistancia.value = "";

  mostrarMensaje("Conexión registrada con éxito.", "exito");
});



   /*BUSCAR UNA CONEXIÓN DIRECTA*/

function buscarConexion(origen, destino) {
  for (var i = 0; i < conexiones.length; i++) {
    var c = conexiones[i];

    if (c.origen === origen && c.destino === destino) {
      return c;
    }
  }
  return null;
}

   /*3. BUSCAR LA MEJOR RUTA (CORREGIDO Y OPTIMIZADO)*/
  
btnBuscarRuta.addEventListener("click", function () {
  var origen = selectOrigenRuta.value;
  var destino = selectDestinoRuta.value;

  // Validación: deben seleccionarse ambos nodos
  if (origen === "" || destino === "") {
    mostrarMensaje("Error: debe seleccionar el nodo origen y el nodo destino.", "error");
    resultadoRuta.innerHTML = "";
    return;
  }

  // Validación: origen y destino no pueden ser iguales
  if (origen === destino) {
    mostrarMensaje("Error: el nodo origen y el nodo destino no pueden ser iguales.", "error");
    resultadoRuta.innerHTML = "";
    return;
  }

  // Array para almacenar todas las opciones de rutas encontradas
  var rutasEncontradas = [];

  // --- REQUISITO: Determinar si existe una conexión directa ---
  var conexionDirecta = buscarConexion(origen, destino);
  if (conexionDirecta !== null) {
    rutasEncontradas.push({
      tipo: "Directa",
      camino: origen + " → " + destino,
      distancia: conexionDirecta.distancia
    });
  }

  // --- REQUISITO: Determinar si existe conexión usando un nodo intermedio ---
  for (var i = 0; i < conexiones.length; i++) {
    var c1 = conexiones[i];

    // Si encontramos una conexión que sale de nuestro origen...
    if (c1.origen === origen) {
      var nodoIntermedio = c1.destino;

      // ...revisamos si ese punto intermedio tiene conexión directa al destino final
      var c2 = buscarConexion(nodoIntermedio, destino);
      if (c2 !== null) {
        rutasEncontradas.push({
          tipo: "Con nodo intermedio (" + nodoIntermedio + ")",
          camino: origen + " → " + nodoIntermedio + " → " + destino,
          distancia: c1.distancia + c2.distancia
        });
      }
    }
  }

  // Si no se encontró ningún tipo de ruta
  if (rutasEncontradas.length === 0) {
    resultadoRuta.innerHTML = "<p class='error'>No existe ninguna ruta directa ni con un nodo intermedio desde " + origen + " hasta " + destino + ".</p>";
    return;
  }

  // REQUISITO: Calcular y resaltar la mejor ruta según la menor distancia 
  // Ordenamos el array de menor a mayor distancia utilizando una función de ordenación clásica
  rutasEncontradas.sort(function (a, b) {
    return a.distancia - b.distancia;
  });

  // Generamos el HTML estructurado para plasmar todas las opciones
  var htmlResultados = "<h3>Rutas calculadas:</h3>";

  for (var j = 0; j < rutasEncontradas.length; j++) {
    var ruta = rutasEncontradas[j];
    
    // Al estar ordenado, la posición [0] siempre será la de menor distancia (la mejor)
    if (j === 0) {
      htmlResultados += 
        "<div class='ruta mejor-ruta'>" +
          "<p><strong>Ruta " + ruta.tipo + ":</strong> " + ruta.camino + " 🌟 ¡MEJOR RUTA!</p>" +
          "<p><strong>Distancia total:</strong> " + ruta.distancia + " Km</p>" +
        "</div>";
    } else {
      // Las demás alternativas se muestran abajo sin el resaltado verde
      htmlResultados += 
        "<div class='ruta'>" +
          "<p><strong>Ruta " + ruta.tipo + ":</strong> " + ruta.camino + "</p>" +
          "<p><strong>Distancia total:</strong> " + ruta.distancia + " Km</p>" +
        "</div>";
    }
  }

  resultadoRuta.innerHTML = htmlResultados;
  mostrarMensaje("Análisis de rutas completado correctamente.", "exito");
});