import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
})

const table = (page: Page, name: string) => page.locator('[data-table-id]', { hasText: name })
const tray = (page: Page) => page.getByLabel('Parts tray')
const status = (page: Page) => page.getByRole('complementary', { name: 'Check' }).getByRole('status')

async function openLevel(page: Page, id: number) {
  await page.goto('/#erd')
  await page.locator(`button[title^="${id}. "]`).click()
}

/** Center of a handle on one side of a table. */
async function handle(page: Page, name: string, side: 'top' | 'right' | 'bottom' | 'left') {
  const box = await table(page, name).locator(`.react-flow__handle[data-handlepos="${side}"]`).first().boundingBox()
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }
}

async function center(page: Page, name: string) {
  const box = await table(page, name).boundingBox()
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 }
}

async function drawLine(page: Page, from: string, to: string) {
  await table(page, from).hover()
  const a = await handle(page, from, 'right')
  const b = await center(page, to)
  await page.mouse.move(a.x, a.y)
  await page.mouse.down()
  await page.mouse.move(b.x, b.y, { steps: 12 })
  await page.mouse.up()
}

test('track switch moves between Tailwind and ERD', async ({ page }) => {
  await page.goto('/#levels')
  await page.getByRole('navigation', { name: 'Track' }).getByRole('link', { name: 'ERD' }).click()
  await expect(page).toHaveURL(/#erd$/)
  await expect(page.getByRole('heading', { name: '1. One table' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Track' }).getByRole('link', { name: 'Tailwind' }).click()
  await expect(page).toHaveURL(/#levels$/)
})

test('level 1: drag a name from the tray onto the canvas and check', async ({ page }) => {
  await page.goto('/#erd')
  await tray(page).getByRole('button', { name: 'Cake' }).dragTo(page.getByTestId('erd-canvas'))
  await expect(table(page, 'Cake')).toBeVisible()
  // The chip is used up.
  await expect(tray(page).getByRole('button', { name: 'Cake' })).toBeDisabled()

  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('Cleared!')
  await page.getByRole('button', { name: 'Next level →' }).click()
  await expect(page.getByRole('heading', { name: '2. Two tables' })).toBeVisible()

  // Progress survives a reload.
  await page.reload()
  await expect(page.locator('button[title^="1. "]')).toHaveAttribute('title', /★★★/)
})

test('level 4: draw a line, set an end, and the grade ignores notation', async ({ page }) => {
  await openLevel(page, 4)
  await tray(page).getByRole('button', { name: 'Customer' }).click()
  await tray(page).getByRole('button', { name: 'Order' }).click()
  await drawLine(page, 'Customer', 'Order')

  // A new line is exactly-one on both ends, which is wrong here.
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('check the Order end')

  await page.getByRole('button', { name: /^Second end/ }).click()
  await page.getByRole('menuitemradio', { name: /Zero or many/ }).click()
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('Cleared!')

  // UML shows multiplicities on the line instead of crow's feet.
  await page.getByRole('button', { name: 'UML' }).click()
  await expect(page.getByRole('button', { name: /^First end/ })).toHaveText('1')
  await expect(page.getByRole('button', { name: /^Second end/ })).toHaveText('0..*')
  await expect(status(page)).toContainText('Cleared!')
})

test('level 3: drop a palette symbol onto a line end', async ({ page }) => {
  await openLevel(page, 3)
  await page.locator('[title^="Zero or many — drag"]').dragTo(page.getByRole('button', { name: /^Second end/ }))
  await expect(page.getByRole('button', { name: /^Second end: Zero or many/ })).toBeVisible()
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('Cleared!')
})

test('an extra line is flagged and undo removes it', async ({ page }) => {
  await openLevel(page, 2)
  await tray(page).getByRole('button', { name: 'Baker' }).click()
  await tray(page).getByRole('button', { name: 'Cake' }).click()
  await drawLine(page, 'Baker', 'Cake')
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText("Baker and Cake shouldn't be directly connected.")

  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.getByRole('button', { name: /^First end/ })).toHaveCount(0)
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('Cleared!')
})

test.describe('tablet', () => {
  test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true })

  test('draws a line with touch and checks from the toolbar', async ({ page }) => {
    await openLevel(page, 4)
    await tray(page).getByRole('button', { name: 'Customer' }).tap()
    await tray(page).getByRole('button', { name: 'Order' }).tap()
    const a = await handle(page, 'Customer', 'right')
    const b = await center(page, 'Order')

    const cdp = await page.context().newCDPSession(page)
    const touch = (type: string, p?: { x: number; y: number }) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p.x, y: p.y }] : [] })
    await touch('touchStart', a)
    for (let i = 1; i <= 10; i++) await touch('touchMove', { x: a.x + ((b.x - a.x) * i) / 10, y: a.y + ((b.y - a.y) * i) / 10 })
    await touch('touchEnd')
    await expect(page.getByRole('button', { name: /^Second end/ })).toBeVisible()

    // On slow CI machines the first tap right after a touch-drawn line has been missed once; tap again if needed.
    const zeroOrMany = page.getByRole('menuitemradio', { name: /Zero or many/ })
    await expect(async () => {
      if (!(await zeroOrMany.isVisible())) await page.getByRole('button', { name: /^Second end/ }).tap()
      await expect(zeroOrMany).toBeVisible({ timeout: 1000 })
    }).toPass({ timeout: 10_000 })
    await zeroOrMany.tap()
    // On narrow screens the toolbar has its own Check button.
    await page.getByRole('main').getByRole('button', { name: 'Check', exact: true }).tap()
    await expect(status(page)).toContainText('Cleared!')
    await expect(status(page)).toBeInViewport()
  })
})
