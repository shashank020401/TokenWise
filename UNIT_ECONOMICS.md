# Unit economics

## Current status

TokenWise has no verified paid customer, revenue or acquisition-cost data in this repository. Do not interpret calculator savings as TokenWise revenue.

## Cost drivers

- Hosting for the Vercel frontend and Render API.
- Neon PostgreSQL and Upstash Redis usage.
- Gemini intake requests, bounded by the configured daily budget and reservation logic.
- Resend email usage after a sending domain is verified.

## Model to complete with observed data

Monthly gross margin = monthly revenue − hosting − database/cache − AI intake − email costs. CAC = attributable acquisition spend ÷ new paying customers. Payback period = CAC ÷ monthly gross profit per customer. Populate only from account invoices and measured sales.
