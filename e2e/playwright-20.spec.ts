import { test, expect, type Page } from '@playwright/test'

const SHOT = 'e2e/screenshots'

async function skipOnboarding(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('onboarding_complete', 'true')
  })
}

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

// ──────────────── 20 TESTS ────────────────

test('pw-01 Landing page loads', async ({ page }) => {
  await gotoLanding(page)
  await expect(page.locator('text=Rep Desk').first()).toBeVisible()
  await expect(page.locator('text=Попробовать').first()).toBeVisible()
  await page.screenshot({ path: `${SHOT}/pw-01-landing.png` })
})

test('pw-02 Pen drawing', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('b')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 450, box.y + 300)
  await page.screenshot({ path: `${SHOT}/pw-02-pen.png` })
})

test('pw-03 Undo Ctrl+Z', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/pw-03-undo.png` })
})

test('pw-04 Redo Ctrl+Y', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(200)
  await page.keyboard.press('Control+y')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/pw-04-redo.png` })
})

test('pw-05 Select tool', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  await page.keyboard.press('v')
  await page.waitForTimeout(200)
  await page.mouse.move(box.x + 180, box.y + 180)
  await page.mouse.down()
  await page.mouse.move(box.x + 420, box.y + 320, { steps: 5 })
  await page.mouse.up()
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/pw-05-select.png` })
})

test('pw-06 Copy/Paste Ctrl+C/V', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 350, box.y + 350)
  await page.keyboard.press('v')
  await page.waitForTimeout(200)
  await page.mouse.move(box.x + 180, box.y + 180)
  await page.mouse.down()
  await page.mouse.move(box.x + 370, box.y + 370, { steps: 5 })
  await page.mouse.up()
  await page.waitForTimeout(300)
  await page.keyboard.press('Control+c')
  await page.waitForTimeout(200)
  await page.keyboard.press('Control+v')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/pw-06-copy-paste.png` })
})

test('pw-07 Eraser tool', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 400, box.y + 300)
  await page.keyboard.press('e')
  await page.waitForTimeout(200)
  await drawStroke(page, box.x + 250, box.y + 220, box.x + 350, box.y + 280)
  await page.screenshot({ path: `${SHOT}/pw-07-eraser.png` })
})

test('pw-08 Text input', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('t')
  await page.waitForTimeout(200)
  await page.click('[data-board-container]', { position: { x: 300, y: 300 } })
  await page.waitForTimeout(300)
  await page.keyboard.type('Тест 2026!', { delay: 25 })
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/pw-08-text.png` })
})

test('pw-09 LaTeX modal opens', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('f')
  await page.waitForTimeout(200)
  await page.click('[data-board-container]', { position: { x: 350, y: 300 } })
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${SHOT}/pw-09-latex.png` })
})

test('pw-10 Line shape', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('l')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 500, box.y + 400)
  await page.screenshot({ path: `${SHOT}/pw-10-line.png` })
})

test('pw-11 Circle shape', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('c')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 350, box.y + 300, box.x + 450, box.y + 380)
  await page.screenshot({ path: `${SHOT}/pw-11-circle.png` })
})

test('pw-12 Rectangle shape', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('r')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 450, box.y + 350)
  await page.screenshot({ path: `${SHOT}/pw-12-rect.png` })
})

test('pw-13 Hand pan', async ({ page }) => {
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
  await page.screenshot({ path: `${SHOT}/pw-13-hand.png` })
})

test('pw-14 Zoom Ctrl+scroll', async ({ page }) => {
  await enterBoard(page)
  const { box } = await getCanvas(page)
  await page.mouse.move(box.x + 400, box.y + 400)
  await page.mouse.wheel(0, -300)
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOT}/pw-14-zoom.png` })
})

test('pw-15 Dark mode toggle', async ({ page }) => {
  await enterBoard(page)
  const themeBtn = page.locator('button').filter({ hasText: /🌙|☀/ }).first()
  if (await themeBtn.isVisible()) {
    await themeBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/pw-15-dark.png` })
})

test('pw-16 Timer widget', async ({ page }) => {
  await enterBoard(page)
  const timerBtn = page.locator('button[title="Таймер"]')
  if (await timerBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await timerBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/pw-16-timer.png` })
})

test('pw-17 End lesson button', async ({ page }) => {
  await enterBoard(page)
  const endBtn = page.locator('text=Завершить урок').first()
  if (await endBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await endBtn.click()
    await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${SHOT}/pw-17-end-lesson.png` })
})

test('pw-18 Highlighter drawing', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('h')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 250, box.x + 550, box.y + 250, 12)
  await page.screenshot({ path: `${SHOT}/pw-18-highlighter.png` })
})

test('pw-19 Arrow shape', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('a')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 300, box.x + 500, box.y + 200)
  await page.screenshot({ path: `${SHOT}/pw-19-arrow.png` })
})

test('pw-20 Full cycle: landing → draw → text → save', async ({ page }) => {
  await gotoLanding(page)
  await expect(page.locator('text=Rep Desk').first()).toBeVisible()
  await page.locator('text=Попробовать').first().click()
  await page.waitForSelector('[data-board-container]', { timeout: 10000 })
  await page.waitForTimeout(600)
  // Draw
  await page.keyboard.press('b')
  await page.waitForTimeout(200)
  const { box } = await getCanvas(page)
  await drawStroke(page, box.x + 200, box.y + 200, box.x + 500, box.y + 250)
  // Text
  await page.keyboard.press('t')
  await page.waitForTimeout(200)
  await page.click('[data-board-container]', { position: { x: 300, y: 400 } })
  await page.waitForTimeout(300)
  await page.keyboard.type('Playwright OK', { delay: 20 })
  await page.keyboard.press('Enter')
  await page.waitForTimeout(300)
  // Save
  await page.keyboard.press('Control+s')
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${SHOT}/pw-20-full-cycle.png` })
})
