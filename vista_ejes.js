/**
 * Vista por ejes para la malla curricular.
 *
 * Integración: cargar este archivo DESPUÉS del script principal de index.html.
 * Usa el campo opcional subject.eje (1, 2, 3; null o ausente = sin eje).
 * No modifica el JSON, la cuadrícula, las conexiones ni los cálculos de horas.
 */
(function () {
  "use strict";
  
  const NOMBRES_EJES = {
    1: "Electrónica programable para Telecomunicaciones",
    2: "Sistemas e Infraestructura de Telecomunicaciones",
    3: "Redes, Virtualización y Servicios de Telecomunicaciones"
  };

  if (document.getElementById("btn-vista-ejes")) return;

  const board = document.getElementById("board");
  const wrapper = document.getElementById("board-wrapper");
  const toolbar = document.querySelector(".toolbar");
  const createCardOriginal = window.createSubjectCard;

  if (!board || !wrapper || !toolbar || typeof createCardOriginal !== "function") {
    console.warn("Vista por ejes: no se encontró la estructura esperada de la malla.");
    return;
  }

  const palette = {
      "1": {
          fill: "#E8F1FA",
          border: "#3975A8",
          title: `Eje 1: ${NOMBRES_EJES[1]}`
      },
      "2": {
          fill: "#E7F3EB",
          border: "#41835E",
          title: `Eje 2: ${NOMBRES_EJES[2]}`
      },
      "3": {
          fill: "#F0EBF8",
          border: "#8063AD",
          title: `Eje 3: ${NOMBRES_EJES[3]}`
      },
      "sin-eje": {
          fill: "#F1F3F4",
          border: "#A0AAB0",
          title: "Sin eje asignado"
      }
  };

  function getAxis(value) {
    const eje = String(value ?? "").trim();
    return ["1", "2", "3"].includes(eje) ? eje : "sin-eje";
  }

  const colorsCSS = Object.entries(palette).map(([id, cfg]) =>
    `#board-wrapper.modo-vista-ejes .subject-card[data-eje="${id}"] {
      --eje-fondo: ${cfg.fill};
      --eje-borde: ${cfg.border};
    }`
  ).join("\n");

  const styles = document.createElement("style");
  styles.id = "estilos-vista-ejes";
  styles.textContent = `
    ${colorsCSS}

    /* Se conserva el resaltado original de prerrequisitos/correquisitos. */
    #board-wrapper.modo-vista-ejes .subject-card[data-eje]:not(.highlight-req):not(.highlight-next) {
      background-color: var(--eje-fondo) !important;
    }
    #board-wrapper.modo-vista-ejes .subject-card[data-eje]:not(.pinned):not(.highlight-req):not(.highlight-next) {
      border-color: var(--eje-borde) !important;
    }
    #board-wrapper.modo-vista-ejes .subject-card[data-eje] .subject-title,
    #board-wrapper.modo-vista-ejes .subject-card[data-eje] .subject-header,
    #board-wrapper.modo-vista-ejes .subject-card[data-eje] .subject-header span,
    #board-wrapper.modo-vista-ejes .subject-card[data-eje] .subject-footer,
    #board-wrapper.modo-vista-ejes .subject-card[data-eje] .subject-footer * {
      color: #283B47 !important;
    }

    /* La etiqueta E1/E2/E3 evita depender exclusivamente del color. */
    .etiqueta-vista-ejes {
      display: none;
    }
    #board-wrapper.modo-vista-ejes .etiqueta-vista-ejes {
      display: inline-block;
      font-weight: 800;
      padding: 0 4px;
      border: 1px solid var(--eje-borde);
      border-radius: 3px;
      line-height: 1.3;
      white-space: nowrap;
    }

    /* Dentro del board-wrapper para entrar en la captura original del PDF. */
    #leyenda-vista-ejes {
      display: none;
      box-sizing: border-box;
      padding: 8px 12px;
      margin-bottom: 2px;
      border: 1px solid #D5DCE2;
      border-radius: 6px;
      background-color: #FFFFFF;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 16px;
      color: #334155;
      font-size: 12px;
      font-weight: 600;
    }
    #board-wrapper.modo-vista-ejes #leyenda-vista-ejes {
      display: flex;
    }
    #leyenda-vista-ejes > span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .muestra-vista-ejes {
      width: 13px;
      height: 13px;
      box-sizing: border-box;
      display: inline-block;
      flex-shrink: 0;
      border: 1.5px solid;
      border-radius: 2px;
    }
  `;
  document.head.appendChild(styles);

  // Añadir metadatos visuales a las tarjetas que crea el código existente.
  // El generador original continúa resolviendo nombre, créditos, alertas y eventos.
  function decorateCard(card, subject) {
    const eje = getAxis(subject.eje);
    card.dataset.eje = eje;

    const header = card.querySelector(".subject-header");
    if (header && eje !== "sin-eje") {
      const badge = document.createElement("span");
      badge.className = "etiqueta-vista-ejes";
      badge.textContent = "E" + eje;
      badge.title = palette[eje].title;
      header.insertBefore(badge, header.lastElementChild);
    }
    return card;
  }

  window.createSubjectCard = function (subject, ...args) {
    return decorateCard(createCardOriginal.call(this, subject, ...args), subject);
  };

  const legend = document.createElement("div");
  legend.id = "leyenda-vista-ejes";
  legend.setAttribute("aria-label", "Leyenda de ejes curriculares");
  Object.entries(palette).forEach(([id, cfg]) => {
    const entry = document.createElement("span");
    const swatch = document.createElement("span");
    swatch.className = "muestra-vista-ejes";
    swatch.style.backgroundColor = cfg.fill;
    swatch.style.borderColor = cfg.border;
    swatch.setAttribute("aria-hidden", "true");
    entry.appendChild(swatch);
    entry.appendChild(document.createTextNode(cfg.title));
    legend.appendChild(entry);
  });
  wrapper.insertBefore(legend, board);

  const button = document.createElement("button");
  button.id = "btn-vista-ejes";
  button.type = "button";
  button.textContent = "Vista por ejes";
  button.title = "Alternar entre los colores originales y los ejes curriculares";
  button.setAttribute("aria-pressed", "false");
  const group = document.createElement("div");
  group.className = "toolbar-group";
  group.appendChild(button);
  toolbar.appendChild(group);

  function setAxisMode(active) {
    wrapper.classList.toggle("modo-vista-ejes", active);
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
    // El nuevo alto de la leyenda desplaza las filas; redibujar las conexiones
    // con el mecanismo del programa, no calcularlas de nuevo en esta extensión.
    requestAnimationFrame(() => {
      if (typeof window.drawConnections === "function") {
        window.drawConnections();
      }
    });
  }

  button.addEventListener("click", () => {
    setAxisMode(!wrapper.classList.contains("modo-vista-ejes"));
  });

  // Si se incorpora mientras ya hay una malla cargada, reconstruir sus tarjetas.
  if (board.querySelector(".subject-card") && typeof window.renderBoard === "function") {
    window.renderBoard();
    setAxisMode(false);
  }
})();
