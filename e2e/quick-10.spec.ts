import { test, expect, type Page } from '@playwright/test'

const SHOT = 'e2e/screenshots'

async function skipOnboarding(page: Page) {
  await page.addInitScript(() => localStorage.setItem('onboarding_complete', 'true'))
}

async function gotoLanding(page: Page) {
  await skipOnboarding(page)
  await page.goto('/')
  await page.waitForTimeout(300)
}

async function enterBoard(page: Page) {
  await gotoLanding(page)
  await page.locator('text=Попробовать').first().click()
  await page.waitForSelector('[data-board-container]', { timeout: 10000 })
  await page.waitForTimeout(600)
}

async function getBox(page: Page) {
  const c = page.locator('[data-board-container] canvas').first()
  const b = await c.boundingBox()
  if (!b) throw new Error('no canvas')
  return b
}

async function draw(page: Page, x1: number, y1: number, x2: number, y2: number) {
  await page.mouse.move(x1, y1)
  await page.mouse.down()
  await page.mouse.move(x2, y2, { steps: 6 })
  await page.mouse.up()
  await page.waitForTimeout(200)
}

test('q01 Landing', async ({ page }) => {
  await gotoLanding(page)
  await expect(page.locator('text=Rep Desk').first()).toBeVisible()
  await expect(page.locator('text=Попробовать').first()).toBeVisible()
  await page.screenshot({ path: `${SHOT}/q01-landing.png` })
})

test('q02 Board loads', async ({ page }) => {
  await enterBoard(page)
  await expect(page.locator('[data-board-container]')).toBeVisible()
  await page.screenshot({ path: `${SHOT}/q02-board.png` })
})

test('q03 Pen draw', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('b')
  await page.waitForTimeout(150)
  const b = await getBox(page)
  await draw(page, b.x + 200, b.y + 200, b.x + 450, b.y + 300)
  await page.screenshot({ path: `${SHOT}/q03-pen.png` })
})

test('q04 Undo', async ({ page }) => {
  await enterBoard(page)
  const b = await getBox(page)
  await draw(page, b.x + 200, b.y + 200, b.x + 400, b.y + 300)
  await page.keyboard.press('Control+z')
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${SHOT}/q04-undo.png` })
})

test('q05 Select', async ({ page }) => {
  await enterBoard(page)
  const b = await getBox(page)
  await draw(page, b.x + 200, b.y + 200, b.x + 400, b.y + 300)
  await page.keyboard.press('v')
  await page.waitForTimeout(150)
  await page.mouse.move(b.x + 180, b.y + 180)
  await page.mouse.down()
  await page.mouse.move(b.x + 420, b.y + 320, { steps: 4 })
  await page.mouse.up()
  await page.waitForTimeout(200)
  await page.screenshot({ path: `${SHOT}/q05-select.png` })
})

test('q06 Dark mode', async ({ page }) => {
  await enterBoard(page)
  const btn = page.locator('button').filter({ hasText: /🌙|☀|🌓/ }).first()
  if (await btn.isVisible()) await btn.click()
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${SHOT}/q06-dark.png` })
})

test('q07 Timer', async ({ page }) => {
  await enterBoard(page)
  const btn = page.locator('button[title="Таймер"]')
  if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await btn.click()
    await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `${SHOT}/q07-timer.png` })
})

test('q08 Export menu', async ({ page }) => {
  await enterBoard(page)
  const btn = page.locator('button[title="Экспорт"]')
  if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await btn.click()
    await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `${SHOT}/q08-export.png` })
})

test('q09 Search Ctrl+F', async ({ page }) => {
  await enterBoard(page)
  await page.keyboard.press('Control+f')
  await page.waitForTimeout(400)
  const input = page.locator('input[placeholder*="Поиск"]')
  const visible = await input.isVisible({ timeout: 2000 }).catch(() => false)
  if (visible) {
    await input.fill('тест')
    await page.waitForTimeout(300)
  }
  await page.screenshot({ path: `${SHOT}/q09-search.png` })
})

test('q10 Hybrid theme', async ({ page }) => {
  await enterBoard(page)
  const btn = page.locator('button').filter({ hasText: /🌙|☀|🌓/ }).first()
  if (await btn.isVisible()) {
    await btn.click()
    await page.waitForTimeout(300)
    await btn.click()
    await page.waitForTimeout(400)
  }
  await page.screenshot({ path: `${SHOT}/q10-hybrid.png` })
})
