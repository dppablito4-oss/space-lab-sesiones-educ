# DESIGN.md — Space Lab Sesiones Educativas

## Visual World: Taller Editorial Curricular

Reemplaza el tema heredado (azul corporativo Fluent en claro y negro neón cian/violeta con partículas galácticas en oscuro) por un sistema editorial-pedagógico coherente en las cuatro superficies web (`index.html`, `descargas_landing.html`, `conexion.html` y `admin.html`).

### Escena física de uso
Docentes peruanos (Inicial, Primaria y Secundaria) preparando sesiones de aprendizaje alineadas al CNEB de noche en casa, en sala de profesores con luz fluorescente o desde móvil entre clases. Prioriza legibilidad sostenida, contraste alto y jerarquía inmediata sin ruido decorativo.

### Estrategia de color (Committed Botanical Emerald + Alabaster / Slate Forest)

| Token | Modo Claro (Default) | Modo Oscuro (Nocturno) | Uso |
| --- | --- | --- | --- |
| `--color-background` | `#F7F5F0` | `#101513` | Lienzo principal (papel alabastro / pizarra bosque) |
| `--color-card` | `#FFFFFF` | `#161D1A` | Superficies elevadas y tarjetas |
| `--color-card-surface` | `#EFECE4` | `#1C2521` | Paneles secundarios y barras |
| `--color-foreground` | `#181A17` | `#F2F0EA` | Texto principal (contraste > 14:1) |
| `--color-muted-foreground` | `#4F544C` | `#A6AFA8` | Texto secundario y etiquetas (contraste ≥ 7:1) |
| `--color-border` | `#DDD8CE` | `rgba(226, 232, 224, 0.14)` | Bordes minerales de 1px |
| `--color-primary` | `#0F5C4A` | `#34B395` | Acción primaria (Verde Botánico / Salvia) |
| `--color-primary-hover` | `#0B4638` | `#4CC7AA` | Hover primario |
| `--color-primary-dim` | `#E4F2EE` | `#13342C` | Fondos tintados y estados activos |
| `--color-accent-warm` | `#B86B11` | `#E5A94C` | Acento editorial cálido (badges CNEB, avisos) |
| `--color-success` | `#157347` | `#4ADE80` | Confirmaciones y estado conectado |
| `--color-destructive` | `#B42318` | `#F87171` | Errores y acciones destructivas |

### Tipografía unificada (4 superficies)
- **Display y encabezados:** `Bricolage Grotesque` (tracking `-0.025em`, `text-wrap: balance`).
- **Interfaz y lectura:** `Source Sans 3` (medida `65–72ch`, `font-variant-numeric: tabular-nums` en tablas, créditos y contadores).
- **Código, puertos y versiones:** `JetBrains Mono` (estrictamente para datos técnicos, nunca como adorno).
- **Hoja imprimible A4 (`.session-sheet` / `print.css`):** mantiene `EB Garamond` y sus tokens oficiales MINEDU intactos.

### Reglas de acabado (Craft Floor)
- Sin texto con degradado, sin halos neón sin desplazamiento, sin *glassmorphism* decorativo y sin bordes laterales de un solo lado en cajas redondeadas.
- Superficies de navegador personalizadas desde la paleta (`::selection`, `caret-color`, `:focus-visible`, `scrollbar-color`).
- Movimiento único y sobrio con curva exponencial (`cubic-bezier(0.16, 1, 0.3, 1)`), respetando `prefers-reduced-motion: reduce`.
