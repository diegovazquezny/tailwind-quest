import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
})

const table = (page: Page, name: string) => page.locator(`[data-table-name="${name}"]`)
const tray = (page: Page) => page.getByLabel('Parts tray')
const status = (page: Page) => page.getByRole('complementary', { name: 'Check' }).getByRole('status')

async function openLevel(page: Page, id: number) {
  await page.goto('/#erd')
  await page.getByRole('tablist', { name: 'Worlds' }).getByRole('tab', { name: String(Math.ceil(id / 10)), exact: true }).click()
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

test('level 24: add a foreign key column and mark it', async ({ page }) => {
  await openLevel(page, 24)
  await tray(page).getByRole('button', { name: 'customer_id' }).dragTo(table(page, 'Order'))
  const badge = table(page, 'Order').getByRole('button', { name: /^customer_id key/ })
  await expect(badge).toHaveText('key')

  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('Order.customer_id should be a foreign key.')

  await badge.click() // PK
  await badge.click() // FK
  await expect(badge).toHaveText('FK')
  // The new foreign key points at the related table.
  await expect(table(page, 'Order').getByLabel('customer_id references')).toHaveValue(await table(page, 'Customer').getAttribute('data-table-id') as string)
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('Cleared!')
})

test('level 22: tap columns onto the selected table and pick the primary key', async ({ page }) => {
  await openLevel(page, 22)
  await tray(page).getByRole('button', { name: 'Member', exact: true }).click()
  // No table selected yet.
  await tray(page).getByRole('button', { name: 'name', exact: true }).click()
  await expect(page.getByRole('status').filter({ hasText: 'select one table first' })).toBeVisible()

  await table(page, 'Member').click()
  for (const c of ['member_number', 'name', 'email']) await tray(page).getByRole('button', { name: c, exact: true }).click()
  await table(page, 'Member').getByRole('button', { name: /^member_number key/ }).click()
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('Cleared!')
})

test('UML-only levels hide the notation toggle', async ({ page }) => {
  await openLevel(page, 15)
  await expect(page.getByText('UML only in this level')).toBeVisible()
  await expect(page.getByRole('group', { name: 'Notation' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Second end/ })).toHaveText('1')
  await page.getByRole('button', { name: /^Second end/ }).click()
  await page.getByRole('menuitemradio', { name: /Zero or many/ }).click()
  await expect(page.getByRole('button', { name: /^Second end/ })).toHaveText('0..*')
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('Cleared!')

  // The next level lets you switch again.
  await openLevel(page, 17)
  await expect(page.getByRole('group', { name: 'Notation' })).toBeVisible()
})

test('level 36: a line from a table back to itself', async ({ page }) => {
  await openLevel(page, 36)
  const emp = table(page, 'Employee')
  await emp.hover()
  const a = await handle(page, 'Employee', 'right')
  const b = await center(page, 'Employee')
  await page.mouse.move(a.x, a.y)
  await page.mouse.down()
  await page.mouse.move(a.x + 80, a.y - 60, { steps: 6 })
  await page.mouse.move(b.x, b.y, { steps: 6 })
  await page.mouse.up()
  await expect(page.getByRole('button', { name: /^First end/ })).toHaveCount(1)

  await page.getByRole('button', { name: /^First end/ }).click()
  await page.getByRole('menuitemradio', { name: /Zero or one/ }).click()
  await page.getByRole('button', { name: /^Second end/ }).click()
  await page.getByRole('menuitemradio', { name: /Zero or many/ }).click()

  await tray(page).getByRole('button', { name: 'manager_id' }).dragTo(emp)
  const badge = emp.getByRole('button', { name: /^manager_id key/ })
  await badge.click()
  await badge.click()
  // With no other table to guess, the key points back at Employee.
  await expect(emp.getByLabel('manager_id references')).toHaveValue((await emp.getAttribute('data-table-id')) as string)
  await page.getByRole('button', { name: 'Check', exact: true }).click()
  await expect(status(page)).toContainText('Cleared!')
})

test('level 37: two lines between the same tables sit side by side', async ({ page }) => {
  await openLevel(page, 37)
  await drawLine(page, 'User', 'Message')
  await drawLine(page, 'User', 'Message')
  const ends = page.getByRole('button', { name: /^Second end/ })
  await expect(ends).toHaveCount(2)
  const [p, q] = [await ends.nth(0).boundingBox(), await ends.nth(1).boundingBox()]
  expect(Math.hypot(p!.x - q!.x, p!.y - q!.y)).toBeGreaterThan(10)

  await page.getByRole('button', { name: 'Check', exact: true }).click()
  // Both lines count; what's left is the ends and the columns.
  await expect(status(page)).not.toContainText('one relationship too many')
  await expect(status(page)).not.toContainText('should be connected')
  await expect(status(page)).toContainText('check the Message end')
})

test('level 45: delete a table, then undo brings it back', async ({ page }) => {
  await openLevel(page, 45)
  await expect(table(page, 'GradeSheet')).toBeVisible()
  await table(page, 'GradeSheet').hover()
  await page.getByRole('button', { name: 'Delete table GradeSheet' }).click()
  await expect(table(page, 'GradeSheet')).toHaveCount(0)
  await expect(tray(page).getByRole('button', { name: 'GradeSheet' })).toBeEnabled()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(table(page, 'GradeSheet')).toBeVisible()
})
