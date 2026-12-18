# 🧺 Kasuwa — WhatsApp CRM for Small Businesses

**Kasuwa** (Hausa for *market*) is a free, offline-first WhatsApp CRM for solo traders and small businesses in Nigeria and across Africa. No account. No WhatsApp API fees. No server. Your customer data never leaves your phone.

> Built by [MercuReal Tech Solutions](https://mercurealtechsolutions.gt.tc), Kano, Nigeria.

## Why Kasuwa?
Big WhatsApp CRMs assume a team, a server and a monthly bill. Kasuwa assumes one trader, one Android phone, expensive data, and customers who already live on WhatsApp.

- 📴 **Offline PWA** — install it, use it with no data
- 🇳🇬 **Hausa + English** templates (welcome, quote, follow-up, payment, delivery, promo)
- 👥 **Customers** — tags, search, CSV import/export, one-tap WhatsApp
- 📊 **Sales pipeline** — New → Interested → Quoted → Paid → Delivered
- 🛍️ **Catalog** — products, prices in ₦, stock, share whole catalog to WhatsApp
- 🧾 **Orders & receipts** — create orders, track status, send receipt on WhatsApp
- 💬 **Broadcast queue** — message a tag group safely, one tap each (no spam automation, no ban risk)
- ⏰ **Follow-ups** — never forget a customer who said "I'll pay tomorrow"
- 💾 **Backup/restore** JSON, CSV export — your data is yours
- 🤖 **Agent-ready** — includes a `skills/kasuwa-crm/SKILL.md` for coding/chat agents and a CLI to summarize backups

Sending is manual by design: Kasuwa prepares the message, WhatsApp opens, **you press send**. That keeps it free forever and your number safe.

## Quick start
```bash
npm install
npm run dev      # develop
npm run build    # production build in dist/
npm test         # unit tests
```
Deploy `dist/` to any static host (GitHub Pages, Cloudflare Pages, InfinityFree) or open the hosted version and tap **Install**.

## Analyze a backup
```bash
node scripts/kasuwa-cli.mjs kasuwa-backup.json [search]
```

## Architecture
React 19 + TypeScript + Tailwind CSS 4 + Vite. All state in `localStorage`; service worker caches the shell for offline use. No backend, no tracking, no third-party requests in the core app.

## Roadmap
- [ ] QR poster generator for shop counter
- [ ] Product photos (compressed on-device)
- [ ] Multi-item orders & part-payments
- [ ] Yoruba / Igbo / Pidgin templates
- [ ] Android APK (Android 5+)
- [ ] Optional encrypted cloud sync

## Contributing
Issues and PRs welcome — especially Hausa/Yoruba/Igbo/Pidgin template improvements and trader feedback. Please keep the core free, offline and account-free.

## License
MIT © Ahmad Nasir Sadiq, MercuReal Tech Solutions
