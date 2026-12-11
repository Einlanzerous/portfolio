import type { Post } from '../post-types'
import counters from './media/the-gate/anim-a1-counters.webm'
import countersMp4 from './media/the-gate/anim-a1-counters.mp4'
import subagents from './media/the-gate/anim-a2-subagents-bars.webm'
import subagentsMp4 from './media/the-gate/anim-a2-subagents-bars.mp4'
import modes from './media/the-gate/anim-a3-review-mode-switch.webm'
import modesMp4 from './media/the-gate/anim-a3-review-mode-switch.mp4'
import board from './media/the-gate/board.jpg'
import boardDark from './media/the-gate/board-dark.png'
import modeSwitch from './media/the-gate/switch.svg'
import modeSwitchDark from './media/the-gate/switch-dark.svg'
import planChecks from './media/the-gate/plan-checks.png'
import delivery from './media/the-gate/delivery.jpg'

const post: Post = {
  title: 'The gate is the value, not the automation',
  slug: 'the-gate-is-the-value-not-the-automation',
  date: '2026-12-14',
  meta: '2026 in review · 10 min read',
  status: 'draft',
  parts: [['The gate is the '], ['value', 'red'], [', not the '], ['automation', 'blue'], ['.']],
  dek: 'In 2026 I built Switchyard, a ticket tracker whose main users are AI agents, and ran 27 projects through it. What I expected, what happened, and what I would tell a team starting now.',
  body: [
    { type: 'stats', items: [
      { n: '3,425', l: 'tickets across 27 projects', tone: 'fg' },
      { n: '80%', l: 'of those tickets written by agents', tone: 'blue' },
      { n: '269', l: 'plans reviewed before any code', tone: 'red' },
      { n: '48 : 1', l: 'agent tool calls per typed prompt', tone: 'green' },
    ] },
    { type: 'reel', items: [
      { webm: counters, mp4: countersMp4, label: 'Animation: four counters for the year', caption: 'The year in four numbers.' },
      { webm: modes, mp4: modesMp4, label: 'Animation: tickets routed onto three tracks by review mode', caption: 'Tickets routed by review mode.' },
      { webm: subagents, mp4: subagentsMp4, label: 'Animation: subagent transcripts per month', caption: 'Subagent transcripts, 32 to 895.' },
    ] },

    { type: 'h', kicker: 'One · May', text: 'A tracker for users who aren’t people' },
    { type: 'p', text: 'May 2, 2026, first commit: an API contract, sixteen tables, and every route stubbed to “not implemented”. There was no screen. The first milestone read “a fully functional read/write API agents could call before any UI shipped.” Version 1.0 went out six days later.' },
    { type: 'p', text: 'I was replacing Vikunja, an open source task tracker I’d picked because I didn’t want the complexity or cost of running Jira at home. My problem was that people were not going to be its main users. I was planning to have agents turn voice notes into tickets and tickets into pull requests, and they needed things a human tracker treats as extras:' },
    { type: 'list', items: [
      'Idempotency keys, so a retried request doesn’t file the same ticket twice.',
      'An audit event written in the same transaction as the change it describes.',
      'One token per actor, so the log says which agent did what.',
      'One typed schema that generates the REST API, the web client and the agent tool surface together, so the three can’t drift apart.',
    ] },
    { type: 'p', text: 'Seven months on it is the system of record for 27 projects. Those are mostly active services running on my home server, used by me and my friends and family: a photo library, an ebook reader, a chat service, a credential vault, and Switchyard itself, which is the largest. Some run all day and some are experiments. None is multi-tenant software with customers. Even so they produced 3,425 tickets, 71% of them closed, and 1,778 merged pull requests linked back to the ticket that asked for them. Agent accounts wrote 80% of the tickets and 97% of the 6,357 comments. That count includes sessions I was steering, so “written by agents” is accurate.' },
    { type: 'shot', src: board, srcDark: boardDark, alt: 'The Switchyard board for its own project: backlog, planning, in progress and blocked columns with ticket cards.', caption: '**Switchyard’s own board.** It tracks itself. The small scroll icon on a card means the ticket carries a plan.' },

    { type: 'h', kicker: 'Two · August', text: 'The pipeline I deleted' },
    { type: 'p', text: 'My first design was the one everybody draws on the whiteboard. Label a ticket ready, and a pipeline of local Gemma models and n8n workflows plans it, asks me to approve in a Discord message, writes the code, reviews the diff and opens the pull request.' },
    { type: 'p', text: 'It worked well enough to ship a real service, Centrifuge, through seven releases. It also closed a ticket before it had verified the deploy and lost plan approvals in a Discord channel. And it depended on a Go helper service, Servo-Signal, that listened on every network interface without authentication while holding a GitHub token and the Docker socket. In my defense, it was a home server behind Tailscale, and it was the early vibe-coding days of May.' },
    { type: 'p', text: 'In August I decommissioned it. That project has 36 tickets and 14 of them are marked cancelled, with a note I still like: “nothing here was delivered, and recording it as done would misread the history.” What replaced it was less ambitious and far more useful: ordinary Claude Code sessions, each one fenced by gates the tracker enforces.' },
    { type: 'quote', text: 'The gate is the value, not the automation.', source: 'From the ticket that decided Switchyard would control the work and leave the doing to other tools.' },

    { type: 'h', kicker: 'Three', text: 'Every ticket says what an agent may finish alone' },
    { type: 'p', text: 'The most useful field in the tracker is one I added in late August. Each ticket carries a review mode, and the mode is a statement about autonomy:' },
    { type: 'shot', src: modeSwitch, srcDark: modeSwitchDark, alt: 'A ticket routed onto one of three tracks. Evidence: finish it and open the PR, median 6.9 hours to close. Decision: write the plan, then stop until it is approved, median 75 hours. Full: a person is in the loop for every line, median 19 hours.', caption: 'Median time from created to closed, tickets filed since September 1 (785 evidence, 165 decision, 129 full). The decision figure includes time spent waiting on me.' },
    { type: 'p', text: 'Two rules make it hold:' },
    { type: 'list', ordered: true, items: [
      '**Unset means ask.** A ticket with no mode means the agent asks before it starts, because treating a blank as permission would be a bug. An agent may raise a ticket’s mode but may never lower it, and the server refuses if it tries.',
      '**No plan, no work.** A decision ticket cannot move to In Progress until its plan is approved, and the server enforces that as well.',
    ] },
    { type: 'p', text: 'The field replaced a convention held together by three unrelated notes that no system could read. Once it was data, I could measure it, filter by it, and let an agent pick up only the work it was allowed to finish.' },
    { type: 'callout', title: 'Epics are for people, tickets are for agents', text: [
      'I treat the two differently. A ticket is working space for agents. They can write as much as they need there to understand the job, and I rarely read one end to end. An epic is for people. It should stay clean, curated and current, because it’s where a feature or a goal actually gets steered. At work I hold that line more strictly than I do at home, since communication across teams matters there and is easier to do at the epic level.',
    ] },

    { type: 'h', kicker: 'Four', text: 'The plan as a pull request' },
    { type: 'p', text: 'For a decision ticket, the agent writes a plan before any code, and I review it the way I’d review a pull request. Each revision can be diffed against the last, and my approval applies to the one I read. Any decision that requires a human becomes a ruling: a few named options, the agent’s recommendation, and my pick, saved as data. A plan with an open ruling can’t be approved.' },
    { type: 'callout', title: 'What counts as a decision', text: [
      'More and more, the code itself belongs to the agents. I don’t care how every function is written, any more than most of us care where the runtime puts an object in memory. Garbage collection took that off our plates decades ago. It’s like painting a house: I pick the color, the painters pick the primer.',
      'What I do care about are the trade-offs I’ll live with. One approach makes CI much slower with no gain in test quality. Another is more complex and still slower, but it buys something real. That choice comes to me. Variable names and function shapes stay with the agents. I’m still finding the line between an implementation detail and a choice I’ll actually feel.',
    ] },
    { type: 'p', text: 'In September I audited my own review record and found it nearly empty. Seven verdicts, all approvals, and not a single disagreement written down. Every bit of pushback had happened in chat and left no trace. In pull-request terms I was running a repository with no CI, and I was the linter.' },
    { type: 'p', text: 'So now a fresh-context reviewer reads every plan against the real checkout before I do. It has issued 100 verdicts and 97 of them were “changes requested”. On the plan I audited most closely, which took six revisions in one day, all five of its objections were real defects, and three were things the author could have checked from its own checkout. That produced the next gate: a preflight that runs the same review locally, and a hook that refuses to submit a plan without one.' },
    { type: 'p', text: 'In 14 weeks that came to 269 plans and 639 revisions across 16 projects. I approved every one of the 256 that were approved, since agents can’t approve plans. Of 1,139 rulings that came with a recommendation, I took it 98% of the time, mostly because when I disagree, I say so first, the plan gets revised, and what I wanted becomes the recommendation. Two real plans show what the loop looks like.' },
    { type: 'p', text: '**A ticket where the reviewer was right.** SWY-188 was the promote gate on the delivery page, the control that decides when a service moves to production. It took six revisions on one day, and the machine reviewer sent back the first five. One objection was that the plan’s state machine had a `dispatched` state with no way out, so the second promote request for any service would have been a 409. Another was an acceptance criterion, “an agent token is refused with a 403”, that could never pass, because the admin check the plan relied on is true for every agent. Both were defects in the plan itself, found by reading code the author should also have read.' },
    { type: 'p', text: '**A ruling where I disagreed.** SWY-395 was a bug in which a running MCP server was older than the source it had launched from, and nothing told the agent. The plan asked where the build stamp should go so that an agent sees it without being prompted. The planner recommended appending it to the `list_tickets` tool description. I picked the MCP `initialize` instructions field instead, on the condition that the implementer first prove the client passes that field into the agent’s context, with the tool description as the fallback.' },
    { type: 'shot', src: planChecks, alt: 'Plan checks panel: the plan-review check succeeded, and the human reviewer approved.', caption: '**A decision as data.** The two things an approved plan needs: a green machine check and a person.' },

    { type: 'h', kicker: 'Five', text: 'Make the wrong move impossible, not forbidden' },
    { type: 'p', text: 'Agents follow written rules most of the time, which is an awkward rate: often enough to trust, not often enough to rely on. The rules that held up were the ones where the violation has no way to be phrased.' },
    { type: 'list', items: [
      '**Progress is computed.** Whether a goal is “moving” comes from measurements, and there is no field to submit it. A measurement that can’t read its source stores nothing instead of zero, since a period with no evidence and a period measured at zero are opposite findings.',
      '**A production promote takes a service and a reason.** The version is whatever the earlier environment was observed running. Nobody, person or agent, types one.',
      '**Claimed is not confirmed.** The deployment record keeps what a deploy job says it did apart from what was observed running. A deploy only its own job vouches for shows as claimed.',
      '**A blank setting is unset.** An empty value means “not set”, and a crash loop is how I learned that.',
    ] },
    { type: 'p', text: 'It is the same idea as the review mode, moved to another layer. If an agent can write a number, eventually it will write the flattering one.' },
    { type: 'shot', src: delivery, alt: 'The delivery page: counts of services ready to promote, in flight, needing attention, stale and in sync, with a queue of services below.', caption: '**Delivery.** Which version of each service is where, and what is waiting on a person. Switchyard records the request to promote and a GitHub Actions workflow carries it out.' },

    { type: 'h', kicker: 'Six', text: 'Every rule is a scar' },
    { type: 'p', text: 'The instruction file agents read at the top of each session started as ten lines. It grew to 464 as each incident added a rule, and in November I cut it to 178: the rules stay, the reasons move into documents the rule points at. A few of the incidents behind those rules:' },
    { type: 'log', items: [
      { date: '20 Aug', title: 'The hour it dialed a dead database', text: 'The database container was recreated and its address moved. Switchyard kept dialing the old one for an hour while every other service reconnected in seconds, because its runtime never looked the name up again. The health check hung too, since it waited on the thing that had broken.', rule: 'on sustained failure, exit on purpose and let the supervisor restart you. Every probe gets a deadline.' },
      { date: '20 Aug', title: 'Green tests, wrong database', text: 'A line meant to point tests at the test database ran after the imports it was meant to affect. The suite passed, because its fixtures and its assertions were both on the wrong database.', rule: 'bind the test database before anything loads, and keep one test that would fail if the binding ever breaks.' },
      { date: '11 Aug', title: 'The signature test that tested nothing', text: 'The webhook signing function was being compared to itself. The algorithm could have changed completely and stayed green.', rule: 'anything with a wire format gets a known answer computed outside the codebase.' },
      { date: '12 Sep', title: 'Every signed-in person was an admin', text: 'Web sessions were minted with a hardcoded scope that short-circuited every other check.', rule: 'scopes derive from role in one place, and adding a new scope fails the type check until someone decides who may hold it.' },
      { date: '14 Sep', title: 'The 2,048-character cut', text: 'The agent client quietly cuts tool descriptions off at 2,048 characters. On two tools, the part that fell off was the text explaining that review modes are enforced. The agents never saw it.', rule: 'a test caps every description, and enforcement goes first. The agent’s context window is part of the API.' },
      { date: '21 Sep', title: 'The reviewers could see my tools', text: 'In one day, 262 automated review sessions had each connected to my own personal tool configuration. None wrote anything and 17 read a ticket, but nothing had been stopping them.', rule: 'a reviewer session starts from an empty tool list, and a test on the workflow files keeps it that way.' },
    ] },
    { type: 'p', text: 'The retro process I added in October has one rule of its own, and it’s the one I’d keep if I could keep only one: each mechanical mistake gets a check, and the instruction file doesn’t get another sentence.' },
    { type: 'p', text: 'A sentence in the instruction file asks the agent to remember. A check doesn’t ask. A failing test, a type that won’t compile or a hook that refuses the commit catches the mistake whether or not the agent read that line, and most of the incidents above ended as one of those. Only what can’t be checked earns a line in the file, which keeps the file short enough that an agent reads all of it.' },
    { type: 'bars', title: 'Lines in the agent instruction file', series: ['Switchyard’s CLAUDE.md, by date'], labels: ['10 May', '3 Aug', '20 Aug', 'Late Sep', '2 Nov', '14 Nov'], values: [[10], [103], [169], [400], [464], [178]], caption: 'It grew by incident, then was cut by 60% in one pass.' },

    { type: 'h', kicker: 'Seven', text: 'What my own transcripts say' },
    { type: 'p', text: 'Claude Code deletes its transcripts after 30 days. Those transcripts are the only record of how I delegate work: git shows what shipped, the tracker shows what was planned, and neither shows the conversation. So in July I built [Amber](https://github.com/Einlanzerous/amber), a small service that copies transcripts into an append-only archive with credentials redacted before anything is written. It holds 1.8 million records, and 83% of the sessions in it no longer exist anywhere else.' },
    { type: 'p', text: 'That archive is how I know the following about my own year, from June 22 to December 5 on my home server. Nearly all my coding runs there, since I SSH in from my laptop and desktop:' },
    { type: 'list', items: [
      'I typed 5,817 prompts across 47 repositories, on 164 of 167 days. Their median length was 93 characters.',
      'The agents answered with 235,655 turns and 279,883 tool calls. About 48 tool calls for each prompt.',
      'My prompts did not get longer as the work got bigger. The detail moved into tickets and plans. The word “plan” appears in 121 of my prompts through August and 527 after.',
      'Bare “Approved” and “Merged” replies went from none in June to 39 in November.',
      'I learned to ask for subagents. At first Claude spawned them on its own, 149 times from June to August. When I tried them myself the results were thin (in several cases the main agent had to redo all of a subagent’s work, so they mostly burned tokens). As the models improved I kept retesting them, and from September on I asked for them often. The word “subagent” appears in 0 of my prompts in June and 127 in November. By November, 799 of the 818 spawns happened in a session where I had already asked for one.',
      '72% of all sessions had no person in them: automated pull-request reviews and plan reviews. They were about 11% of the active hours, so that is most of the sessions and a small share of the work. Those reviewers are delegation too, to a fresh context I set up on purpose: 1,857 pull-request reviews and 469 plan-review passes.',
    ] },
    { type: 'bars', title: 'I typed about the same. I started asking for subagents.', series: ['Prompts I typed', 'Subagent transcripts'], labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'], values: [[271, 32], [953, 92], [1472, 223], [1147, 242], [793, 291], [1057, 895]], caption: 'June covers nine days. By November subagents wrote 70% of all assistant messages, and the number of sessions I opened had fallen from 246 in August to 45: fewer, longer sessions that hand work out.' },
    { type: 'callout', title: 'Read your own transcripts', text: [
      'This is the thing I most wish I’d started sooner. Claude Code keeps 30 days of history, and everything older is gone. They’ve taught me more about how I work with agents than almost anything else this year.',
      'You don’t need an archive to start. Ask an agent to look through its own recent history, at home or at work. It has shown me where I could work with agents better, how my sessions compare with other people’s, and where there’s an opportunity to do something better.',
    ] },

    { type: 'h', kicker: 'Eight', text: 'Give agents structure and they do better work' },
    { type: 'p', text: 'Switchyard is one of 29 repositories on one home server. Across them this year: 4,476 commits, 2,113 pull requests merged under my account, 715 tagged releases. Several of the services exist only because working with agents exposed a gap, and two of them matter most to this story.' },
    { type: 'cards', items: [
      { tone: 'red', kind: 'Secrets', name: 'Signet', text: 'A vault where agents use a credential without ever seeing it. Its API never returns plaintext, and every change commits in the same transaction as its audit entry. Built after one shared access token broke things three times.', system: 'Signet' },
      { tone: 'purple', kind: 'Memory', name: 'Amber', text: 'The transcript archive above. Capture only, by charter: it answers what is in the record and leaves the judging to whatever reads it.' },
    ] },
    { type: 'p', text: 'Three smaller ones came from the same pattern. Trestle is a tiny upload service, so an agent’s pull request can carry a screenshot of what it changed. A person can drag an image into a pull request, but GitHub’s API, which is all an agent has, offers no way to upload one. Heitan is a single MCP gateway with a reviewed tool allowlist per service, because agents were being offered far more tools than any task needed. And the systems wiki is generated from the live configuration on every change, since a hand-written one drifts and a drifted wiki is confidently wrong.' },
    { type: 'p', text: 'I also run local models on the same box. A bake-off on eight coding prompts put Gemma 4 31B at about 88% of Claude Opus 4.7’s one-shot quality, with tools switched off for both. The more useful result came three months later, in a second bake-off. The local model, acting as judge, marked 16 results and never went below a B, including on its own work, and running `go build` and `go test` overruled it on the two contested ones. A generator should not judge itself.' },
    { type: 'callout', title: 'The home server', text: [
      'Everything in this post runs on one box: production, the dev tier, the CI runners and the local models.',
      '**CPU** Intel Core i7-10700K',
      '**GPU** AMD Radeon AI PRO R9700, 32 GB',
      '**RAM** 32 GB',
    ] },

    { type: 'h', kicker: 'Nine', text: 'What I got wrong, and what is still open' },
    { type: 'list', items: [
      '**I built an instrument before I had the habit.** Switchyard has a self-assessment feature: findings about how I work, tied to measurements that can prove them wrong. I shipped 27 of its 32 tickets and have not run a single edition. Part of that was design that didn’t line up with how I work, and part was a vacation that pushed it down the list. It’s also a reminder that every system I build asks me to change a habit, and some habits are harder than others. I took to Signet right away. Others took time, and when one is slow to stick, it’s often telling me the system needs a second version, not that I need more discipline.',
      '**41% of tickets have no review mode.** Most predate the field. Agents are told to ask before touching them, which is the safe failure and also a queue of work nobody can pick up. Projects already support a default review mode, so the fix is backlog work: setting those defaults and classifying the rest. That takes enough of my attention that it hasn’t happened yet, and done carelessly it would just turn everything into a decision ticket.',
      '**The code has tests and the agents’ configuration has none.** A change to an instruction file gets a deeper review, but there is no behavioral test that says whether it made agents better or worse. I have design work planned for eval harnesses that measure this. I just haven’t gotten to it yet.',
      '**There is one human.** Every approval and every ruling is mine, and the reviewer and the author are the same model family. Most of the items above come back to this. Switchyard is a side project I build for the love of it, so when work gets busy, or I’m traveling or with family, it waits. Both are single points of failure I haven’t designed around yet.',
    ] },
    { type: 'callout', title: 'Author’s note', text: [
      'While pulling the numbers together for this post, Claude pointed out that 38% of what I typed this year landed between 10 PM and 5 AM, and 41% on weekends. It was worried this could read as dedication or as overwork, depending on the reader.',
      'It’s neither. I have a day job, so nights and weekends are when this happens. I do this shit for the love of the game.',
    ] },

    { type: 'h', kicker: 'Ten', text: 'If I were starting now' },
    { type: 'list', ordered: true, items: [
      '**Build the interface your agents need before the screen you want.** Idempotency, typed schemas and per-actor identity were the first week, and nothing since has made me regret it.',
      '**State autonomy per unit of work, and make the default “ask”.** A blanket policy is either too loose for the risky ticket or too tight for the trivial one.',
      '**Review intent before code, and record the review.** A plan bounce costs minutes. Pushback that lives in chat cannot be measured or learned from.',
      '**Prefer a missing parameter to a written rule.** Ask of each rule whether the system could simply not offer the option.',
      '**Turn each incident into a check.** Keep the instruction file short enough that an agent reads all of it.',
      '**Keep the transcripts, and read them.** They are the only data you have on your own half of the work.',
    ] },

    { type: 'h', kicker: 'Eleven', text: 'Where the year landed' },
    { type: 'p', text: 'I started the year wanting agents that needed me less. I’m ending it with agents that do far more, inside a system that is very clear about where it needs me. Those turned out to be different goals, and the second one is the one that shipped.' },
  ],
}

export default post
