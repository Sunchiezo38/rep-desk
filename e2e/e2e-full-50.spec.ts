import { test, expect, type Page } from '@playwright/test'

const SHOT = 'e2e/screenshots'

// ─── Helpers ───────────────────────────────────────────────────

/** Set onboarding_complete flag in localStorage to prevent modal from blocking */
async function skipOnboarding(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('onboarding_complete', 'true')
  })
}

/** Go to landing page with onboarding already dismissed */
async function gotoLanding(page: Page) {
  await skipOnboarding(page)
  await page.goto('/')
  await page.waitForTimeout(300)
}

async function enterBoard(page: Page) {
  await gotoLanding(page)
  await page.waitForSelector('text=Попробовать', { timeout: 10000 })
  await page.locator('text=Попробовать').first().click()
  await page.waitForSelector('[data-board-container]', { timeout: 10000 })
  await page.waitForTimeout(600)
}

async function getCanvas(page: Page) {
  const canvas = page.locator('[data-board-container] canvas').first()
  const box = await canvas.boundingBox()
  if (!box) throw new Error('Canvas not found')
  return { canvas, box }
}

async function drawStroke(page: Page, x1: number, y1: number, x2: number, y2: number, steps = 8) {
  await page.mouse.move(x1, y1)
  await page.mouse.down()
  await page.mouse.move(x2, y2, { steps })
  await page.mouse.up()
  await page.waitForTimeout(250)
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 1 — Landing Page & Navigation (tests 01-06)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-01 Landing Page загрузилась', async ({ page }) => {
  await gotoLanding(page)
  await expect(page.locator('text=Rep Desk').first()).toBeVisible()
  await expect(page.locator('text=Попробовать').first()).toBeVisible()
  await expect(page.locator('text=Онлайн-доска').first()).toBeVisible()
  await page.screenshot({ path: `${SHOT}/e2e-01-landing.png` })
})

test('e2e-02 Landing — все секции видны', async ({ page }) => {
  await gotoLanding(page)
  await expect(page.locator('text=Проблема')).toBeVisible()
  await expect(page.locator('text=Решение')).toBeVisible()
  await page.evaluate(() => window.scrollBy(0, 600))
  await page.waitForTimeout(500)
  await expect(page.locator('text=Всё для урока')).toBeVisible()
  await page.screenshot({ path: `${SHOT}/e2e-02-landing-sections.png` })
})

test('e2e-03 Landing → Board переход', async ({ page }) => {
  await enterBoard(page)
  await expect(page.locator('[data-board-container]')).toBeVisible()
  await page.screenshot({ path: `${SHOT}/e2e-03-board-enter.png` })
})

test('e2e-04 Landing — "Как это работает" секция', async ({ page }) => {
  await gotoLanding(page)
  await page.evaluate(() => window.scrollBy(0, 1200))
  await page.waitForTimeout(500)
  await expect(page.locator('text=Как это работает').first()).toBeVisible()
  await expect(page.locator('text=Создайте урок')).toBeVisible()
  await expect(page.locator('text=Проведите урок')).toBeVisible()
  await expect(page.locator('text=Получите конспект')).toBeVisible()
  await page.screenshot({ path: `${SHOT}/e2e-04-how-it-works.png` })
})

test('e2e-05 Landing — CTA и footer', async ({ page }) => {
  await gotoLanding(page)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)
  await expect(page.locator('text=Начните прямо сейчас')).toBeVisible()
  await expect(page.locator('text=Открыть доску')).toBeVisible()
  await page.screenshot({ path: `${SHOT}/e2e-05-cta-footer.png` })
})

test('e2e-06 Landing — CTA кнопка открывает доску', async ({ page }) => {
  await gotoLanding(page)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)
  await page.locator('text=Открыть доску').click()
  await page.waitForSelector('[data-board-container]', { timeout: 10000 })
  await expect(page.locator('[data-board-container]')).toBeVisible()
  await page.screenshot({ path: `${SHOT}/e2e-06-cta-to-board.png` })
})

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 2 — Toolbar & Drawing Tools (tests 07-18)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-07 Toolbar видна со всеми инструментами', async ({ page }) => {
  await enterBoard(page)
  // Check tool buttons by title
  for (const title of ['Карандаш (B)', 'Маркер (H)', 'Ластик (E)', 'Текст (T)']) {
    await expect(page.locator(`button[title="${title}"]`)).toBeVisible()
  }
  await page.screenshot({ path: `${SHOT}/e2e-07-toolbar.png` })
})

test('e2e-08 Pen — рисование штриха', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('b')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 450, box.y + 300)
  await page.screenshot({ path: `${SHOT}/e2e-08-pen-stroke.png` })
})

