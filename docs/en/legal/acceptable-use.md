---
title: Acceptable Use Policy
description: The rules that calls made through Amux AI must follow, and what happens when they are broken.
updatedAt: '2026-12-11'
group: Legal and policies
order: 94
source:
  locale: zh-Hans
  hash: 'sha256:0dfd78aace819c7c'

---

This policy is issued by Amux AI, forms part of the [Terms of Service](/docs/legal/terms), and applies to all calls made through Amux AI. **Breaching it may result in your service being restricted or terminated.**

## Scope

**Amux AI is a conduit, not a destination.** Your requests are forwarded to upstream model providers, so two sets of obligations apply to you at once:

1. This policy and the [Terms of Service](/docs/legal/terms)
2. **The usage policy of the upstream provider you call**

The second does not lapse because the call went through Amux AI. Policies for the same model can differ between providers, so check before pinning one.

You are responsible for all content sent through your account and keys, including calls made by others using a key you leaked.

> ⚠️ **The service is not offered in mainland China.** For the geographic restriction, what counts as circumvention, and how it is enforced, see [Section 15 of the Terms of Service](/docs/legal/terms).

## Prohibited uses

### Unlawful content

- Content that violates any applicable law or regulation
- Sexualized content involving minors — **zero tolerance; accounts are banned immediately and reported as required by law**
- Non-consensual intimate imagery, or content used to harass or humiliate a specific individual
- Terrorist or extremist propaganda, or content inciting violence or hatred

### Infringing the rights of others

- Content that infringes intellectual property, trade secrets, or privacy rights
- Generating identifiable likenesses of real people without consent, or impersonating individuals, organizations, or government bodies
- Processing others' personal information without a lawful basis

### Deception and manipulation

- Generating fake news, forged records, forged credentials, or fake reviews
- Phishing content, fraud scripts, or content designed to defeat identity verification and risk controls
- Generating and distributing content at scale to manipulate public opinion or search results
- Concealing that content is AI-generated when interacting with real people, where applicable law requires disclosure

### Security and abuse

- Developing or distributing malware, ransomware, or exploit tooling
- Unauthorized intrusion, scanning, crawling, or stress testing
- Bypassing spend limits, forging call origins, or otherwise interfering with the operation of the service
- Circumventing our content safety mechanisms or those of upstream providers
- **Circumventing the geographic restriction**, including by VPN, proxy, false identity, or nominee accounts — the service is not offered in mainland China; see [Section 15 of the Terms of Service](/docs/legal/terms)

### High-risk applications

Without holding the relevant qualifications and accepting the corresponding responsibility, model output must not be used directly for:

- Medical diagnosis, treatment recommendations, or medication guidance
- Legal advice
- Financial investment advice, credit, or insurance decisions
- Automated decisions with a significant effect on individuals, such as employment, education admissions, or housing
- Control of critical infrastructure or safety-related systems
- Weapons development, or any purpose related to weapons of mass destruction

These applications are not categorically prohibited, but **a qualified person must review the output**; model output may not be the final decision.

### Commercial restrictions

- The service may not be resold, or provided to third parties in a manner substantially equivalent to resale, without written consent
- The service may not be used to train competing models

### Personal subscription restrictions

Personal subscription plans (All-in-One Subscription) are **strictly limited to individual personal use by a single natural person**. Each of the following constitutes a severe violation:

- **No sharing or distribution**: sharing a personal subscription account with other individuals or teams, or distributing, lending, renting, or reselling subscription API keys (`amux-sub-`)
- **No reverse proxies or relays**: using personal subscription quota to operate reverse proxies, relays, pooled/rotated accounts, or any repackaged API exposed to third parties
- **No business or production workloads**: integrating personal subscriptions into company/team systems, end-user-facing commercial or production applications, or unattended bulk crawling and automated scraping (use Pay-as-you-go billing for business, team, and production workloads)
- **No circumvention of usage limits**: registering multiple accounts or using technical workarounds to bypass rolling quota windows or fair-use protections

Breaching these restrictions will result in immediate revocation of the subscription and permanent account termination, with **all paid subscription fees and remaining account balances forfeited without refund** (see [Section 4.1 of the Terms of Service](/docs/legal/terms)).

## Generated content

This policy applies to generated content in **every modality** — text, images, video, audio, and anything derived from them. The prohibited uses above apply equally to images and video, and several of them carry heavier consequences in visual form.

### No manual pre-approval, with automated safety detection

**As an API conduit, we do not perform manual pre-approval of requests you send or outputs returned by models.** That means:

