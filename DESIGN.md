# DESIGN.md — Space Lab Sesiones Educativas

`css/tokens.css` define la paleta efectiva del producto.

## Visual World: Índigo Académico & Negro Puro

Sistema editorial-pedagógico con contraste alto, secuencia guiada y jerarquía visual en las cuatro superficies web (`index.html`, `descargas_landing.html`, `conexion.html` y `admin.html`).

### Escena física de uso
Docentes peruanos (Inicial, Primaria y Secundaria) preparando sesiones de aprendizaje alineadas al CNEB de noche en casa, en sala de profesores con luz fluorescente o desde móvil entre clases. Prioriza legibilidad sostenida, contraste nítido en negro puro nocturno y jerarquía inmediata sin ruido decorativo.

### Estrategia de color (Porcelana Índigo / Negro Puro `#000000`)

| Token | Modo Claro (Porcelana) | Modo Oscuro (Negro Puro) | Uso |
| --- | --- | --- | --- |
| `--color-background` | `#F7F8FC` | `#000000` | Lienzo principal (porcelana clara / negro puro OLED) |
| `--color-card` | `#FFFFFF` | `#0B0B0E` | Superficies elevadas y tarjetas |
| `--color-card-surface` | `#EEF1F8` | `#141419` | Paneles secundarios, barras y controles |
| `--color-foreground` | `#0F172A` | `#F8FAFC` | Texto principal (contraste > 15:1) |
| `--color-muted-foreground` | `#3E4B63` | `#A1A1AA` | Texto secundario y etiquetas (contraste ≥ 7:1) |
| `--color-border` | `#CFD6E6` | `rgba(255, 255, 255, 0.14)` | Bordes nítidos de 1px |
| `--color-primary` | `#1B3168` | `#6C95FF` | Acción primaria (índigo académico / índigo luminoso) |
| `--color-primary-hover` | `#132145` | `#8BAEFF` | Hover primario |
| `--color-choice-selected` | `#1B3168` | `#6C95FF` | Opción, paso o sección activa |
| `--color-action-secondary` | `#FFFFFF` | `#141419` | Botones de apoyo |
| `--color-alternate` | `#9A5B13` | `#F0B354` | Ámbar dorado editorial para rutas alternativas y créditos |
| `--color-accent-warm` | `#B87119` | `#F0B354` | Advertencias y acentos cálidos |
| `--color-success` | `#0F6A4A` | `#34D399` | Confirmaciones y estado conectado |
| `--color-destructive` | `#B42318` | `#F87171` | Errores y acciones destructivas |

### Tipografía unificada (4 superficies)
- **Display y encabezados:** `Bricolage Grotesque` (tracking `-0.025em`, `text-wrap: balance`).
- **Interfaz y lectura:** `Source Sans 3` (medida `65–72ch`, `font-variant-numeric: tabular-nums` en tablas, créditos y contadores).
- **Código, puertos y versiones:** `JetBrains Mono` (estrictamente para datos técnicos, nunca como adorno).
- **Hoja imprimible A4 (`.session-sheet` / `print.css`):** mantiene `EB Garamond` y sus tokens oficiales MINEDU intactos sobre papel blanco.

### Reglas de acabado (Craft Floor)
- Sin texto con degradado, sin halos neón sin desplazamiento, sin *glassmorphism* decorativo y sin bordes laterales de un solo lado en cajas redondeadas.
- Superficies de navegador personalizadas desde la paleta (`::selection`, `caret-color`, `:focus-visible`, `scrollbar-color`).
- Movimiento único y sobrio con curva exponencial (`cubic-bezier(0.16, 1, 0.3, 1)`), respetando `prefers-reduced-motion: reduce`.
