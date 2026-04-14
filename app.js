document.addEventListener("DOMContentLoaded", () => {
  const elements = {
    caseSelect: document.getElementById("caseSelect"),
    contexto: document.getElementById("contexto"),
    decision: document.getElementById("decision"),
    datos: document.getElementById("datos"),
    restricciones: document.getElementById("restricciones"),
    generateBtn: document.getElementById("generatePromptBtn"),
    copyBtn: document.getElementById("copyPromptBtn"),
    output: document.getElementById("promptOutput"),
    form: document.getElementById("decision-form")
  };

  const OUTPUT_DEFAULT = "Todavía no se ha generado ningún prompt.";

  const preloadByCase = {
    "admisiones-becas": {
      contexto:
        "Una universidad recibe muchas solicitudes y necesita priorizar expedientes para admisión y concesión de becas con criterios claros y trazables.",
      decision:
        "Determinar cómo evaluar una solicitud y si debe pasar a admisión, revisión adicional o propuesta de beca.",
      datos:
        "Nota media, renta familiar, méritos académicos, documentación entregada, prioridad por programa y plazas disponibles.",
      restricciones:
        "Debe respetarse la normativa interna, evitar sesgos y justificar cada decisión de forma clara."
    },
    "soporte-ti": {
      contexto:
        "El equipo interno de TI recibe tickets de empleados con incidencias técnicas de distinta urgencia e impacto.",
      decision:
        "Clasificar el ticket y proponer la acción más adecuada según urgencia, impacto y tipo de incidencia.",
      datos:
        "Área afectada, número de usuarios impactados, descripción del problema, hora de apertura, historial y criticidad del servicio.",
      restricciones:
        "No se deben cerrar tickets sin evidencia, debe priorizarse continuidad operativa y respetar los tiempos de respuesta."
    },
    "devoluciones-fraude": {
      contexto:
        "Una tienda online necesita revisar solicitudes de devolución y detectar señales de posible fraude.",
      decision:
        "Decidir si la devolución se aprueba, se revisa manualmente o se bloquea por riesgo.",
      datos:
        "Historial de pedidos, frecuencia de devoluciones, método de pago, dirección de envío, valor del pedido y motivo alegado.",
      restricciones:
        "Debe protegerse al cliente legítimo, minimizar fraude y cumplir políticas internas de devoluciones."
    },
    "documentacion-corporativa": {
      contexto:
        "Un asistente interno debe orientar respuestas basadas en documentación corporativa dispersa en distintas fuentes.",
      decision:
        "Determinar qué información responder, qué documento consultar y qué puntos resumir para el usuario interno.",
      datos:
        "Pregunta del empleado, documentos disponibles, versiones vigentes, área responsable y palabras clave relacionadas.",
      restricciones:
        "Solo debe usarse documentación validada, evitar respuestas inventadas y señalar incertidumbre si falta evidencia."
    }
  };

  const draftsByCase = {};
  let currentCase = elements.caseSelect.value || "";

  const status = document.createElement("p");
  status.className = "note hidden";
  elements.form.appendChild(status);

  function showStatus(message, type = "note") {
    status.textContent = message;
    status.className = type;
  }

  function hideStatus() {
    status.textContent = "";
    status.className = "hidden";
  }

  function getFormData() {
    return {
      caseId: elements.caseSelect.value,
      contexto: elements.contexto.value.trim(),
      decision: elements.decision.value.trim(),
      datos: elements.datos.value.trim(),
      restricciones: elements.restricciones.value.trim()
    };
  }

  function setFormData(data = {}) {
    elements.contexto.value = data.contexto || "";
    elements.decision.value = data.decision || "";
    elements.datos.value = data.datos || "";
    elements.restricciones.value = data.restricciones || "";
  }

  function clearForm() {
    setFormData();
  }

  function clearOutput() {
    elements.output.textContent = OUTPUT_DEFAULT;
  }

  function saveCurrentDraft() {
    if (!currentCase) return;
    draftsByCase[currentCase] = {
      contexto: elements.contexto.value,
      decision: elements.decision.value,
      datos: elements.datos.value,
      restricciones: elements.restricciones.value
    };
  }

  function loadCaseData(caseId) {
    if (!caseId) {
      clearForm();
      clearOutput();
      hideStatus();
      return;
    }

    const savedDraft = draftsByCase[caseId];
    const preload = preloadByCase[caseId] || {};
    setFormData(savedDraft || preload);
    clearOutput();
    hideStatus();
  }

  function validateForm(data) {
    if (!data.caseId) {
      return "Selecciona un caso antes de generar el prompt.";
    }

    if (!data.contexto) {
      return "Completa el campo de contexto.";
    }

    if (!data.decision) {
      return "Completa el campo de decisión.";
    }

    return "";
  }

  function getPromptBuilder() {
    if (typeof window.buildPrompt === "function") {
      return window.buildPrompt;
    }

    if (typeof window.generarPrompt === "function") {
      return window.generarPrompt;
    }

    throw new Error("No se encontró la función de prompts en prompts.js");
  }

  function generatePrompt() {
    const data = getFormData();
    const errorMessage = validateForm(data);

    if (errorMessage) {
      elements.output.textContent = OUTPUT_DEFAULT;
      showStatus(errorMessage, "note");
      return;
    }

    try {
      const buildPrompt = getPromptBuilder();
      const prompt =
        buildPrompt.length >= 2
          ? buildPrompt(data.caseId, data)
          : buildPrompt(data);

      if (!prompt || typeof prompt !== "string") {
        throw new Error("La función de prompts no devolvió un texto válido.");
      }

      elements.output.textContent = prompt;
      showStatus("Prompt generado correctamente.", "alert");
      saveCurrentDraft();
    } catch (error) {
      elements.output.textContent = OUTPUT_DEFAULT;
      showStatus("No se pudo generar el prompt. Revisa prompts.js.", "note");
      console.error(error);
    }
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }

    return new Promise((resolve, reject) => {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "absolute";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();

      try {
        document.execCommand("copy");
        document.body.removeChild(temp);
        resolve();
      } catch (error) {
        document.body.removeChild(temp);
        reject(error);
      }
    });
  }

  async function copyPrompt() {
    const text = elements.output.textContent.trim();

    if (!text || text === OUTPUT_DEFAULT) {
      showStatus("Primero genera un prompt antes de copiarlo.", "note");
      return;
    }

    try {
      await copyText(text);
      showStatus("Prompt copiado al portapapeles.", "alert");
    } catch (error) {
      showStatus("No se pudo copiar el prompt.", "note");
      console.error(error);
    }
  }

  elements.caseSelect.addEventListener("change", (event) => {
    saveCurrentDraft();
    currentCase = event.target.value;
    loadCaseData(currentCase);
  });

  elements.generateBtn.addEventListener("click", generatePrompt);
  elements.copyBtn.addEventListener("click", copyPrompt);

  if (currentCase) {
    loadCaseData(currentCase);
  } else {
    clearOutput();
  }
});