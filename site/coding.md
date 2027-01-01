<!-- Generated from coding.html by scripts/site/generate.mjs. Edit the page, not this file. -->

# Just talking with a coding agent? RiskMandate

The one line to type in Claude Code or Codex when you only want to talk, with the words of the makers, and what stays open.

Source: https://riskmandate.ai/coding.html

---

Claude Code and Codex. A beta

# Just talking with a coding agent? Type one line first.

A coding agent may change files and run programs on your computer. For a talk, it needs none of that. Here you do not need our picture: these tools have real switches, and the program holds them, not the model.

## Claude Code, in a terminal

### Before you start: no tools

```
claude --tools "" --disallowedTools "mcp__*"
```

The first part takes away the tools that are built in. The second takes away the tools that you connected. Then it cannot read your files either: paste what you want to talk about. The maker says: “Restrict which built-in tools Claude can use.” and “The flag doesn’t affect MCP tools” [Anthropic’s page](https://code.claude.com/docs/en/cli-reference), read on 31 December 2026.

### It is open already: Manual

Press Shift and Tab until the line at the bottom says **manual mode on**. Then it asks you before most things that change something. It still reads files in your folder without a question. The maker says: it “stops and asks you before most actions that edit files, run shell commands, or reach the network” [Anthropic’s page](https://code.claude.com/docs/en/permission-modes), read on 31 December 2026.

## Codex, in a terminal

### Read Only

```
/permissions
```

Type it in Codex, and choose **Read Only**. The maker says: “If you want to chat or plan without making changes, switch to read-only mode with the /permissions command.” [OpenAI’s page](https://learn.chatgpt.com/docs/agent-approvals-security), read on 31 December 2026.

**What stays:** Codex can still read your files, and run commands that change nothing. It can also search the web, from an index that OpenAI keeps. The maker says: “Codex can read files and run commands within the read-only sandbox.” and “Codex defaults to using a web search cache to access results.” [OpenAI’s page](https://learn.chatgpt.com/docs/agent-approvals-security), read on 31 December 2026.

## On the web, both of them

We found no switch there for only talking. If you only want to talk, use the normal chat: [Just a chat, for Claude](claude.html), or [Just a chat, for ChatGPT](chatgpt.html).

## What we do not know

- We read this on the pages of the makers. We have not tried it.
- These tools change often. Yours may have another name for a switch.
- A file with rules, such as CLAUDE.md or AGENTS.md, is words. It is not one of these switches.

## Did it work? Tell us

**Everybody can read that page.** So leave out names, mail addresses, and what is in your files.

[Tell us on GitHub](https://github.com/SovereignWebsite/Issues__RiskMandate/issues/136)

Free to use and to change: CC BY 4.0. Not made by, and not checked by, Anthropic or OpenAI. The names of products belong to their owners.
