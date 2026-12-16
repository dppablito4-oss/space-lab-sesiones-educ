# DESIGN.md — Space Lab Sesiones Educativas

`css/tokens.css` define la paleta efectiva del producto.

## Visual World: Taller Editorial Curricular

Reemplaza el tema heredado (azul corporativo Fluent en claro y negro neón cian/violeta con partículas galácticas en oscuro) por un sistema editorial-pedagógico coherente en las cuatro superficies web (`index.html`, `descargas_landing.html`, `conexion.html` y `admin.html`).

### Escena física de uso
Docentes peruanos (Inicial, Primaria y Secundaria) preparando sesiones de aprendizaje alineadas al CNEB de noche en casa, en sala de profesores con luz fluorescente o desde móvil entre clases. Prioriza legibilidad sostenida, contraste alto y jerarquía inmediata sin ruido decorativo.

### Estrategia de color (Committed Botanical Emerald + Alabaster / Graphite)

| Token | Modo Claro (Default) | Modo Oscuro (Nocturno) | Uso |
| --- | --- | --- | --- |
| `--color-background` | `#F7F5F0` | `#101114` | Lienzo principal (papel alabastro / grafito) |
| `--color-card` | `#FFFFFF` | `#17191D` | Superficies elevadas y tarjetas |
| `--color-card-surface` | `#EFECE4` | `#1E2026` | Paneles secundarios y barras |
| `--color-foreground` | `#181A17` | `#F3F4F6` | Texto principal (contraste > 14:1) |
| `--color-muted-foreground` | `#4B524A` | `#ACB1BA` | Texto secundario y etiquetas (contraste ≥ 7:1) |
| `--color-border` | `#D8D3C8` | `rgba(232, 234, 237, 0.14)` | Bordes minerales de 1px |
| `--color-primary` | `#0F5C4A` | `#32C86A` | Acción primaria (verde botánico / verde funcional) |
| `--color-primary-hover` | `#0A4235` | `#52DA81` | Hover primario |
| `--color-choice-selected` | `#305343` | `#235B40` | Opción, paso o sección activa |
| `--color-action-secondary` | `#E1E3DC` | `#343A42` | Botones de apoyo |
| `--color-alternate` | `#A34B2F` | `#E49770` | Terracota para rutas alternativas como continuar un borrador o ver la instalación |
| `--color-accent-warm` | `#8A4B08` | `#F0B45A` | Advertencias |
| `--color-success` | `#115E38` | `#52DE87` | Confirmaciones y estado conectado |
| `--color-destructive` | `#9E1C14` | `#F87979` | Errores y acciones destructivas |

### Tipografía unificada (4 superficies)
- **Display y encabezados:** `Bricolage Grotesque` (tracking `-0.025em`, `text-wrap: balance`).
- **Interfaz y lectura:** `Source Sans 3` (medida `65–72ch`, `font-variant-numeric: tabular-nums` en tablas, créditos y contadores).
- **Código, puertos y versiones:** `JetBrains Mono` (estrictamente para datos técnicos, nunca como adorno).
- **Hoja imprimible A4 (`.session-sheet` / `print.css`):** mantiene `EB Garamond` y sus tokens oficiales MINEDU intactos.

### Reglas de acabado (Craft Floor)
- Sin texto con degradado, sin halos neón sin desplazamiento, sin *glassmorphism* decorativo y sin bordes laterales de un solo lado en cajas redondeadas.
- Superficies de navegador personalizadas desde la paleta (`::selection`, `caret-color`, `:focus-visible`, `scrollbar-color`).
- Movimiento único y sobrio con curva exponencial (`cubic-bezier(0.16, 1, 0.3, 1)`), respetando `prefers-reduced-motion: reduce`.