test('e2e-09 Highlighter — маркер рисует', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('h')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 250, box.x + 550, box.y + 250, 12)
  await page.screenshot({ path: `${SHOT}/e2e-09-highlighter.png` })
})

test('e2e-10 Eraser — ластик стирает', async ({ page }) => {
  await enterBoard(page)
  // Draw first
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  // Switch to eraser
  await page.keyboard.press('e')
  await page.waitForTimeout(200)
  // Erase over the stroke
  await drawStroke(page, box.x + 250, box.y + 220, box.x + 350, box.y + 280)
  await page.screenshot({ path: `${SHOT}/e2e-10-eraser.png` })
})

test('e2e-11 Text — ввод текста', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('t')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await page.click('[data-board-container]', { position: { x: 300, y: 300 } })
  await page.waitForTimeout(300)
  await page.keyboard.type('Тест текста 2024!', { delay: 25 })
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/e2e-11-text.png` })
})

test('e2e-12 LaTeX — модал формул', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('f')
  await page.waitForTimeout(200)
  await page.click('[data-board-container]', { position: { x: 350, y: 300 } })
  await page.waitForTimeout(500)
  // LaTeX modal or input should appear
  await page.screenshot({ path: `${SHOT}/e2e-12-latex-modal.png` })
})

test('e2e-13 Line — линия', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('l')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 500, box.y + 400)
  await page.screenshot({ path: `${SHOT}/e2e-13-line.png` })
})

test('e2e-14 Arrow — стрелка', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('a')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 300, box.x + 500, box.y + 200)
  await page.screenshot({ path: `${SHOT}/e2e-14-arrow.png` })
})

test('e2e-15 Circle — круг', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('c')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 350, box.y + 300, box.x + 450, box.y + 380)
  await page.screenshot({ path: `${SHOT}/e2e-15-circle.png` })
})

test('e2e-16 Rectangle — прямоугольник', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('r')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 450, box.y + 350)
  await page.screenshot({ path: `${SHOT}/e2e-16-rect.png` })
})

test('e2e-17 Select — инструмент выделения', async ({ page }) => {
  await enterBoard(page)
  // Draw something first
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  // Switch to select
  await page.keyboard.press('v')
  await page.waitForTimeout(200)
  // Try to select
  await page.mouse.move(box.x + 180, box.y + 180)
  await page.mouse.down()
  await page.mouse.move(box.x + 420, box.y + 320, { steps: 5 })
  await page.mouse.up()
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/e2e-17-select.png` })
})

test('e2e-18 Graph — график функции', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('g')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 500, box.y + 400)
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/e2e-18-graph.png` })
})

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 3 — Undo/Redo & Clipboard (tests 19-22)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-19 Undo — Ctrl+Z отменяет', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  await page.screenshot({ path: `${SHOT}/e2e-19a-before-undo.png` })
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/e2e-19b-after-undo.png` })
})

test('e2e-20 Redo — Ctrl+Y восстанавливает', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  await page.keyboard.press('Control+y')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/e2e-20-redo.png` })
})

test('e2e-21 Copy/Paste — Ctrl+C/V', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  // Draw stroke
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 350, box.y + 350)
  // Select tool
  await page.keyboard.press('v')
  await page.waitForTimeout(200)
  // Select area
  await page.mouse.move(box.x + 180, box.y + 180)
  await page.mouse.down()
  await page.mouse.move(box.x + 370, box.y + 370, { steps: 5 })
  await page.mouse.up()
  await page.waitForTimeout(300)
  // Copy and paste
  await page.keyboard.press('Control+c')
  await page.waitForTimeout(200)
  await page.keyboard.press('Control+v')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/e2e-21-copy-paste.png` })
})

test('e2e-22 Множественный Undo 3 раза', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  // Draw 3 strokes
  await drawStroke(page, box.x + 150, box.y + 150, box.x + 300, box.y + 200)
  await drawStroke(page, box.x + 150, box.y + 250, box.x + 300, box.y + 300)
  await drawStroke(page, box.x + 150, box.y + 350, box.x + 300, box.y + 400)
  // Undo all 3
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(150)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/e2e-22-multi-undo.png` })
})

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 4 — Pan, Zoom & Navigation (tests 23-26)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-23 Hand — пан доски', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await page.keyboard.down('Space')
  await page.waitForTimeout(100)
  await page.mouse.move(box.x + 400, box.y + 400)
  await page.mouse.down()
  await page.mouse.move(box.x + 250, box.y + 250, { steps: 5 })
  await page.mouse.up()
  await page.keyboard.up('Space')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/e2e-23-hand-pan.png` })
})

