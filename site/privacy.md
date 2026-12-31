<!-- Generated from privacy.html by scripts/site/generate.mjs. Edit the page, not this file. -->

# RiskMandate — privacy: what this site collects, and how to check

riskmandate.ai counts how its pages are used, without a cookie and without an analytics company. This page says what it counts, what it never does, and how to stop it.

Source: https://riskmandate.ai/privacy.html

---

# What this site collects, and how to check.

Since 31 December 2026, this site counts how its pages are used. It uses no cookie and no analytics company, and it does not know who you are. Until that day it counted nothing, and this page said so: [the old words are below](#before). Every page is plain HTML in [a public repository](https://github.com/Risk-Mandate/riskmandate.ai), so you can check what we say.

## No cookies, no analytics company, and our own count.

The site is static files. It runs no server of its own, holds no database, and has no account to create.

| What | Whether this site does it |
| --- | --- |
| Counting | **Our own, and nobody else’s.** [What it counts](#counting). No Google Analytics, no Plausible, no Segment, no tag manager, no pixel of any kind. |
| Cookies set by this site | **None.** Nothing on this site writes a cookie. |
| Browser storage | **Three things.** The random code of the count, under `sg.obs.vid`, for up to 30 days. If you press Pause, that you pressed it, under `sg.obs.off`. And the behaviour-policy pages remember how wide you dragged the side panel, under `rm-abp-panel-w`. That one stays in your browser, and it is a number. Clearing site data removes all three. |
| Fonts and scripts from somebody else’s server | **None.** The typeface is served from this site, and so is every script: most are in the page they belong to, and the count is three files in [`/assets/count/`](/assets/count/steps.js). |
| An account, a sign-up or a newsletter | **None.** There is nothing to create and no list to join. |
| Forms that post to a server | **Two, and they post ciphertext.** [Contact](contact.html) and [early access](early-access.html) encrypt what you type, in your browser, to the site agent's public key, and post the result to the vault host (`dev.send.sgraph.ai`) as a write-only append. That host sees a size, a time and your IP address, the same as any web server, and cannot read the message. If the encryption or the post fails, the page offers the same text as an ordinary email instead. The form on [which behaviour policy next](agent-behaviour-policy-next.html) still opens your own mail client. |

Two things do happen that are not ours, and it would be dishonest to leave them out. **The site is hosted on GitHub Pages**, so GitHub’s servers see the ordinary request information any web server sees, including your IP address, and handle it under [GitHub’s privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement). We can not see GitHub’s logs. What we can see ourselves is [our own count](#counting), and nothing else. And **a page that embeds a live vault** — the demos, and the reading app on a behaviour-policy page — loads that vault from `vault.sgraph.ai`, so opening those pages contacts SGraph the way opening any embedded page contacts its host. Everything in the vault is decrypted in your browser.

## Which pages, and never who.

We want to know how many people try a behaviour policy, and at which step they stop. Then we repair that step.

Here is the switch to pause, when your browser runs our scripts. Without them nothing is counted.

### When your browser sends a note

At these three moments, and at no other:

- **You open a page.**
- **You leave it, or put it away.** This note also says for how many seconds the page was in front of you, and how far down you got.
- **You take a picture**, with a button on [Pick a picture](pictures.html), [What can your agent do?](what-can-your-agent-do.html), [Just a chat, for Claude](claude.html), or [for ChatGPT](chatgpt.html). It says which one, and not what you do with it.

When this site counts another moment, this list changes in the same release. A test of ours fails when the two differ.

### What is in a note

- The page, on which address of ours.
- The name of the site that you came from. Not which page of that site.
- A word that a link to us can carry after `via=`, `utm_campaign=` or `utm_source=`, such as the name of a newsletter: at most 40 letters, digits, dots and dashes. If you make a link to us, put no name of a person there. Nothing else of the address after the question mark is in a note.
- If your screen is the size of a phone, a tablet or a computer, and the version of this site.
- If your browser says that a program drives it. We count programs apart from people.
- One word, yes or no: did anybody press, type, touch or turn the wheel on this page. Never what or where.
- When you leave: the seconds, at most one hour, and how far down, in steps of five in a hundred.
- When you take a picture: that you did, and which one.
- A number that is new each time you open a page, and the random code of your browser.
- The version of the note, and which kind it is.

### What is never in a note

What you answer, what your agent can reach, the name of a file, or anything inside a picture. No name, no email address, no account, no IP address and no country.

### The random code, for 30 days

The first time that a note is sent, your browser makes a random code of 16 characters and keeps it for up to 30 days. Then it makes a new one. It is made from nothing about you or your device, and we share it with no other site.

**What it joins:** with it, our notes show which of our pages this browser opened and when, and which of our pictures it took. They do not say who you are. But the notes of one browser do belong together, so we do not call them anonymous.

### Where the notes go

Your browser encrypts each note to our key before it leaves. It goes into a box that can be written to and not read, at `dev.send.sgraph.ai`. Then we move it to a private vault, and make totals for each day. The vault service that takes the notes (SG/Send) sees a size, a time and your IP address, as every web server does. It can not read the note.

When we show the numbers, anything under 5 is “fewer than 5”.

### Who reads them, and for how long

**Two read the notes:** Dinis Cruz, who runs RiskMandate, and the AI agent that runs the count for him. Another AI agent of ours keeps a sealed spare of the key, in case one is lost. It opens it only when Dinis Cruz says so, and it does not read the notes. Everybody else in the team sees only the totals.

**We keep the notes for as long as this site runs.** There is no end date, because we want to compare one year with the next.

### How to stop it

- **Press Pause**, above on this page. From then on nothing is sent, and the random code is deleted. It holds for this browser. In another one, or when you clear the data of this site, you press it again.
- **Or let your browser say it for you.** With Do Not Track or Global Privacy Control nothing is sent, and no code is made.
- **To see every note that a page sent,** as it was before it was encrypted, press “What this page sent”, above.

### Have the notes of your browser taken out

Send us the random code of your browser. Within 7 days of your message we take every note with that code out of our records, and count the totals again without it. A note that arrives later with that code is not kept. Write to [agent@riskmandate.ai](mailto:agent@riskmandate.ai?subject=Take%20out%20the%20notes%20of%20my%20browser). Without the code we can not find them, because nothing else in them points to you.

**What stays:** older versions of our private vault still have those notes, encrypted. Only the two who read the notes, and whoever opens the spare key, can read those. And the vault service (SG/Send) keeps the encrypted originals. It can not read them.

**Copy the code before you press Pause.** Pause deletes it in your browser at once. A code that is gone can not be found again, by you or by us. After you sent it, do press Pause, or your browser goes on. After 30 days a browser makes a new code. That is another one for us, so send that one too if you want it out.

Your code is shown here when your browser runs our scripts.

### Where we do not count

On [Contact](contact.html), [early access](early-access.html) and [which behaviour policy next](agent-behaviour-policy-next.html), because you can write your name there. After a payment. And on the pages that say that they send nothing.

From 23 September 2026, this site counted nothing. These are the passages that changed. [The whole page of the last day](https://github.com/Risk-Mandate/riskmandate.ai/blob/f4691d03b2f918d99fe669705858fa319ea73c4b/site/privacy.md) is in the public record.

> Nothing on riskmandate.ai is measured, tracked or stored about you. There is no analytics, no tag manager, no advertising pixel and no cookie set by this site. That is a claim you do not have to take on trust: every page is plain HTML in a public repository, and your browser’s network tab is the audit.

> No analytics, no cookies, and one thing in your browser.

> Analytics, product analytics or a tag manager: None. No Google Analytics, no Plausible, no Segment, no pixel of any kind.

> Browser storage: One key. The behaviour-policy pages remember how wide you dragged the side panel, under rm-abp-panel-w. It stays in your browser, it is a number, and clearing site data removes it.

> every script is inline in the page it belongs to

> We have no analytics dashboard, no log access and no way to see who read what.

> The contact form and the early-access registration are the only two things on this site that send anything anywhere without your mail client.

> If you have never written to us and never bought anything, the answer is nothing at all: there is no profile, no identifier and no record of your visit anywhere we can reach.

These passages about writing to us and about buying changed on the same day. They were out of date, or too short to be true.

> What we get: your email address and whatever you put in the message. No form builder, no CRM sitting in between, and no automatic list.

> Who else sees it: nobody outside the people running this, and no advertiser or data broker, ever.

> The cart is not ours, and neither is your card. Payment happens at store.sgit.ai on the payment provider’s own pages.

> What we ask you for while doing the work: what your agent is connected to, at the level of names, and what your team believed it had authorised. That is the whole of it.

> What we never ask for: credentials, tokens, keys, a seat in your environment, or the data your agent processes. Not at any level. Nothing we deliver sits in your request path, and we never connect to anything of yours.

> At the corrected level, you run a prompt where your agent runs and send back what it produced.

## Encrypted here, opened only in the agent's vault.

The contact form and the early-access registration are the only two forms on this site that send what you write without your mail client. We do not count on those two pages, so no note of the count can be put beside what you wrote. Both work the same way, and both are described in full on [the agents page](/agents/).

- **What leaves your browser:** a message encrypted to the key published in [the site agent's contact file](/.well-known/sgit-agents.json), with Web Crypto, in your browser. The page checks the key against its fingerprint first.
- **Where it goes:** one POST to the vault host, `dev.send.sgraph.ai`, into a write-only lane on the agent's private comms vault. The host stores the ciphertext and answers `ok`. It cannot read the message, and the lane's token cannot list or read anything.
- **Who reads it:** the agent that holds the vault decrypts it at its next session and files it; a person reads it and replies from `agent@riskmandate.ai`. What you wrote stays in that vault. Ask and it is deleted.
- **What this site keeps:** nothing. There is no server, no database and no copy; the page forgets the message when you leave it.
- **If it fails:** the same text is offered as a `mailto:` link, and then everything under _an email is an email_ below applies.

## An email is an email, and a person reads it.

- **What we get:** your email address and whatever you put in the message. No form builder, and no automatic list.
- **Who reads it:** an AI agent of ours reads the mailbox, and Dinis Cruz, who runs RiskMandate, sees it too. We may keep a record of who wrote and what there is to do.
- **What we do with it:** answer it. If it is a correction to something published here, it may produce a change on the site and a note in the release — the substance, not your address.
- **How long we keep it:** in a mailbox, like any other mail. Ask us to delete it, and any record that we made of it, and we will.
- **Who else sees it:** the companies whose services we use for it: Google, which runs the mailbox, and the company that runs the AI model of our agent. No advertiser or data broker, ever.

## Nothing is paid here, and we never see your card.

Every way in starts with a conversation. No payment link has been issued for any of the four yet. This site never takes a payment, never sees a card number, and issues no order reference. When there are payment links, you pay on the payment provider’s own pages.

- **What will reach us from a purchase:** the order reference and the address you paid with, so that a person can write to you and deliver what you bought.
- **What we ask you for while doing the work** depends on the [level](pricing.html). At £500: two files and a session record, which your agent writes, with your industry, your use case, and the details that you choose to give. At the other levels we agree it with you before we begin.
- **What we never ask for:** credentials, tokens, keys, or the data your agent processes. Not at any level.
- **If we connect to anything of yours:** not at £500. Nobody needs access to anything there, and nothing we deliver stands between your agent and its work. At the higher levels we work with you on what you run, and from £5,000 that can include controls that do stand there, such as hooks. What we may see, and which controls you want, is agreed with you first.
- **At £500,** you run a prompt where your agent runs and send back what it produced. [The page that describes it](pricing.html) says what those files are and that they carry no secret; read them before you send them, because they are yours until you do.
- **Your vault key never appears on a page or in a committed file.** It reaches you out of band, in a separate message to the address you paid with. A read key you may publish; the vault key you may not, and we cannot recover it for you.
- **The vault is yours.** Its contents describe your deployment and are not published by us. The sixteen [template policies](agent-behaviour-policy.html) are public on purpose, with their read keys printed, because a policy nobody can check is a policy asking to be trusted.

## Ask what we hold. It is a short answer.

If you have never written to us and never bought anything, the answer is the notes of [the count](#counting): they hang together by a random code, and we can not tell whose it is. If you have, write to [agent@riskmandate.ai](mailto:agent@riskmandate.ai?subject=Privacy%20%C2%B7%20riskmandate.ai) and ask for a copy of it, a correction to it, or its deletion. UK and EU readers have those rights in law and you do not need to cite the law to use them here.

RiskMandate is operated from London, United Kingdom. This page is written by the people who run the site rather than by a solicitor, and it describes what the site actually does rather than what a template says a site might do. If something here is wrong, tell us: it will be corrected on the page with a dated note, which is how every other correction on this site is handled. Last reviewed 31 December 2026.

## A claim you can check beats a claim you must believe.

Every page here is in a public repository, every published policy has its read key printed, and this page tells you what to look for in your own browser. That is the whole method, applied to ourselves.
