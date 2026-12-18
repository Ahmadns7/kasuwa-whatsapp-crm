# GitHub Trending Research — 18 Dec 2026

Method: GitHub Trending daily/weekly/monthly (all languages) + TypeScript/JavaScript/Python/Go weekly, crawled 2026-12-18 02:47 UTC, plus tracker snapshots 15–17 Dec 2026. 30+ repos scanned in depth (>150 appearances across boards). Star counts are snapshots and differ slightly by source/date. Stars = attention, not adoption.

Sources: https://github.com/trending?since=daily · ?since=weekly · ?since=monthly · /trending/typescript?since=weekly · /trending/javascript?since=weekly · /trending/python?since=weekly · /trending/go?since=weekly

## What is trending (patterns)
1. **Agent skills / Markdown packs** — mattpocock/skills (~350k), obra/superpowers (~339k), ponytail (~215k): zero install friction.
2. **Chat app = distribution** — openclaw (~396k), hermes-agent (~274k), LangBot (+~5k/week), wacrm: WhatsApp/Telegram is the headline.
3. **Local-first / privacy / no account / zero telemetry** — context-mode, PocketPal AI, Stirling-PDF, Filee.
4. **Cost saving as the product name** — ponytail, context-mode ("99% fewer bytes"), MiniMax Code.
5. **Self-hosted SaaS replacement** — wacrm (WhatsApp CRM), libredesk (support desk, Go single binary), genoffice (AI office).
6. **Almost nothing is Hausa, Nigerian, low-RAM-Android or data-price aware.** That is MercuReal's unfair advantage.

## Top 5 best (scored: momentum, usefulness, differentiation opportunity, buildability by Lee, distribution)

| Rank | Repo | Snapshot | Category | Why it wins | Gap we can attack |
|---|---|---|---|---|---|
| 1 | [stablyai/orca](https://github.com/stablyai/orca) | ~191k, +19k/week | Agent fleet, TS | Run many coding agents on subscriptions you already pay for; desktop+mobile | Paid subs + desktop assumed; no phone-only/low-data mode |
| 2 | [mksglu/context-mode](https://github.com/mksglu/context-mode) | ~42k, +6.5k/week | Local plugin, JS | "99% fewer bytes in context, zero telemetry" — cost+privacy in one line | Desktop-agent only; everyday phone data-saving unclaimed |
| 3 | [ArnasDon/wacrm](https://github.com/ArnasDon/wacrm) | 4,947 stars / 8,069 forks, +906/week — forks > stars = people deploying it | WhatsApp CRM, TS | Self-hostable WhatsApp CRM: shared inbox, pipelines, broadcasts, automations | Assumes a team + server; solo trader needs catalog+orders, Hausa absent |
| 4 | [langbot-app/LangBot](https://github.com/langbot-app/LangBot) | ~25k, +5k/week | Chat bots, Python | AI bots across WhatsApp/Telegram/WeChat/Discord with workflows+plugins | Global/Chinese platforms first; no Hausa shop template, heavy to self-host |
| 5 | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | ~215k, +6.8k/week | Agent skill, JS | Meme-perfect idea: laziest senior dev = token saving | English dev humor; cost saving matters more where data/API is expensive |

Honorable mentions scanned: openclaw, hermes-agent, worldmonitor (~95k), hyperframes (~109k), magnitude, locally-uncensored, genoffice, gitdiagram, libredesk, go-whatsapp-web-multidevice, Stirling-PDF (~98k), Filee (~37k), PocketPal AI, awesome-design-md (~134k), Decepticon/ARTEX (pentest agents), minimind, ladybird.

## Chosen project: Kasuwa 🧺
**Free offline WhatsApp CRM for African small businesses** — rival to wacrm/LangBot in the niche they ignore: the solo trader with one Android phone.

- **Positioning:** "Run your WhatsApp shop like a pro — free, offline, no API fees." Kasuwa = market in Hausa.
- **Users:** Nigerian/African solo traders, Instagram/WhatsApp sellers, small shops.
- **Core loop:** add customer → share catalog → take order → send receipt → follow up → repeat sale.
- **Differentiators:** Hausa+English templates, ₦ pricing, offline PWA (installable, works with no data), data never leaves phone, manual-send broadcast queue (no ban-risk automation, no API bill), agent skill + backup CLI for the dev/agent wave, MIT open source.
- **Why it can rival:** wacrm proves demand (+684/week) but needs hosting/team; Kasuwa is zero-install-friction for the far larger solo-trader market, doubles as MercuReal client proof, and every trader who shares a catalog advertises it.
- **Monetization (later, not in core):** custom setup/branding for shops, MercuReal web/automation leads, optional hosted sync. Core stays free.
- **Risks:** WhatsApp policy (mitigated: manual wa.me send only), localStorage loss (mitigated: backup/restore + CSV), discovery (launch: GitHub topics, Hausa trader communities, KudiCircle/Telegram channel, demo video).
- **Launch/star strategy:** polished README with GIF, topics (whatsapp, crm, hausa, nigeria, pwa, offline-first, small-business), Show HN / Product Hunt, X/Telegram/WhatsApp status demo in Hausa+English, ask first 10 traders for feedback (no fake stars/traction).

## Built (v1.0.0)
Customers+CSV import/export, pipeline, catalog+stock+WhatsApp share, orders+receipts, EN/Hausa templates, broadcast queue, follow-ups, dashboard/insights, backup/restore, PWA offline+install, agent skill, CLI. React 19/TS/Tailwind 4. Tests, lint and build pass.

## Next steps
1. Create GitHub repo `Ahmadns7/kasuwa-whatsapp-crm` (connector create returned 403 — needs browser), push, set topics/description.
2. Deploy dist to a free subdomain (e.g. kasuwa.gt.tc) so Lee/traders tap-test on phone.
3. Record 30s Hausa+English demo, share to KudiCircle Telegram + trader groups.
4. v1.1: QR poster, product photos, multi-item orders, Yoruba/Igbo/Pidgin, Android 5+ APK.