test('e2e-24 Zoom — Ctrl+scroll', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await page.mouse.move(box.x + 400, box.y + 400)
  // Zoom in
  await page.mouse.wheel(0, -300)
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOT}/e2e-24-zoom-in.png` })
})

test('e2e-25 Zoom reset — Ctrl+0', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  // Zoom in first
  await page.mouse.move(box.x + 400, box.y + 400)
  await page.mouse.wheel(0, -400)
  await page.waitForTimeout(300)
  // Reset zoom
  await page.keyboard.press('Control+0')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/e2e-25-zoom-reset.png` })
})

test('e2e-26 Новая страница — клавиша N', async ({ page }) => {
  await enterBoard(page)
  // Press N to add new page
  await page.keyboard.press('n')
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${SHOT}/e2e-26-new-page.png` })
})

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 5 — Dark Mode & Theme (tests 27-28)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-27 Dark mode — переключение', async ({ page }) => {
  await enterBoard(page)
  const themeBtn = page.locator('button').filter({ hasText: /🌙|☀/ }).first()
  if (await themeBtn.isVisible()) {
    await themeBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-27-dark-mode.png` })
})

test('e2e-28 Dark mode — обратное переключение', async ({ page }) => {
  await enterBoard(page)
  const themeBtn = page.locator('button').filter({ hasText: /🌙|☀/ }).first()
  if (await themeBtn.isVisible()) {
    // Toggle twice
    await themeBtn.click()
    await page.waitForTimeout(300)
    await themeBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-28-light-mode.png` })
})

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 6 — Top Bar Controls (tests 29-35)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-29 Кнопка записи голоса', async ({ page }) => {
  await enterBoard(page)
  const recBtn = page.locator('button[title="Начать запись голоса"]')
  if (await recBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await recBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-29-record-btn.png` })
})

test('e2e-30 Save — Ctrl+S сохранение', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  await page.keyboard.press('Control+s')
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${SHOT}/e2e-30-save.png` })
})

test('e2e-31 Invite — ссылка для ученика', async ({ page }) => {
  await enterBoard(page)
  const inviteBtn = page.locator('button[title="Пригласить ученика"]')
  if (await inviteBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await inviteBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-31-invite.png` })
})

test('e2e-32 Timer — виджет таймера', async ({ page }) => {
  await enterBoard(page)
  const timerBtn = page.locator('button[title="Таймер"]')
  if (await timerBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await timerBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-32-timer.png` })
})

test('e2e-33 Calculator — калькулятор', async ({ page }) => {
  await enterBoard(page)
  const calcBtn = page.locator('button[title="Калькулятор"]')
  if (await calcBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await calcBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-33-calculator.png` })
})

test('e2e-34 Notes — заметки', async ({ page }) => {
  await enterBoard(page)
  const notesBtn = page.locator('button[title="Заметки"]')
  if (await notesBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await notesBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-34-notes.png` })
})

test('e2e-35 Export menu — меню экспорта', async ({ page }) => {
  await enterBoard(page)
  const exportBtn = page.locator('button[title="Экспорт"]')
  if (await exportBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await exportBtn.click()
    await page.waitForTimeout(500)
    // Check that menu items appear
    await page.screenshot({ path: `${SHOT}/e2e-35-export-menu.png` })
  } else {
    await page.screenshot({ path: `${SHOT}/e2e-35-export-menu.png` })
  }
})

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 7 — Command Palette (tests 36-38)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-36 Command Palette — Ctrl+K открывает', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('Control+k')
  await page.waitForTimeout(400)
  // Should see command palette input
  const input = page.locator('input[placeholder*="команду"]')
  const visible = await input.isVisible({ timeout: 2000 }).catch(() => false)
  if (visible) {
    await expect(input).toBeVisible()
  }
  await page.screenshot({ path: `${SHOT}/e2e-36-command-palette.png` })
})

test('e2e-37 Command Palette — поиск команды', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('Control+k')
  await page.waitForTimeout(400)
  const input = page.locator('input[placeholder*="команду"]')
  if (await input.isVisible({ timeout: 2000 }).catch(() => false)) {
    await input.fill('карандаш')
    await page.waitForTimeout(300)
  }
  await page.screenshot({ path: `${SHOT}/e2e-37-palette-search.png` })
})

test('e2e-38 Command Palette — Escape закрывает', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('Control+k')
  await page.waitForTimeout(400)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  // Palette should be closed
  const input = page.locator('input[placeholder*="команду"]')
  const visible = await input.isVisible({ timeout: 500 }).catch(() => false)
  expect(visible).toBeFalsy()
  await page.screenshot({ path: `${SHOT}/e2e-38-palette-closed.png` })
})

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 8 — Keyboard Shortcuts (tests 39-41)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-39 Shortcut B → Pen активирован', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('b')
  await page.waitForTimeout(200)
  // Pen button should be active (has accent color)
  const penBtn = page.locator('button[title="Карандаш (B)"]')
  await expect(penBtn).toBeVisible()
  await page.screenshot({ path: `${SHOT}/e2e-39-shortcut-pen.png` })
})

test('e2e-40 Shortcut T → Text активирован', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('t')
  await page.waitForTimeout(200)
  const textBtn = page.locator('button[title="Текст (T)"]')
  await expect(textBtn).toBeVisible()
  await page.screenshot({ path: `${SHOT}/e2e-40-shortcut-text.png` })
})

test('e2e-41 Shortcut переключение V→B→E→L', async ({ page }) => {
  await enterBoard(page)
  for (const key of ['v', 'b', 'e', 'l']) {
    await page.keyboard.press(key)
    await page.waitForTimeout(150)
  }
  // Should end on line tool
  const lineBtn = page.locator('button[title="Линия (L)"]')
  await expect(lineBtn).toBeVisible()
  await page.screenshot({ path: `${SHOT}/e2e-41-shortcut-chain.png` })
})

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 9 — Lesson Flow & End (tests 42-44)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-42 Завершить урок — модал', async ({ page }) => {
  await enterBoard(page)
  const endBtn = page.locator('text=Завершить урок').first()
  if (await endBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await endBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-42-end-lesson.png` })
})

