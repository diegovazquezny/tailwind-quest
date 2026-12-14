import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
})

const table = (page: import('@playwright/test').Page, name: string) => page.locator(`[data-table-name="${name}"]`)

test('type a table, mark keys and copy the SQL', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/#erd-sandbox')
  await expect(table(page, 'Customer')).toBeVisible() // the starter diagram

  await page.getByRole('button', { name: '+ Table' }).click()
  const name = page.getByLabel('Table name').and(page.locator(':focus'))
  await expect(name).toBeVisible()
  await page.keyboard.type('Review')
  for (const c of ['id', 'rating', 'customer_id']) {
    await page.keyboard.press('Enter')
    await expect(page.getByLabel('Column name').and(page.locator(':focus'))).toBeVisible()
    await page.keyboard.type(c)
  }
  const review = table(page, 'Review')
  await review.getByRole('button', { name: /^id key/ }).click()
  await review.getByRole('button', { name: /^customer_id key/ }).click()
  await review.getByRole('button', { name: /^customer_id key/ }).click()

  const sql = page.getByTestId('sql')
  await expect(sql).toContainText('CREATE TABLE Review (\n  id INTEGER,\n  rating INTEGER,\n  customer_id INTEGER,')
  await expect(sql).toContainText('FOREIGN KEY (customer_id) REFERENCES Customer (id)')

  await page.getByRole('button', { name: 'Copy SQL' }).click()
  await expect(page.getByRole('button', { name: 'Copied!' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('CREATE TABLE Review')
})

test('diagrams are saved, and new ones start from presets', async ({ page }) => {
  await page.goto('/#erd-sandbox')
  await page.getByLabel('Name', { exact: true }).fill('Shop v1')
  await page.getByRole('button', { name: '+ Org chart' }).click()
  await expect(table(page, 'Employee')).toBeVisible()
  await expect(page.getByTestId('sql')).toContainText('FOREIGN KEY (manager_id) REFERENCES Employee (id)')

  await page.reload()
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Org chart')
  await page.getByRole('button', { name: /^Shop v1/ }).click()
  await expect(table(page, 'Customer')).toBeVisible()

  // Deleting asks once more.
  const del = page.getByRole('button', { name: 'Delete Org chart' })
  await del.click()
  await expect(del).toHaveText('Delete?')
  await del.click()
  await expect(page.getByRole('button', { name: /^Org chart/ })).toHaveCount(0)
})

test('a level opens in the sandbox with its diagram', async ({ page }) => {
  await page.goto('/#erd')
  await page.getByLabel('Parts tray').getByRole('button', { name: 'Cake' }).click()
  await page.getByRole('button', { name: 'Open in sandbox' }).click()
  await expect(page).toHaveURL(/#erd-sandbox$/)
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('1. One table')
  await expect(table(page, 'Cake')).toBeVisible()
  // In the sandbox, names are editable.
  await expect(table(page, 'Cake').getByLabel('Table name')).toHaveValue('Cake')
  await expect(page.getByLabel('SQL notes')).toContainText('Cake has no primary key.')
})
