# Как задеплоить Rep Desk

## Вариант 1: Netlify Drop (самый простой)
1. `npm run build`
2. Открой https://app.netlify.com/drop
3. Перетащи папку `dist/` в браузер
4. Готово — получишь URL типа `random-name.netlify.app`
5. Переименуй в Settings → Domain management

## Вариант 2: Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod --dir=dist
```

## Вариант 3: Vercel
```bash
npm install -g vercel
vercel --prod
```

## Вариант 4: GitHub Pages
```bash
npm run deploy
```
Сайт будет на `https://{username}.github.io/rep-desk`

## SPA Routing
Файл `dist/_redirects` и `netlify.toml` обеспечивают правильный роутинг для SPA.