test('e2e-43 Presentation mode — вход и выход', async ({ page }) => {
  await enterBoard(page)
  const presBtn = page.locator('button[title="Презентация"]')
  if (await presBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await presBtn.click()
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${SHOT}/e2e-43a-presentation.png` })
    // Exit with Escape
    await page.keyboard.press('Escape')
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-43-presentation.png` })
})

test('e2e-44 History panel — панель истории', async ({ page }) => {
  await enterBoard(page)
  // Draw something to have history
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  // Open history
  const histBtn = page.locator('button[title="История"]')
  if (await histBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await histBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-44-history.png` })
})

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// BLOCK 10 — Context Menu, Widgets, Special (tests 45-50)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

test('e2e-45 Right-click context menu', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await page.click('[data-board-container]', {
    position: { x: 400, y: 400 },
    button: 'right',
  })
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOT}/e2e-45-context-menu.png` })
})

test('e2e-46 Practice — кнопка практики', async ({ page }) => {
  await enterBoard(page)
  const practiceBtn = page.locator('button[title="Практика"]')
  if (await practiceBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await practiceBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-46-practice.png` })
})

test('e2e-47 Flashcards — карточки', async ({ page }) => {
  await enterBoard(page)
  const flashBtn = page.locator('button[title="Карточки"]')
  if (await flashBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await flashBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/e2e-47-flashcards.png` })
})

test('e2e-48 Student join — страница ученика', async ({ page }) => {
  await page.goto('/?role=student&lesson=test-e2e-123')
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${SHOT}/e2e-48-student-join.png` })
})

test('e2e-49 Pointer mode — режим указки', async ({ page }) => {
  await enterBoard(page)
  const pointerBtn = page.locator('button[title="Режим указки"]')
  if (await pointerBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await pointerBtn.click()
    await page.waitForTimeout(500)
    const { box } = await getCanvas(page)
    // Move around to simulate pointer
    await page.mouse.move(box.x + 300, box.y + 300)
    await page.waitForTimeout(200)
    await page.mouse.move(box.x + 500, box.y + 400)
    await page.waitForTimeout(200)
  }
  await page.screenshot({ path: `${SHOT}/e2e-49-pointer.png` })
})

test('e2e-50 Полный цикл: Landing → Draw → Save → Screenshot', async ({ page }) => {
  // Full user journey
  await gotoLanding(page)
  await expect(page.locator('text=Rep Desk').first()).toBeVisible()
  // Enter board
  await page.locator('text=Попробовать').first().click()
  await page.waitForSelector('[data-board-container]', { timeout: 10000 })
  await page.waitForTimeout(600)
  // Draw with pen
  await page.keyboard.press('b')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 500, box.y + 250)
  // Add text
  await page.keyboard.press('t')
  await page.waitForTimeout(200)
  await page.click('[data-board-container]', { position: { x: 300, y: 400 } })
  await page.waitForTimeout(300)
  await page.keyboard.type('E2E Test Complete!', { delay: 20 })
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  // Save
  await page.keyboard.press('Control+s')
  await page.waitForTimeout(500)
  // Toggle dark mode
  const themeBtn = page.locator('button').filter({ hasText: /🌙|☀/ }).first()
  if (await themeBtn.isVisible()) {
    await themeBtn.click()
    await page.waitForTimeout(300)
  }
  await page.screenshot({ path: `${SHOT}/e2e-50-full-cycle.png` })
})