- Whether content is lawful rests primarily on your own judgment and the law that applies to you
- Responsibility for violating content rests with the account that made the call
- We investigate on receiving a report, on detecting anomalies, or when required by a competent authority

At the same time, to prevent unlawful content — in particular zero-tolerance abuses such as sexualized content involving minors and non-consensual intimate imagery — and to protect the platform and its infrastructure, **we may apply automated safety classification and detection technologies to certain features (including the console playground and generated image or video artifacts)**, and may blur or block display in the console, flag risk, restrict specific capabilities, or remove offending artifacts as required. Taking such good-faith safety measures does not constitute endorsement of user content, a guarantee of moderation, or any transfer of your compliance responsibilities to us.

Some models and providers operate their own safety mechanisms and may refuse to generate certain content. **Such refusals come from upstream, not from us**; the platform returns the upstream refusal reason as given, with no silent substitution. Policies for the same model can differ between providers.

### Particular care with images and video

Misuse of visual content usually has heavier consequences than text. Take particular care with the following:

| Type | Requirement |
|---|---|
| Identifiable real people | Do not generate a person's likeness without their consent, and in particular do not generate imagery that could be mistaken for something that actually happened |
| Public figures | Do not generate content that could be mistaken for their real words or actions; satirical and commentary work should be clearly labelled |
| Adult content | Upstream policies differ and most prohibit it outright; anything involving minors is **zero tolerance** |
| Protected characters and trademarks | Generating well-known characters or brand marks may infringe third-party rights; obtain a licence before commercial use |
| Documents and credentials | Do not generate identity documents, receipts, seals, or other artifacts usable for deception |

**Where applicable law requires AI-generated content to be labelled, label it.** Some models offer a watermark parameter, but the presence or absence of a watermark does not change your labelling obligation.

### Generated artifacts live in publicly readable storage

The address of an image or video artifact is unguessable, but **anyone who obtains it can access it without signing in**. Once you have generated something that should not be seen by others, a leaked address cannot be recalled.

Do not treat "nobody knows the address" as a protection. Where access control matters, retrieve the artifact and store it yourself. See [data retention and privacy controls](/docs/data-retention).

### Rights in output, and the risks

Model output is produced by a probabilistic model: it may be identical to another user's output, may not be eligible for copyright protection, and may resemble existing works, trademarks, or a person's likeness. Check before using it externally; see [Section 9 of the Terms of Service](/docs/legal/terms).

## Your responsibilities

When using the service, you should:

- **Protect your keys.** A key is the calling identity, and charges arising from a leak are the account holder's responsibility
- **Take responsibility for output.** Models can produce inaccurate, biased, or inappropriate content; review it before putting it in front of others. This applies to images and video as much as to text
- **Take responsibility for where artifacts end up.** Generated artifacts live in publicly readable storage, so do not leave anything there that should not travel
- **Disclose where required.** Where applicable law requires you to say that content is AI-generated, say so
- **End-user compliance in downstream apps.** If you integrate the API into a product or service used by end users, you must implement your own age gating and verification, content moderation, abuse reporting and takedown workflows, and any legally required AI-generation disclosures (see [Section 6.1 of the Terms of Service](/docs/legal/terms))
- **Comply with upstream policies.** See "Scope" above

## Reporting

To report abuse, open a [ticket](/docs/console/support) under the "report abuse" category, or email support@amux.ai. Reports can be raised from any account type.

Please include specifics — the account involved, times, content, or call records — so that we can investigate. Reports involving sexualized content depicting minors, non-consensual intimate imagery, or other severe unlawful abuse are prioritized; once verified, we will promptly remove the relevant artifacts and take action on the responsible account.

## Enforcement

Depending on severity, we may take the following measures:

| Measure | When |
|---|---|
| Notice and request to remediate | Minor or apparently unintentional breaches |
| Restricting specific models or capabilities | Repeated problems of the same kind |
| Suspending the account | Serious breaches, or as an interim measure during investigation |
| Terminating and banning | Severe or repeated breaches, zero-tolerance content, breaching personal subscription anti-distribution/anti-proxy restrictions, or circumventing the geographic restriction |

**Where service is terminated for a breach of this policy, the related fees are not refundable** (see the [Terms of Service](/docs/legal/terms)).

Where required by law or by a competent authority, we will cooperate with investigations and provide the necessary information.

## Appeals

If your account is suspended or banned, you may appeal through a [ticket](/docs/console/support) or by emailing support@amux.ai with an explanation. We will review and respond.

## Changes to this policy

When this policy changes, we update the effective date at the top of this page. Where the change is material, we give notice by email or in the console.

## Related

- [Terms of Service](/docs/legal/terms)
- [Privacy Policy](/docs/legal/privacy)
