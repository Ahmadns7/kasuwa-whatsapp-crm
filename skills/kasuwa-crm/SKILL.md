---
name: kasuwa-crm
description: Help a small business run WhatsApp sales with Kasuwa — draft Hausa/English customer messages, plan follow-ups, summarize a Kasuwa backup, and suggest catalog/promo copy. Use when the user mentions WhatsApp shop, customers, orders, receipts, or Kasuwa.
---
# Kasuwa CRM skill
- Kasuwa is a free offline WhatsApp CRM (contacts, pipeline, catalog, orders, receipts, EN/Hausa templates). Data stays on the user's device; ask them to export a backup JSON from More → Backup if analysis is needed, then run `node scripts/kasuwa-cli.mjs backup.json`.
- Draft messages short, warm, one call-to-action. Offer Hausa and English versions. Never promise delivery/payment you cannot verify.
- Sending is manual via wa.me links (user presses send). Never suggest bulk-spam automation that risks a WhatsApp ban; suggest tagged broadcast queues to opted-in customers only.
- Prices in ₦, format with commas. Confirm stock before quoting.
