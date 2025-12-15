# Reporte Técnico: Graficador de Funciones con React

**Fecha:** 15 de Diciembre de 2024
**Autor:** Antigravity (AI Assistant)

## 1. Introducción

Este documento detalla la arquitectura y las decisiones de diseño tomadas para el desarrollo del "Graficador de Funciones", una aplicación web interactiva construida con React. El objetivo principal fue crear una herramienta intuitiva que permita a los usuarios visualizar funciones matemáticas en tiempo real.

## 2. Arquitectura de Componentes

La aplicación sigue una arquitectura de componentes funcional y modular, típica de aplicaciones React modernas.

### Estructura de Archivos
```
src/
├── App.jsx            # Componente raíz y orquestador de estado
├── index.css          # Estilos globales y diseño de UI
├── main.jsx           # Punto de entrada de la aplicación
├── components/        
│   ├── FunctionInput.jsx # Input para la expresión matemática
│   ├── RangeInput.jsx    # Inputs para min/max del eje X
│   └── Graph.jsx         # Wrapper de visualización (Chart.js)
└── utils/
    └── mathUtils.js      # Lógica pura de evaluación matemática
```

### Descripción de Componentes

1.  **App (Contenedor Principal):**
    -   Actúa como la "fuente de verdad" (Single Source of Truth).
    -   Mantiene el estado global de la aplicación (expresión, rango, errores).
    -   Coordina la comunicación entre los inputs y el gráfico.

2.  **FunctionInput:**
    -   Componente presentacional (dumb component).
    -   Recibe el valor actual de la función y un callback para notificar cambios.

3.  **RangeInput:**
    -   Maneja dos entradas numéricas para definir el dominio de la función $[x_{min}, x_{max}]$.
    -   Valida inputs numéricos básicos.

4.  **Graph:**
    -   Encapsula la complejidad de la librería `react-chartjs-2`.
    -   Transforma los puntos de datos calculados (`{x, y}`) en el formato esperado por Chart.js.
    -   Configura escalas lineales y opciones de responsividad.

## 3. Manejo del Estado (State Management)

Se optó por el hook `useState` para el manejo del estado local, dado que la complejidad de la aplicación no justificaba el uso de gestores globales como Redux o Context API.

### Estados Principales:
-   `expression` (string): Almacena la cadena de texto de la función (ej. "Math.sin(x)").
-   `range` (object): Objeto simple `{ min: number, max: number }`.
-   `error` (string | null): Almacena mensajes de error para feedback al usuario.

### Optimización con `useMemo`:
Para evitar recálculos costosos y parpadeos innecesarios en el renderizado, la generación de los puntos del gráfico se memorizó utilizando el hook `useMemo`.

```javascript
const dataPoints = useMemo(() => {
    // Lógica de generación y validación
}, [expression, range]);
```
Esto asegura que la función `generateDataPoints` solo se ejecute cuando el usuario modifica la entrada o el rango, y no en re-renderizados incidentales.

## 4. Elección de Librería de Gráficos

Se seleccionó **Chart.js** (vía `react-chartjs-2`) por las siguientes razones:

1.  **Rendimiento en Canvas:** A diferencia de librerías basadas en SVG (como Recharts), Chart.js renderiza en un elemento HTML5 `<canvas>`, lo cual es superior para graficar grandes conjuntos de puntos (en nuestro caso, 200+ puntos para suavidad) sin sobrecargar el DOM.
2.  **Facilidad de Uso:** Provee escalas lineales automáticas y manejo de ejes out-of-the-box.
3.  **Manejo de "Huecos" (Gaps):** Chart.js maneja elegantemente valores `null`. Si una función es indefinida en un punto (ej. `1/0`), la línea del gráfico se interrumpe limpiamente en lugar de trazar una línea errónea a 0 o infinito.

## 5. Implementación Matemática

Para evaluar las funciones ingresadas por el usuario, se utilizó el constructor `Function` de JavaScript nativo en lugar de `eval()`.
-   **Ventaja:** Permite soportar nativamente toda la librería `Math` de JS (`Math.sin`, `Math.pow`, etc.) sin escribir un parser complejo.
-   **Seguridad:** Aunque el uso de `new Function` conlleva riesgos de seguridad similares a `eval` si se ejecuta código arbitrario, en una aplicación puramente del lado del cliente (Client-Side Only), el riesgo se limita al navegador del propio usuario, lo cual es aceptable para una herramienta calculadora de este tipo.

## 6. Conclusión

El resultado es una SPA (Single Page Application) robusta, performante y estéticamente agradable. La arquitectura modular permite una fácil extensión futura (ej. agregar eje Y dinámico o múltiples funciones simultáneas).
