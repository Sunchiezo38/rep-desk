import { test, expect, type Page } from '@playwright/test'

const SHOT = 'e2e/screenshots'

async function skipOnboarding(page: Page) {
  await page.addInitScript(() => localStorage.setItem('onboarding_complete', 'true'))
}

async function enterBoard(page: Page) {
  await skipOnboarding(page)
  await page.goto('/')
  await page.waitForTimeout(300)
  await page.locator('text=Попробовать').first().click()
  await page.waitForSelector('[data-board-container]', { timeout: 10000 })
  await page.waitForTimeout(600)
}

async function openPaletteAndSearch(page: Page, query: string) {
  await page.keyboard.press('Control+k')
  await page.waitForTimeout(400)
  await page.keyboard.type(query, { delay: 50 })
  await page.waitForTimeout(500)
}

test('ai01 Command palette: equation solver', async ({ page }) => {
  await enterBoard(page)
  await openPaletteAndSearch(page, 'уравнение')
  const results = page.locator('[data-command-item], [role="option"], [class*="command"]').first()
  await expect(results).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai01-palette-equation.png` })
  await page.keyboard.press('Enter')
  await page.waitForTimeout(400)
  // Verify solver modal opened
  const modal = page.locator('text=Решить уравнение').first()
  await expect(modal).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai01-solver-modal.png` })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
})

test('ai02 Command palette: geometry', async ({ page }) => {
  await enterBoard(page)
  await openPaletteAndSearch(page, 'геометрия')
  const results = page.locator('[data-command-item], [role="option"], [class*="command"]').first()
  await expect(results).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai02-palette-geometry.png` })
  await page.keyboard.press('Enter')
  await page.waitForTimeout(400)
  const modal = page.locator('text=Геометрический калькулятор').first()
  await expect(modal).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai02-geometry-modal.png` })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
})

test('ai03 Command palette: converter', async ({ page }) => {
  await enterBoard(page)
  await openPaletteAndSearch(page, 'конвертер')
  const results = page.locator('[data-command-item], [role="option"], [class*="command"]').first()
  await expect(results).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai03-palette-converter.png` })
  await page.keyboard.press('Enter')
  await page.waitForTimeout(400)
  const modal = page.locator('text=Конвертер единиц').first()
  await expect(modal).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai03-converter-modal.png` })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
})

test('ai04 Command palette: reference', async ({ page }) => {
  await enterBoard(page)
  await openPaletteAndSearch(page, 'справочник')
  const results = page.locator('[data-command-item], [role="option"], [class*="command"]').first()
  await expect(results).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai04-palette-reference.png` })
  await page.keyboard.press('Enter')
  await page.waitForTimeout(400)
  const modal = page.locator('text=Справочник формул').first()
  await expect(modal).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai04-reference-modal.png` })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
})

test('ai05 Command palette: problems', async ({ page }) => {
  await enterBoard(page)
  await openPaletteAndSearch(page, 'задачи')
  const results = page.locator('[data-command-item], [role="option"], [class*="command"]').first()
  await expect(results).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai05-palette-problems.png` })
  await page.keyboard.press('Enter')
  await page.waitForTimeout(400)
  const modal = page.locator('text=Генератор задач').first()
  await expect(modal).toBeVisible({ timeout: 3000 })
  await page.screenshot({ path: `${SHOT}/ai05-problems-modal.png` })
  await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
})
