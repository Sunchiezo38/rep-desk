import { test, expect, type Page } from '@playwright/test'

const S = 'e2e/screenshots'
async function skip(p: Page) { await p.addInitScript(() => localStorage.setItem('onboarding_complete', 'true')) }
async function landing(p: Page) { await skip(p); await p.goto('/'); await p.waitForTimeout(300) }
async function board(p: Page) {
  await landing(p)
  await p.locator('text=Попробовать').first().click()
  await p.waitForSelector('[data-board-container]', { timeout: 10000 })
  await p.waitForTimeout(600)
}
async function box(p: Page) {
  const c = p.locator('[data-board-container] canvas').first()
  const b = await c.boundingBox()
  if (!b) throw new Error('no canvas')
  return b
}
async function draw(p: Page, x1: number, y1: number, x2: number, y2: number) {
  await p.mouse.move(x1, y1); await p.mouse.down()
  await p.mouse.move(x2, y2, { steps: 6 }); await p.mouse.up()
  await p.waitForTimeout(200)
}

test('f01 Landing', async ({ page }) => {
  await landing(page)
  await expect(page.locator('text=Rep Desk').first()).toBeVisible()
  await page.screenshot({ path: `${S}/f01.png` })
})

test('f02 Dashboard enter', async ({ page }) => {
  await board(page)
  await expect(page.locator('[data-board-container]')).toBeVisible()
  await page.screenshot({ path: `${S}/f02.png` })
})

test('f03 Board create', async ({ page }) => {
  await board(page)
  const b = await box(page)
  expect(b.width).toBeGreaterThan(100)
  await page.screenshot({ path: `${S}/f03.png` })
})

test('f04 Pen stroke', async ({ page }) => {
  await board(page); await page.keyboard.press('b'); await page.waitForTimeout(150)
  const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+450, b.y+300)
  await page.screenshot({ path: `${S}/f04.png` })
})

test('f05 Undo', async ({ page }) => {
  await board(page); const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+400, b.y+300)
  await page.keyboard.press('Control+z'); await page.waitForTimeout(300)
  await page.screenshot({ path: `${S}/f05.png` })
})

test('f06 Redo', async ({ page }) => {
  await board(page); const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+400, b.y+300)
  await page.keyboard.press('Control+z'); await page.waitForTimeout(200)
  await page.keyboard.press('Control+y'); await page.waitForTimeout(300)
  await page.screenshot({ path: `${S}/f06.png` })
})

test('f07 Select', async ({ page }) => {
  await board(page); const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+400, b.y+300)
  await page.keyboard.press('v'); await page.waitForTimeout(150)
  await page.mouse.move(b.x+180, b.y+180); await page.mouse.down()
  await page.mouse.move(b.x+420, b.y+320, { steps: 4 }); await page.mouse.up()
  await page.waitForTimeout(200)
  await page.screenshot({ path: `${S}/f07.png` })
})

test('f08 Drag object', async ({ page }) => {
  await board(page); const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+300, b.y+250)
  await page.keyboard.press('v'); await page.waitForTimeout(150)
  await page.mouse.click(b.x+250, b.y+225)
  await page.waitForTimeout(200)
  await page.screenshot({ path: `${S}/f08.png` })
})

test('f09 Copy paste', async ({ page }) => {
  await board(page); const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+350, b.y+350)
  await page.keyboard.press('v'); await page.waitForTimeout(150)
  await page.mouse.move(b.x+180, b.y+180); await page.mouse.down()
  await page.mouse.move(b.x+370, b.y+370, { steps: 4 }); await page.mouse.up()
  await page.waitForTimeout(200)
  await page.keyboard.press('Control+c'); await page.waitForTimeout(150)
  await page.keyboard.press('Control+v'); await page.waitForTimeout(300)
  await page.screenshot({ path: `${S}/f09.png` })
})

test('f10 Paste text', async ({ page }) => {
  await board(page)
  await page.keyboard.press('t'); await page.waitForTimeout(150)
  await page.click('[data-board-container]', { position: { x: 300, y: 300 } })
  await page.waitForTimeout(300)
  await page.keyboard.type('Test!', { delay: 20 })
  await page.keyboard.press('Enter'); await page.waitForTimeout(300)
  await page.screenshot({ path: `${S}/f10.png` })
})

test('f11 Highlighter', async ({ page }) => {
  await board(page); await page.keyboard.press('h'); await page.waitForTimeout(150)
  const b = await box(page)
  await draw(page, b.x+200, b.y+250, b.x+500, b.y+250)
  await page.screenshot({ path: `${S}/f11.png` })
})

test('f12 Eraser', async ({ page }) => {
  await board(page); const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+400, b.y+300)
  await page.keyboard.press('e'); await page.waitForTimeout(150)
  await draw(page, b.x+250, b.y+220, b.x+350, b.y+280)
  await page.screenshot({ path: `${S}/f12.png` })
})

test('f13 Text input', async ({ page }) => {
  await board(page)
  await page.keyboard.press('t'); await page.waitForTimeout(150)
  await page.click('[data-board-container]', { position: { x: 400, y: 400 } })
  await page.waitForTimeout(300)
  await page.keyboard.type('Текст', { delay: 20 })
  await page.keyboard.press('Enter'); await page.waitForTimeout(300)
  await page.screenshot({ path: `${S}/f13.png` })
})

