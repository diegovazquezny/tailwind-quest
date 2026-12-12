import { expect, test } from '@playwright/test'

interface Row { id: number; title: string; solution: string; starter: string; ok: boolean }

test('every level: solution passes the grader, starter fails', async ({ page }) => {
  await page.goto('/#selftest')
  await page.waitForFunction(() => !!(window as { __selftest?: unknown }).__selftest, null, {
    timeout: 170_000,
  })
  const rows = await page.evaluate(() => (window as unknown as { __selftest: Row[] }).__selftest)
  const bad = rows.filter((r) => !r.ok).map((r) => `#${r.id} ${r.title}: solution ${r.solution}, starter ${r.starter}`)
  expect(rows).toHaveLength(50)
  expect(bad, bad.join('\n')).toEqual([])
})

test('typing the answer clears level 1', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  const line = page.locator('.cm-line', { hasText: 'Hello, Tailwind!' })
  await line.click()
  await page.keyboard.press('End')
  for (let i = 0; i < '">Hello, Tailwind!</p>'.length; i++) await page.keyboard.press('ArrowLeft')
  await page.keyboard.type('text-sky-600')
  await expect(page.getByText('Level cleared!')).toBeVisible({ timeout: 15_000 })
  await expect(page.getByText('1/50')).toBeVisible()
})
