# Graficador de Funciones (React)

Aplicación web interactiva para graficar funciones matemáticas utilizando React y Chart.js.

## Prerrequisitos

- Node.js (versión 14 o superior recomendada)
- npm (incluido con Node.js)

## Instalación

1.  Abrir una terminal en la carpeta del proyecto.
2.  Instalar las dependencias:
    ```bash
    npm install
    ```

## Ejecución

### Desarrollo (Local)
Para iniciar el servidor de desarrollo y ver la aplicación en vivo:
```bash
npm run dev
```
La aplicación estará disponible típicamente en `http://localhost:5173/`.

### Producción
Para construir la aplicación para producción:
```bash
npm run build
```
Para previsualizar la build de producción:
```bash
npm run preview
```

## Características de la Aplicación

- **Entrada de Función**: Admite sintaxis de JavaScript (ej. `Math.sin(x)`, `x**2`).
- **Rango Dinámico**: Control total sobre los límites mínimo y máximo del eje X.
- **Gráfico Interactivo**: Visualización clara con Chart.js, incluyendo tooltips al pasar el mouse.
- **Manejo de Errores**: Mensajes claros cuando la sintaxis es inválida.

## Notas de Uso
- Asegúrese de usar `x` como la variable.
- Para funciones trigonométricas, use el prefijo `Math.` (ej. `Math.cos(x)`).
