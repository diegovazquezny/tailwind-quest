import { expect, test, type Page } from '@playwright/test'

const box = async (page: Page, label: string) => (await page.getByRole('region', { name: label }).boundingBox())!

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('dragging the dividers resizes the columns and is remembered', async ({ page }) => {
  const editor0 = await box(page, 'Editor')
  const left = page.getByRole('separator', { name: 'Resize left column' })
  const right = page.getByRole('separator', { name: 'Resize right column' })

  const l = (await left.boundingBox())!
  await page.mouse.move(l.x + l.width / 2, 300)
  await page.mouse.down()
  await page.mouse.move(l.x + 100, 300, { steps: 5 })
  await page.mouse.up()

  const r = (await right.boundingBox())!
  await page.mouse.move(r.x + r.width / 2, 300)
  await page.mouse.down()
  await page.mouse.move(r.x - 80, 300, { steps: 5 }) // over the preview iframe
  await page.mouse.up()

  const editor1 = await box(page, 'Editor')
  expect(editor1.x).toBeGreaterThan(editor0.x + 90)
  expect(editor1.width).toBeLessThan(editor0.width - 150)

  await page.reload()
  expect((await box(page, 'Editor')).x).toBeCloseTo(editor1.x, 0)

  // Double-click restores the defaults.
  await page.getByRole('separator', { name: 'Resize left column' }).dblclick()
  expect((await box(page, 'Editor')).x).toBeCloseTo(editor0.x, 0)
})

test('dividers work from the keyboard and keep the editor at least 320px wide', async ({ page }) => {
  const left = page.getByRole('separator', { name: 'Resize left column' })
  await left.focus()
  const before = Number(await left.getAttribute('aria-valuenow'))
  await page.keyboard.press('ArrowRight')
  await expect(left).toHaveAttribute('aria-valuenow', String(before + 16))

  const right = page.getByRole('separator', { name: 'Resize right column' })
  await right.focus()
  await page.keyboard.press('Home') // widen the right column as far as it goes
  expect((await box(page, 'Editor')).width).toBeGreaterThanOrEqual(319)
})
