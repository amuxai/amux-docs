---
title: Refunds
description: Which balance is refundable, how the amount is calculated, how to request one, and what changes on the account afterwards.
updatedAt: '2026-12-11'
group: Billing
order: 58
source:
  locale: zh-Hans
  hash: 'sha256:29445baabeb345e2'

---

Amux AI offers two ways to use the platform: Pay-as-you-go (prepaid credit drawn down by actual usage) and Personal Subscriptions. This page explains what is refundable, how refunds are calculated, and how subscription cancellations work.

## What is refundable

| Type | Source | Refundable |
|---|---|---|
| Paid credit (Pay-as-you-go) | Added by you | Yes (unconsumed portion within 24 hours) |
| Promotional credit | Campaigns, offers, referral rewards | No |
| Personal subscription fees | New purchases, renewals, upgrades | **No** |

**Pay-as-you-go charges consume credit in a fixed order: promotional credit → paid credit**, and within a type, lots expiring sooner go first. The system consumes non-refundable credit first so that refundable paid credit is preserved as far as possible. See [balance, credit, and consumption order](/docs/billing/credits).

### Pay-as-you-go conditions

- Only **unconsumed paid credit** is refundable; consumed amounts are not
- Promotional credit is not refundable
- **If service is terminated for a breach of the [terms of service](/docs/legal/terms) — including the acceptable use policy, personal subscription restrictions, and the geographic restriction — all remaining balances and paid fees are forfeited without refund**
- **The refund window is 24 hours from a successful top-up.** Top-ups beyond that window are no longer eligible

## Personal subscription refunds and cancellations

- **Non-refundable.** Except where required by applicable mandatory law, personal subscription fees (including monthly, annual, manual or automatic renewals, and prorated upgrades) take effect immediately upon payment and **are strictly non-refundable regardless of whether any usage has occurred or how much time remains in the cycle, with no partial or prorated refunds**.
- **Cancelling stops future renewals only.** If you have enabled auto-renewal, you may turn it off at any time in one click from the console Subscription page to stop future charges. Turning off auto-renewal does not interrupt your current paid period — **you retain full access through the end of the current cycle**.
- **Termination for violation.** Personal subscriptions are strictly for individual personal use; account or key sharing, distribution, reverse proxying, and company, team, or production workloads are prohibited (use Pay-as-you-go for those workloads). If a subscription or account is terminated for breaching these rules, all paid subscription fees and account balances are forfeited without refund.

## Calculating the amount

The refund is reduced by the **processing fee actually incurred on that top-up**.

At top-up time that fee is borne by the platform, and the credit you received equalled the amount you paid. But the payment provider has already collected it and does not return it on refund, so it is deducted from the refund.

### How the fee is composed

Payment providers usually charge a fee in two parts:

| | Nature | Characteristic |
|---|---|---|
| Percentage part | A percentage of the transaction amount | The larger the amount, the larger the absolute value |
| Fixed part | Charged **per transaction**, regardless of amount | A markedly higher share of small transactions |

Taking the standard card rate of 2.9% + $0.30:

| Top-up | Provider collects | Effective rate |
|---|---|---|
| $10 | $0.59 | **5.9%** |
| $25 | $1.03 | 4.1% |
| $50 | $1.75 | 3.5% |
| $100 | $3.20 | 3.2% |
| $5,000 | $145.30 | 2.9% |

> **The table is for cards only.** Non-card local payment methods are priced differently; international cards and payments requiring currency conversion incur additional fees. The effective rate may be higher than shown.
>
> **We always deduct the fee actually incurred on that top-up**, not an estimated flat percentage. The actual fee for each top-up is visible on the billing page.

### Formula

```
rate for that top-up = fee collected by the provider ÷ amount you paid
refundable base      = max(0, remaining paid credit from that top-up − usage-consumed bonus credit from that top-up)
refund amount        = refundable base × (1 − that rate)
```

The calculation is **proportional to the rate** rather than subtracting a fixed fee. Every part of the credit from one top-up bears the same proportion of that payment's processing cost. If that top-up also granted a **top-up bonus**:

- Any **unconsumed bonus credit** granted alongside that top-up is recovered when the refund is issued (expired bonus credit is not deducted again);
- If any portion of that top-up's bonus credit has already been consumed by usage, that consumed amount is deducted from the refundable base before applying the payment's processing fee rate.

### Worked example

Suppose you added $100 as paid credit, the account also held $20 of separate promotional credit (such as a signup or campaign grant not tied to that top-up), and $30 has since been consumed:

- By the consumption order, the $20 promotional credit goes first, then $10 of paid credit
- $90 of paid credit remains, and that is the base for the refund
- The separate $20 promotional credit is outside the calculation, consumed or not
- The provider collected $3.20 on that top-up, a rate of 3.2%
- The refund is `$90 × (1 − 3.2%) = $87.12`

> **The account balance is reduced by the full $90, and $87.12 is actually returned.** The $2.88 difference is that refund's share of the payment processing fee.

If the $100 top-up also received a 10% top-up bonus ($10 promotional credit), and you consumed $4 in usage before requesting a refund (deducted from the bonus first):

- The remaining $6 of unused top-up bonus is clawed back with the refund
- The refundable base is `$100 − $4 = $96`
- The refund is `$96 × (1 − 3.2%) = $92.92` (returned to the original payment method; the account is debited $100 paid credit and $6 unused bonus)

### Refunds for bank transfers

Top-ups made by bank transfer are refunded the same way. The rate is based on the actual remittance cost, including both a percentage fee and a fixed wire fee. We state the exact amount when accepting the request and initiate the refund once you confirm.

## How to request one

Email **support@amux.ai**, or open a [ticket](/docs/console/support) in the console, providing:

- The account email
- The order number or time of the top-up to be refunded
- The reason (optional)

### Timing

| Stage | Time |
|---|---|
| Our review | Usually within **1 business day** of submission |
| Return to source | **1–7 days** after approval, determined by the payment provider |

Refunds are returned **to the original payment method** and cannot be sent elsewhere. If it has not arrived after 7 days, contact support with the acceptance confirmation email.

> **In rare cases the return to source fails**, for example when the original card has been closed or reported lost, or the issuer rejects it. Once confirmed failed, the credit is returned to the account and support will agree an alternative method with you.

## After a refund

- **The full remaining credit from that top-up is deducted**, not just the amount actually returned (see the worked example above)
- **Top-up bonus credit granted alongside that top-up is recovered with it** (unused bonus is clawed back directly, and usage-consumed bonus is offset against the refundable paid base; if the refund fails at the provider, non-expired bonus is restored along with the paid credit)
- Call records and billing are unaffected — they are append-only and are not rewritten by a refund

## Situations unrelated to refunds

The following are not charged in the first place, so refunds do not apply:

- **Attempts that fail during routing failover are not billed.** If a request switched across three providers before succeeding, you pay only for the successful one
- **Requests that return an upstream error are not billed**
- **Image and video tasks that fail to generate are not billed**

If the client disconnects midway, usage already produced is billed as normal — that content has already been generated upstream. For the full rules, see [billing overview](/docs/billing).

## Related

- [Billing overview](/docs/billing)
- [Balance, credit, and consumption order](/docs/billing/credits)
- [Terms of service](/docs/legal/terms)
