---
title: 'Adopting an AI policy'
author: ferafiks
popular: false
tags: ['Announcement', 'Contributing']
image: /images/blog/2026-12-21-adopting-an-ai-policy/post-cover.webp
---

With the rise of generative AI, many open source projects had to adapt their policies to combat the suddent influx of contributions. Now the time has come for us to do it.

---

## The problem

On paper, AI seems like a really useful tool. It allows a single person to do weeks of work in a few hours and can help programmers navigate complex systems without having to do months of research. This makes it a lot easier to work on projects such as Stride, especially for people who aren't acquainted with the engine.

However, AI makes it really easy to create low-quality "slop", which risks code degradation. Some people use this technology to outsource their entire coding skills and thinking, creating sub-par contributions that they can't maintain or take accountability for.

## Stride's new policy

After many long discussions with the core maintainers and other contributors, we decided to **allow AI-usage in code writing and maintenance work,** as long as the person using it can **understand its output** and **take full responsibility for it.** AI contributions will be held to the same standards as any other contribution, so low-quality slop will not be merged.

In order not to strain other maintainers and reviewers, we are also introducing **limits to contribution sizes for both AI-assisted and AI-free pull requests.** If you want to introduce large changes to the project, please first discuss them with other maintainers.

**Other areas such as documentation or art do not allow AI usage with exceptions.** We don't want to ban minor AI tools (e.g. AI denoising) and we think AI can be quite helpful when doing research on complex topics.

**Samples and demos also have a no-AI rule,** which includes AI usage in code writing. Samples are meant to teach users how to work with Stride, so we want to see human thought behind every decision made in their code.

The full policy can be found [here](https://doc.stride3d.net/en/contributors/contribution-workflow/ai-policy.html). Now, to answer some questions:

### Why do you allow AI-generated code?

At the end of the day, AI is a tool, just like a hammer. It can be used to destroy things or make them better depending on how it's used.

This tool was one of the reasons behind why version 4.4 came out when it did with the features that it had. AI allowed us to quickly finish chore-tasks that nobody wanted to do and dedicate more time to new features and improvements.

**Does this mean we want to turn the engine into slop? Absolutely not!** Any code created with AI-assistance undergoes the same scrutiny as hand-written scripts. [Programming may be hard](https://arstechnica.com/gaming/2026/10/programming-is-hard-epic-games-leans-on-vibe-coding-for-its-new-launcher-app/), but that doesn't give us an excuse to [ship bad products](https://windowsreport.com/epic-games-new-ai-coded-launcher-is-reportedly-full-of-bugs-issues/). Stride is commonly praised for its well-designed architecture and we want to keep it that way!

However, you might have noticed that **we don't allow AI usage in samples and demos.** The reason for this is to simply **ensure quality** for something, that tends not to be as big of a burden to manage as the rest of the engine. Samples and demos are made to be analysed by other people in order to learn how to use Stride. This is why we want to ensure special care is put into them and that they are written just like they would be by someone who doesn't use AI.

### Why can't I use AI to write documentation?

If you want documentation from an LLM, then just ask it.

Aside from our own opinions on AI writing, at the end of the day, we want to provide high-quality resources for Stride users and the **best way to do that is to do it by-hand.** From our own experience, using AI to write documentation is almost never worth it and can be quite dangerous when trying to ensure quality.

The first draft of the release notes for 4.4 was AI-generated, however after manually correcting it, almost no original sentence was kept. **The AI made it really easy not to notice certain errors or things that sounded correct, but weren't** (e.g. "warm asset compilation"). Cleaning up the output took a lot of time and effort, that probably could've been saved if we just started from scratch.

However, **the real danger lies in those errors that sound correct.** If we want to properly teach users how to use Stride, we cannot allow these things to end-up on the actual pages.

### Why can't I use AI art in my contributions?

As a game engine, Stride requires the use of art assets for things like samples, tests, as well as documentation. **Generative AI is a solution to a problem that doesn't exist here.** If you need a generic asset, you can find one using the free resources available online. If you need something specific, you can easily make a bare-bones version of it using any free application.

{% img-click 'Screenshot from paint.js.org containing a crappy drawing of a stickman giving a large thumbs up.' '/images/blog/2026-12-21-adopting-an-ai-policy/how-to-draw.webp' %}

**Stride is made for game developers and artists.** We want to welcome creative people to make great things with it and AI art inherently works against that.

## What all of this means to you, as a user

Nothing!

**This policy is only for contributors, not for users.** You can use Stride just as you were previously using it and nobody is going to stop you.

We are still committed to providing a high-quality tool with a properly thought-out codebase, so you don't need to worry about Stride becoming worse with time.

## What all of this means to you, as a contributor

If you are using AI for your work, you will now have to be wary of how its utilized in your contributions. We recommend reading the [full policy](https://doc.stride3d.net/en/contributors/contribution-workflow/ai-policy.html) to better understand what you can or can't do.

## Where AI is used in Stride as of today

{% include _alert.html type:'info' title:'Note that things listed here may change over time.' %}

As stated before, we allow AI-assistance in code-contributions with a few exceptions. We also utilize the technology to do maintenance on repositories related to Stride (e.g. fixing a bug in the build script of the documentation).

AI is often used for doing research on complex topics for the manual (e.g. how something works in SDSL) and for the internal architecture documentation, because nobody would keep it up-to-date without AI (as time has shown). We also may use AI to create placeholder documentation, if non-AI docs aren't ready before a release.

You can also see AI being used in our tooling (e.g. PR review bot or certain non-deterministic tests) and changelogs on GitHub. **All user-facing instances of AI content are disclosed, to ensure transparency.**

## Not everything is set in stone

At the end of the day, Stride is a community-driven project, meaning that if the community really doesn't want something to happen, it won't happen. If you think some of these rules aren't direct-enough or should be loosened/tightened, then let us know!