test('f14 LaTeX insert', async ({ page }) => {
  await board(page)
  await page.keyboard.press('f'); await page.waitForTimeout(150)
  await page.click('[data-board-container]', { position: { x: 350, y: 300 } })
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${S}/f14.png` })
})

test('f15 Line', async ({ page }) => {
  await board(page); await page.keyboard.press('l'); await page.waitForTimeout(150)
  const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+500, b.y+400)
  await page.screenshot({ path: `${S}/f15.png` })
})

test('f16 Arrow', async ({ page }) => {
  await board(page); await page.keyboard.press('a'); await page.waitForTimeout(150)
  const b = await box(page)
  await draw(page, b.x+200, b.y+300, b.x+500, b.y+200)
  await page.screenshot({ path: `${S}/f16.png` })
})

test('f17 Circle', async ({ page }) => {
  await board(page); await page.keyboard.press('c'); await page.waitForTimeout(150)
  const b = await box(page)
  await draw(page, b.x+300, b.y+300, b.x+400, b.y+380)
  await page.screenshot({ path: `${S}/f17.png` })
})

test('f18 Rect', async ({ page }) => {
  await board(page); await page.keyboard.press('r'); await page.waitForTimeout(150)
  const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+450, b.y+350)
  await page.screenshot({ path: `${S}/f18.png` })
})

test('f19 Hand pan', async ({ page }) => {
  await board(page); const b = await box(page)
  await page.keyboard.down('Space'); await page.waitForTimeout(100)
  await page.mouse.move(b.x+400, b.y+400); await page.mouse.down()
  await page.mouse.move(b.x+250, b.y+250, { steps: 5 }); await page.mouse.up()
  await page.keyboard.up('Space'); await page.waitForTimeout(200)
  await page.screenshot({ path: `${S}/f19.png` })
})

test('f20 Zoom', async ({ page }) => {
  await board(page); const b = await box(page)
  await page.mouse.move(b.x+400, b.y+400)
  await page.mouse.wheel(0, -300); await page.waitForTimeout(400)
  await page.screenshot({ path: `${S}/f20.png` })
})

test('f21 Dark mode', async ({ page }) => {
  await board(page)
  const btn = page.locator('button').filter({ hasText: /🌙|☀|🌓/ }).first()
  if (await btn.isVisible()) { await btn.click(); await page.waitForTimeout(400) }
  await page.screenshot({ path: `${S}/f21.png` })
})

test('f22 Hybrid theme', async ({ page }) => {
  await board(page)
  const btn = page.locator('button').filter({ hasText: /🌙|☀|🌓/ }).first()
  if (await btn.isVisible()) {
    await btn.click(); await page.waitForTimeout(200)
    await btn.click(); await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `${S}/f22.png` })
})

test('f23 Search Ctrl+F', async ({ page }) => {
  await board(page)
  await page.keyboard.press('Control+f'); await page.waitForTimeout(400)
  const input = page.locator('input[placeholder*="Поиск"]')
  if (await input.isVisible({ timeout: 2000 }).catch(() => false)) {
    await input.fill('тест'); await page.waitForTimeout(200)
  }
  await page.screenshot({ path: `${S}/f23.png` })
})

test('f24 Timer', async ({ page }) => {
  await board(page)
  const btn = page.locator('button[title="Таймер"]')
  if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await btn.click(); await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `${S}/f24.png` })
})

test('f25 Notebook btn', async ({ page }) => {
  await board(page)
  const btn = page.locator('button[title="Тетрадка"]')
  if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await btn.click(); await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `${S}/f25.png` })
})

test('f26 Ruler btn', async ({ page }) => {
  await board(page)
  const btn = page.locator('button[title="Линейка"]')
  if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await btn.click(); await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `${S}/f26.png` })
})

test('f27 Sticker btn', async ({ page }) => {
  await board(page)
  const btn = page.locator('button[title="Стикер-заметка"]')
  if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await btn.click(); await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `${S}/f27.png` })
})

test('f28 Export menu', async ({ page }) => {
  await board(page)
  const btn = page.locator('button[title="Экспорт"]')
  if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await btn.click(); await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `${S}/f28.png` })
})

test('f29 End lesson', async ({ page }) => {
  await board(page)
  const btn = page.locator('text=Завершить урок').first()
  if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await btn.click(); await page.waitForTimeout(500)
  }
  await page.screenshot({ path: `${S}/f29.png` })
})

test('f30 Full cycle', async ({ page }) => {
  await landing(page)
  await page.locator('text=Попробовать').first().click()
  await page.waitForSelector('[data-board-container]', { timeout: 10000 })
  await page.waitForTimeout(600)
  await page.keyboard.press('b'); await page.waitForTimeout(150)
  const b = await box(page)
  await draw(page, b.x+200, b.y+200, b.x+500, b.y+250)
  await page.keyboard.press('t'); await page.waitForTimeout(150)
  await page.click('[data-board-container]', { position: { x: 300, y: 400 } })
  await page.waitForTimeout(300)
  await page.keyboard.type('Final!', { delay: 20 })
  await page.keyboard.press('Enter'); await page.waitForTimeout(200)
  await page.keyboard.press('Control+s'); await page.waitForTimeout(500)
  await page.screenshot({ path: `${S}/f30.png` })
})
