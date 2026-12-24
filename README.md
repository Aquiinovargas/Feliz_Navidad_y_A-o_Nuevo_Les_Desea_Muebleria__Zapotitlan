# Felices Fiestas - Mueblería Zapotitlán

Tarjeta navideña interactiva con animaciones, fuegos artificiales, música, cuenta regresiva y juegos.

## Estructura

```text
Felices_Fiestas_Muebleria_Zapotitlan/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
└── assets/
    ├── audio/
    │   └── villancico.mp3
    └── img/
        ├── navidad-01.webp
        ├── navidad-02.webp
        ├── navidad-03.webp
        └── navidad-04.webp
```

## Ver el proyecto

Abre `index.html` en un navegador. Para probarlo localmente desde una terminal:

```bash
python3 -m http.server 8000
```

Después visita `http://localhost:8000`.

## Publicar en GitHub

Desde esta carpeta:

```bash
git init
git add .
git commit -m "Organiza tarjeta navidena de Muebleria Zapotitlan"
git branch -M main
git remote add origin https://github.com/USUARIO/REPOSITORIO.git
git push -u origin main
```

Si ya creaste el repositorio y configuraste el remoto, omite `git remote add origin` y usa:

```bash
git add .
git commit -m "Separa HTML CSS JavaScript y recursos"
git push
```

> La música puede requerir que el visitante toque la página primero, debido a las restricciones de reproducción automática de los navegadores.
