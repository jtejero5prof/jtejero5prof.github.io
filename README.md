# Rutes Xanascat

Guia interactiva per comparar albergs Xanascat i planificar escapades en família.

## Desenvolupament local

Requereix Node.js 22 o superior.

```sh
npm install
npm run dev
```

## Publicació

El repositori `jtejero5prof.github.io` es publica automàticament a GitHub Pages amb GitHub Actions cada vegada que s'actualitza la branca `main`. El lloc públic és:

https://jtejero5prof.github.io/

## Alternativa de publicació amb Netlify

`netlify.toml` configura la compilació (`npm run build`) i la carpeta publicada (`dist`).
Per activar el desplegament, importa aquest repositori a Netlify i connecta'l amb GitHub; Netlify
desplegarà la branca `main` i assignarà un subdomini gratuït `*.netlify.app`. Les persones que
visitin el web no necessiten cap compte. Aquest desplegament és independent de GitHub Pages, que
continuarà publicant el web actualment.
