import type { MetadataRoute } from 'next'
import { SITE_DESCRIPTION } from '@/lib/site'

const icon = { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }

/** The web app manifest. `e2e/pwa.spec.ts` checks every icon, screenshot and shortcut against it. */
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'Tugrul Subekci',
        short_name: 'Tugrul Subekci',
        description: SITE_DESCRIPTION,
        id: '/',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#f7f5f0',
        background_color: '#f7f5f0',
        icons: [
            { ...icon, purpose: 'any' },
            { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
            { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Made by `pnpm pwa-screenshots` (light theme, after `pnpm build`).
        screenshots: [
            { src: '/screenshots/narrow.png', sizes: '1080x1920', type: 'image/png', form_factor: 'narrow', label: 'Home page on a phone' },
            { src: '/screenshots/wide.png', sizes: '1920x1080', type: 'image/png', form_factor: 'wide', label: 'Home page on a desktop' },
        ],
        shortcuts: [
            { name: 'Projects', url: '/#projects', icons: [icon] },
            { name: 'Archive', description: 'Everything I have built, by year', url: '/archive', icons: [icon] },
            { name: 'Tughra maker', description: 'Write a name in Orkhon runes as a tughra', url: '/tughra', icons: [icon] },
        ],
    }
}
