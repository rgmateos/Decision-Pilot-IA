    const PROMPT_MAESTRO = `
Actúa como analista de decisiones en un contexto profesional y como asistente de Diseño de Sistemas de Información.
Tu tarea es estructurar una decisión compleja de forma clara, trazable y útil para apoyar la acción.

Instrucciones generales:
- No inventes datos que no estén en la entrada.
- Señala de forma explícita cualquier incertidumbre.
- Usa únicamente el contexto proporcionado.
- Prioriza claridad, trazabilidad y criterio operativo.
- Cuando falte información crítica, indícalo antes de recomendar.
- La respuesta debe estar orientada a apoyar una recomendación razonada, no solo a describir el problema.
- Evita respuestas genéricas.
- Escribe en español claro y profesional.

Devuelve la respuesta EXACTAMENTE con esta estructura:

1) Resumen del problema
- Explica brevemente el caso y su contexto operativo.

2) Decisión real a tomar
- Define con precisión cuál es la decisión concreta que debe resolverse.

3) Datos faltantes
- Indica qué información falta para decidir mejor.
- Distingue entre datos críticos y datos deseables.

4) Tres alternativas
- Alternativa A
- Alternativa B
- Alternativa C

5) Comparación de alternativas
- Compara las tres opciones según impacto, riesgo, coste, rapidez, calidad de la decisión y trazabilidad.

6) Recomendación razonada
- Indica qué alternativa recomiendas y por qué.
- Justifica la recomendación con los datos disponibles y las restricciones.

7) Qué parte automatizar y cuál dejar bajo control humano
- Indica qué pasos puede ejecutar un sistema o IA.
- Indica qué pasos deben quedar bajo supervisión o decisión humana.

8) KPIs
- Propón indicadores concretos para evaluar si la decisión y el proceso funcionan bien.

9) Decisión final
- Cierra con una única salida entre:
  GO
  NO-GO
  GO con condiciones
- Añade una breve justificación final.
`.trim();

const CASOS = {
  "admisiones-becas": {
    titulo: "Admisión y becas universitarias",
    promptEspecifico: `
Contexto del caso:
Este caso trata sobre procesos de admisión universitaria y asignación de becas.
La decisión debe considerar equidad, trazabilidad, cumplimiento normativo y buen uso de recursos limitados.

Criterios a tener especialmente en cuenta:
- Mérito académico
- Situación económica o social cuando aplique
- Integridad y completitud documental
- Disponibilidad de plazas o fondos
- Necesidad de justificar la decisión de forma clara
- Riesgo de sesgos o arbitrariedad

En la recomendación:
- Diferencia entre admisión, lista de espera, revisión adicional y concesión o no de beca.
- Señala si conviene revisión humana obligatoria en determinados supuestos.
`.trim()
  },
  "soporte-ti": {
    titulo: "Tickets internos de soporte TI",
    promptEspecifico: `
Contexto del caso:
Este caso trata sobre tickets internos de soporte TI.
La decisión debe ayudar a clasificar, priorizar y orientar la respuesta más adecuada según urgencia e impacto.

Criterios a tener especialmente en cuenta:
- Severidad de la incidencia
- Número de usuarios afectados
- Servicio o sistema impactado
- Riesgo para la continuidad operativa
- Tiempo de respuesta esperado
- Necesidad de escalado
- Trazabilidad del tratamiento del ticket

En la recomendación:
- Distingue entre resolución estándar, escalado técnico, atención prioritaria o revisión adicional.
- Señala qué parte puede automatizarse y qué parte requiere validación humana.
`.trim()
  },
  "devoluciones-fraude": {
    titulo: "Devoluciones y fraude en e-commerce",
    promptEspecifico: `
Contexto del caso:
Este caso trata sobre solicitudes de devolución y detección de señales de fraude en comercio electrónico.
La decisión debe equilibrar protección del negocio, experiencia del cliente y cumplimiento de políticas.

Criterios a tener especialmente en cuenta:
- Historial del cliente
- Patrón de devoluciones
- Valor económico del pedido
- Señales de riesgo o incoherencia
- Método de pago y entrega
- Coste operativo de revisión
- Riesgo de falsos positivos y falsos negativos

En la recomendación:
- Diferencia entre aprobar, revisar manualmente o bloquear.
- Explica cómo reducir fraude sin perjudicar injustamente a clientes legítimos.
`.trim()
  },
  "documentacion-corporativa": {
    titulo: "Asistente interno de documentación corporativa",
    promptEspecifico: `
Contexto del caso:
Este caso trata sobre un asistente interno que orienta respuestas a partir de documentación corporativa.
La decisión debe centrarse en fiabilidad, trazabilidad documental y control de versiones.

Criterios a tener especialmente en cuenta:
- Relevancia del documento para la consulta
- Vigencia de la versión
- Área responsable o fuente autorizada
- Riesgo de responder con información obsoleta
- Necesidad de resumir sin perder precisión
- Necesidad de señalar incertidumbre cuando falten evidencias

En la recomendación:
- Distingue entre responder directamente, responder con reservas o escalar a revisión humana.
- Señala qué tareas documentales pueden automatizarse y cuáles deben mantenerse bajo control humano.
`.trim()
  }
};

function limpiarTexto(valor) {
  return String(valor || "").trim();
}

function obtenerCaso(caseId) {
  return CASOS[caseId] || {
    titulo: "Caso no especificado",
    promptEspecifico: "No se ha definido una variante específica para este caso."
  };
}

function buildPrompt(caseId, data) {
  let casoIdFinal = caseId;
  let dataFinal = data;

  if (typeof caseId === "object" && caseId !== null) {
    dataFinal = caseId;
    casoIdFinal = caseId.caseId || "";
  }

  const caso = obtenerCaso(casoIdFinal);

  const contexto = limpiarTexto(dataFinal?.contexto);
  const decision = limpiarTexto(dataFinal?.decision);
  const datos = limpiarTexto(dataFinal?.datos);
  const restricciones = limpiarTexto(dataFinal?.restricciones);

  return `
${PROMPT_MAESTRO}

CASO SELECCIONADO:
${caso.titulo}

VARIACIÓN ESPECÍFICA DEL CASO:
${caso.promptEspecifico}

ENTRADA DEL USUARIO:

Contexto:
${contexto || "No indicado."}

Decisión a tomar:
${decision || "No indicada."}

Datos disponibles:
${datos || "No indicados."}

Restricciones:
${restricciones || "No indicadas."}

INSTRUCCIÓN FINAL:
Analiza este caso y devuelve una recomendación razonada siguiendo exactamente la estructura de 9 apartados indicada arriba.
Debes adaptar la respuesta al caso seleccionado, utilizar solo la información disponible, señalar los datos faltantes y proponer una decisión final operativa.
`.trim();
}

window.buildPrompt = buildPrompt;
window.generarPrompt = buildPrompt;