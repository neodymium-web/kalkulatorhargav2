import { expect, test } from '@playwright/test'

for (const [slug, expected] of Object.entries({
  emas: ['Rp 7.475.000', '3,75 g', '2 g'],
  tiktok: ['Rp 75.000', '4,50%', 'Rp 1.750.000'],
})) {
  test(`quick estimates and reset on ${slug}`, async ({ page }, info) => {
    await page.goto('/kalkulator/' + slug)
    const panel = page.getByRole('region', { name: 'Hitung cepat' })
    for (const [index, value] of expected.entries()) {
      await panel.getByLabel('Apa yang ingin Anda hitung?').selectOption(String(index))
      await panel.getByText('Coba contoh', { exact: true }).click()
      await expect(panel.locator('dl')).toContainText(value)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (index === 0) await page.screenshot({ path: info.outputPath(slug + '.jpg') })
      await panel.getByText('Atur ulang', { exact: true }).click()
      await expect(panel.locator('dl')).toHaveCount(0)
    }
  })
}
