# Mental Load Mandala

An app concept that makes the invisible work in a household visible, and turns
"who does more?" from an argument into a picture.

**Live demo:** https://ishaa4.github.io/Mental-load-app/
## The problem

In most shared homes, the work that causes the most friction is the work nobody sees. Chores like dishes and laundry are visible: you can watch someone do them. The mental load isn't: noticing the detergent is running low, remembering the dentist appointment, tracking school deadlines, planning a family member's birthday. This planning and remembering often falls mostly on one person, and because it's invisible, their partner or roommates honestly don't realize how much it adds up to.

That creates a frustrating loop. The person carrying the load feels unseen and resentful. The other person feels unfairly accused, because from where they stand, they are helping. Conversations about it turn into arguments over memory and perception ("I do plenty!") with nothing objective to point to.

Existing tools don't solve this:

Chore apps track tasks done, not the thinking behind them
Expense apps like Splitwise balance money, not effort
Shared calendars hold the plans, but not who did the planning

And none of them show balance in a way that's quick to understand and doesn't feel like keeping score.

The opportunity: give households a shared, blame-free picture of how all the work, visible and invisible, is split, measured against what they agreed is fair, so they can rebalance it before resentment builds.
## The idea

Each person is one half of a mandala. Rings from the centre out are daily tasks,
weekly tasks and money, and mental load. When the work is shared the way a couple
agreed, the mandala is symmetric. When one person carries more, it visibly bulges.

## What you can try in the demo

- **Week:** the weekly mandala, the split for each ring, and what's causing an imbalance
- **Log:** claim unowned tasks, confirm your partner's tasks, log a new one
- **Rebalance:** suggested swaps, with a before and after preview
- **Timeline:** how the shape changed over time, plus the agreed split (fair isn't always 50/50)

Uses sample data and saves changes in your browser only. "Reset demo data" on the
Timeline screen starts over.

## Key product decisions
A mandala instead of a chart. People spot broken symmetry instantly, without reading numbers. A lopsided shape feels like "let's look at this" rather than "you did 26%," so it starts a conversation instead of blaming. Exact percentages sit underneath for anyone who wants them.

Mental load gets its own ring. The outer ring is only for planning, noticing and remembering. Separating it is the core insight: most imbalance hides there, not in visible chores.

Effort, not task count. Planning a birthday counts for more than taking out the trash, so petals are sized by effort.

Fair isn't always 50/50. Couples set their own agreed split, for example 55/45 when one partner works longer hours. The mandala is symmetric when reality matches their agreement, not an arbitrary equal split.

Logging can't be a chore. Tasks import from tools people already use (calendar, Splitwise, email), and the rest take one tap. Partners confirm each other's tasks so nobody games the numbers.

Suggest swaps, don't just report. The Rebalance screen recommends specific handoffs that move the split closer to the agreed target, previews the result, and changes nothing until both people agree.

## How it was built

I started from a personal angle: I draw and teach mandalas, and wanted to see whether their symmetry could make data easier to feel, not just read. I explored several concepts (health recovery, meeting dynamics, medication tracking) before choosing household mental load. It had the clearest user pain, and "fairness" maps naturally onto "symmetry."

I worked with AI tools as a design and coding partner throughout: brainstorming concepts, stress-testing decisions, and generating the prototype code. My role was the product work: choosing the problem, defining the model (three rings, effort weighting, agreed split), deciding the tradeoffs, and iterating on what felt right.

The process went from concept, to a static four-screen mockup to check the flow, to an interactive demo with working logic. Built with plain HTML, CSS and JavaScript (no frameworks), using sample data stored in the browser, and hosted on GitHub Pages.

## What I'd test next
Would couples actually use it weekly? Run a 2-week diary study with 5–8 couples using the clickable demo and a paper log, and see whether the "Sunday reveal" becomes a habit.

Does the mandala calm conversations or start fights? Watch couples look at their lopsided mandala together. Does it feel blame-free, or like evidence?

Who downloads it, and who resists? Often the partner carrying the load wants it more. How do you get the other person to join?

Is effort scoring fair? Test whether people agree on effort weights, or whether that becomes its own argument.

Roommates vs couples. Are needs different enough to need separate versions?
