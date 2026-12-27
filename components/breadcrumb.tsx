import { canonicalOrigin } from '../lib/seo'
import Link from 'next/link'
import styles from './breadcrumb.module.css'

export function Breadcrumb({ category, current }: {
  category?: { name: string; path: string }
  current: string
}) {
  const trail = [{ name: 'Beranda', path: '/' }, ...(category ? [category] : [])]
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      ...trail.map(({ name, path }, index) => ({
        '@type': 'ListItem', position: index + 1, name, item: new URL(path, canonicalOrigin).href,
      })),
      { '@type': 'ListItem', position: trail.length + 1, name: current },
    ],
  }
  const divider = <span aria-hidden="true" className={styles.divider}>/</span>
  return <nav aria-label="Jejak navigasi">
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
    }} />
    <ol className={styles.items}>
      {trail.map(({ name, path }, index) => (
        <li key={path}>{index > 0 && divider}<Link href={path}>{name}</Link></li>
      ))}
      <li>{divider}<span aria-current="page">{current}</span></li>
    </ol>
  </nav>
}
