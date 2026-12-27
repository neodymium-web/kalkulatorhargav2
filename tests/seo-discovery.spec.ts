import { expect, test } from '@playwright/test'
import { listPublished } from '../lib/registry'

test('all calculators receive a related link in server HTML and expose their visible breadcrumb', async ({ page, request }) => {
  const tools = listPublished()
  const linked = new Set<string>()
  for (const tool of tools) {
    const response = await request.get(tool.path)
    expect(response.status(), tool.path).toBe(200)
    const result = await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const nav = doc.querySelector('nav[aria-label="Jejak navigasi"]')!
      const schema = JSON.parse(nav.querySelector('script[type="application/ld+json"]')!.textContent!)
      const heading = [...doc.querySelectorAll('h2')].find(el => el.textContent === 'Kalkulator terkait')
      return {
        schema,
        names: [...nav.querySelectorAll('li a, [aria-current="page"]')].map(el => el.textContent),
        links: [...heading!.closest('section')!.querySelectorAll('a[href]')].map(el => el.getAttribute('href')!),
      }
    }, await response.text())
    expect(result.schema['@type']).toBe('BreadcrumbList')
    expect(result.schema.itemListElement.map((item: { name: string }) => item.name)).toEqual(result.names)
    expect(result.links).not.toContain(tool.path)
    for (const path of result.links) linked.add(path)
  }
  expect([...linked].sort()).toEqual(tools.map(tool => tool.path).sort())
})
