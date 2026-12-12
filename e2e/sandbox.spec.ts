import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
})

test('sandbox renders the playground and creates snippets from presets', async ({ page }) => {
  await page.goto('/#sandbox')
  await expect(page.getByRole('button', { name: /^Playground/ })).toBeVisible()
  const preview = page.frameLocator('iframe[title="Sandbox preview"]')
  await expect(preview.getByRole('button', { name: 'Save' })).toBeVisible()

  await page.getByRole('button', { name: '+ Counter (state)' }).click()
  await expect(page.getByLabel('Name')).toHaveValue('Counter (state)')
  await preview.getByRole('button', { name: '+' }).click()
  await preview.getByRole('button', { name: '+' }).click()
  await expect(preview.getByText('2', { exact: true })).toBeVisible()

  // Saved across reloads.
  await page.reload()
  await expect(page.getByLabel('Name')).toHaveValue('Counter (state)')
})

test('format shortcut runs Prettier and undo restores the original', async ({ page }) => {
  await page.goto('/#sandbox')
  const editor = page.locator('.cm-content')
  await editor.click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('export default function App(){return <div className="p-4"><b>hi</b></div>;}')
  await expect(page.locator('.cm-line')).toHaveCount(1)

  await page.keyboard.press('ControlOrMeta+s')
  await expect(page.locator('.cm-line')).toHaveCount(8)
  await expect(page.locator('.cm-line').nth(2)).toHaveText('    <div className="p-4">')

  await page.keyboard.press('ControlOrMeta+z')
  await expect(page.locator('.cm-line')).toHaveCount(1)
})

test('auto-format runs when the editor loses focus', async ({ page }) => {
  await page.goto('/#sandbox')
  await page.locator('.cm-content').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText('export default function App(){return <p className="p-4">hi</p>}')
  await page.getByLabel('Name').click()
  await expect(page.locator('.cm-line')).toHaveCount(4)
})

test('a level can be opened in the sandbox', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open in sandbox' }).click()
  await expect(page).toHaveURL(/#sandbox$/)
  await expect(page.getByLabel('Name')).toHaveValue('Level 1: Paint the words')
})
