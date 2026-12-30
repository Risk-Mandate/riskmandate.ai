# v1.41.25: A page beside the site: one picture that you give to your own agent

30 December 2026.

- **[Do you know what your agent can do?](what-can-your-agent-do.html) is a new page, and a beta.** A person takes one
  picture, puts it in a new chat with the agent that they already use, and writes one sentence. The agent then asks them:
  what it can reach, what could happen, and for each thing yes, ask me first, or never. What they keep is the licence to
  operate of that agent. A short talk on the page shows how it goes, with an agent that is made up.
- **The keys that an agent can have** stand below the four steps, each with what could happen and how to stop it.
- **What the page says comes from the picture.** The file is a picture and a ZIP in one. `build-starter.mjs` reads the
  keys, the questions of the short talk and the SHA-256 out of it, and a test fails when the page and the picture do not
  say the same. The page shows the file itself, so what you see is what you take.
- **No answer leaves the page.** It sends nothing, keeps nothing in the browser and loads only itself and the picture.
  A test holds its script to that.

What was not done. The page is not in the menu, and the home page does not name it: it stands beside the site for now.
The picture stops nothing by itself, and the page says so. We have tried this version
of the picture once with Claude, in a test of our own. We have not tried it in the apps that people use.
Nobody has tried the page on a real phone, in Safari or in Firefox, or with a screen reader. The six behaviour policies
that it points to are from September, and are being checked again. No other page changed in its words, apart from the
number of tests on the pages about the team.
