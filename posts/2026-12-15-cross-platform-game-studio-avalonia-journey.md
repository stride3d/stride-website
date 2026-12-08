---
title: 'Game Studio Goes Cross-Platform: The Avalonia Journey'
author: kryptos-fr
popular: true
tags: ['Avalonia', 'Game Studio', 'Linux']
image: /images/blog/2026-12-avalonia-game-studio/post-cover.webp
---

Game Studio, Stride's editor, has only ever run on Windows. Three years after the first experiment, a new Game Studio built on Avalonia ships with Stride 4.5 as an experimental editor, and it runs on Windows, Linux and macOS. This is the story of how it got there: a branch of its own, a launcher that went first, and a final stretch done with the help of AI agents.

---

Table of Contents:

[[TOC]]

## The short version

If you only have a minute:

- **There is a new Game Studio.** It is built on [Avalonia](https://avaloniaui.net/), a cross-platform UI framework for .NET, and it runs on Windows, Linux and macOS.
- **It is experimental.** It comes with Stride 4.5, next to the current editor. That one, built on WPF, stays the default on Windows and keeps working.
- **It took three years.** The first commit dates from October 2023. For most of that time the work lived in a dedicated branch, `xplat-editor`, and moved at the pace of my evenings and weekends.
- **The launcher went first.** The Avalonia launcher shipped to every Stride user in October 2026, and since December it also installs on Linux and macOS.
- **AI agents made the last part possible.** The biggest piece, porting the editor itself onto today's Stride, was done in one month with AI agents working under my direction: 117 pull requests, all reviewed and merged in November 2026. On my own it would have taken many more months.

The rest of this post tells the story in order. The sections marked **Technical corner** go deeper for those who enjoy that; you can skip them without losing the thread.

Here is the new Game Studio on Linux, with four views of the same scene:

{% img-click 'The Avalonia Game Studio on Linux, with four views of the same scene.' '/images/blog/2026-12-avalonia-game-studio/scene-editor-quad-view.webp#gh-light-mode-only' %}{% img-click 'The Avalonia Game Studio on Linux, with four views of the same scene.' '/images/blog/2026-12-avalonia-game-studio/scene-editor-quad-view-dark.webp#gh-dark-mode-only' %}

## Why rewrite the editor at all?

Game Studio is where you assemble a Stride game: scenes, assets, materials, UI pages, sprites, build and run. It is a big application (about 1,400 C# files for the editor and its libraries before this port started), and it was written with WPF, Microsoft's Windows-only UI framework.

That choice made sense when Stride (then Xenko) was a Windows-first engine. It makes less sense today:

- Stride games run on Linux, macOS, Android and iOS, but the editor that makes them didn't.
- WPF still works, but it is in maintenance mode. It will not gain a Linux or macOS version.
- Linux users have been asking for a native editor for years. Since Stride 4.4, Game Studio can run through Proton, which helps, but it is a workaround.

The community discussed the options for a long time (Avalonia, MAUI, Uno and others), with prototypes on the side. At the [community meeting of October 2023](/blog/community-meeting-october-2023/), the decision was made: the editor would be rewritten with Avalonia, and I took the lead on it.

## 2023 to 2025: a branch of its own

I started the day after that meeting. The plan was simple to say: create new projects next to the existing editor, move over what could be shared, rewrite the views with Avalonia, and compare the two editors until nothing was missing.

To avoid disturbing the editor everybody was using, the work went into a dedicated branch, `xplat-editor`, in the Stride repository ([#2034](https://github.com/stride3d/stride/pull/2034)). Over the following two years that branch got:

- a first Avalonia Game Studio that could open a project, show the solution explorer, list the assets and display their properties;
- the first Avalonia version of the launcher (January 2024);
- its first builds and test runs on Linux (early 2025).

This is what that prototype looked like. A project opens, but the scene view is a placeholder and nothing can be saved:

{% img-click 'The prototype on the xplat-editor branch: a project opens, but the scene view is a placeholder and nothing can be saved.' '/images/blog/2026-12-avalonia-game-studio/xplat-editor-prototype.webp' %}

Some of the groundwork didn't wait in the branch. It went straight to `master`, where it was useful to everyone:

- [#2082](https://github.com/stride3d/stride/pull/2082) (January 2024) split the presentation library in two, one half that knows nothing about any UI framework and one half for WPF. 521 files changed.
- [#2639](https://github.com/stride3d/stride/pull/2639), [#2643](https://github.com/stride3d/stride/pull/2643), [#2654](https://github.com/stride3d/stride/pull/2654) and [#2658](https://github.com/stride3d/stride/pull/2658) (early 2025) modernized the core, presentation and asset libraries.

I have to be honest about this period: progress was slow and uneven. This is volunteer work. Some months I worked on it every evening, other months not at all. And a dedicated branch has a cost that grows with time. While `xplat-editor` moved slowly, `master` moved fast, and each merge between the two became harder than the one before.

## 2026: the launcher goes first

By early 2026 the editor port was stalling. A rewrite that never ships helps nobody, so I narrowed the scope to something that could reach users: the launcher, the small application that installs Stride versions and opens your projects.

In April 2026 I took the Avalonia launcher out of the `xplat-editor` branch and brought it to `master`, upgraded to Avalonia 12 ([#3276](https://github.com/stride3d/stride/pull/3276), merged in August). Its release notes panel needed a Markdown renderer that didn't exist for Avalonia 12, so I wrote one: [MarkView.Avalonia](https://github.com/Kryptos-FR/MarkView.Avalonia), now a library of its own on NuGet.

Launcher 6.0.1 shipped on 4 October 2026, a few days before [Stride 4.4](/blog/announcing-stride-4-4/). It was the first piece of the rewrite in the hands of every Stride user, and it was a team effort: **xen2** built the settings ([#3500](https://github.com/stride3d/stride/pull/3500)), the version list ([#3506](https://github.com/stride3d/stride/pull/3506)), the install progress ([#3507](https://github.com/stride3d/stride/pull/3507)), the recent projects ([#3509](https://github.com/stride3d/stride/pull/3509)), the nightly builds and the release pipeline around it, **Jklawreszuk** gave it its new look ([#3383](https://github.com/stride3d/stride/pull/3383)), and **ferafiks** polished the light theme ([#3502](https://github.com/stride3d/stride/pull/3502)).

It didn't stop there. In December 2026, **xen2** turned the launcher into a .NET tool (launcher 7.0, [#4194](https://github.com/stride3d/stride/pull/4194)), which installs the same way on every system:

```bash
dotnet tool install -g Stride.Launcher
stride-launcher
```

The Avalonia launcher on Windows:

{% img-click 'The Avalonia launcher on Windows.' '/images/blog/2026-12-avalonia-game-studio/launcher-6.0.1-avalonia.webp#gh-light-mode-only' %}{% img-click 'The Avalonia launcher on Windows.' '/images/blog/2026-12-avalonia-game-studio/launcher-6.0.1-avalonia-dark.webp#gh-dark-mode-only' %}

I told the launcher story in detail, including what translated easily from WPF and what didn't, in my entry for the Avalonia Port Challenge: [The Door, Rebuilt](https://github.com/Kryptos-FR/stride/tree/avalonia-challenge-2026).

## October 2026: the branch hits a wall

Then `master` changed in a way no merge could follow.

In October 2026, a large series of changes by **xen2** ([#3535](https://github.com/stride3d/stride/pull/3535) to [#3547](https://github.com/stride3d/stride/pull/3547)) turned engine features (audio, physics, UI, video, particles and more) into plugins, each with its own editor package. It is a great change for Stride, and it is exactly the kind of foundation a new editor wants. But it moved or rewrote most of the files that `xplat-editor` had also moved or rewritten. Between the two branches, about 1,400 files existed on one side only and 1,450 on the other.

Merging was no longer realistic. I wrote down a new plan instead:

1. **Port again, onto `master`.** Take what the branch had proven and rebuild it on top of the plugin-aware code, in the open, in small steps that can each be reviewed and merged.
2. **Complete it.** List everything the WPF editor does that the Avalonia one doesn't, and close the gaps.
3. **Share the logic.** End up with one copy of the editor's logic used by both editors, so that a fix or a feature lands in both.

And one rule above all: **the WPF Game Studio must keep building and working after every single step.** People make games with it today.

It was the right plan. It was also, realistically, more than a year of evenings.

## The final stretch, with AI agents

I had already changed the way I worked earlier in the year, on MarkView: I wrote the specifications and set the direction, an AI agent wrote the code, and I reviewed and challenged the result until it was right. On 23 October 2026 I started the editor port the same way, with [Claude](https://claude.com/) agents, at a much larger scale.

### How it worked

Think of it as leading a small team that never sleeps, and that needs clear instructions.

- **One conversation held the roadmap.** It kept the plan, the inventory of what was ported and what was missing, and the list of questions waiting for me.
- **Each job had its own agent**, with a written brief: what to build, on which branch, and what must not break. A job ended with a report: what was done, what was found on the way, and a list of decisions for me, each with its options, their costs and a recommendation.
- **Every job proved its work.** The agents worked in Linux containers in the cloud. They built both editors, ran the tests, started the Avalonia Game Studio on a virtual display and took screenshots of each feature. To check that nothing broke on the other side, they also ran the WPF Game Studio under Wine.
- **Everything arrived as stacked pull requests.** Each pull request builds on the one before and holds one step, so a reviewer reads a few commits at a time.

My part was everything that needs a person who knows the editor: deciding, reviewing, and testing on real hardware. **xen2** reviewed every stack on the Stride side, and his findings were fixed before or right after each merge.

A night shows the rhythm well. On 24 October I asked for the next four steps of the port to be chained without me. The rule: when a question comes up, take the most conservative option, write it down, and go on. The next morning, the Avalonia Game Studio opened a project for the first time on today's `master`, and 79 decisions were waiting for my review.

### One month

| Date | Milestone |
|---|---|
| 23 October | The port restarts on `master`, with agents |
| 25 October | The new Game Studio opens its first project, on Linux |
| 28 October | First stack of 23 pull requests opened ([#3707](https://github.com/stride3d/stride/pull/3707) to [#3730](https://github.com/stride3d/stride/pull/3730)) |
| 6 November | First stack merged: an editor that opens and saves a project, edits assets and shows a scene |
| 7 to 8 November | Build and run, scene editing with gizmos, sprite editor ([#3737](https://github.com/stride3d/stride/pull/3737) to [#3764](https://github.com/stride3d/stride/pull/3764)); then one copy of the logic for both editors ([#3828](https://github.com/stride3d/stride/pull/3828) to [#3861](https://github.com/stride3d/stride/pull/3861)) |
| 9 to 14 November | UI editor and docking ([#3862](https://github.com/stride3d/stride/pull/3862)), plugin model ([#3878](https://github.com/stride3d/stride/pull/3878)), curve editor ([#3889](https://github.com/stride3d/stride/pull/3889)), graphics compositor editor ([#3926](https://github.com/stride3d/stride/pull/3926)), several views of a scene ([#3930](https://github.com/stride3d/stride/pull/3930)), command palette ([#3953](https://github.com/stride3d/stride/pull/3953)) |
| 19 to 22 November | Fixes found by building real plugins ([#4047](https://github.com/stride3d/stride/pull/4047)), then the "editor basics" ([#4068](https://github.com/stride3d/stride/pull/4068)): color picker, drag in number fields, recovery after a crash |

In numbers: **117 pull requests in 11 stacks** and more than 600 commits, all merged between 6 and 22 November. The cross-platform editor now has about 1,900 automated tests.

For comparison, in almost three years the `xplat-editor` branch had reached an editor that could open a project and show it, but not edit a scene or save. I can't know exactly how long this last part would have taken me alone. My honest estimate is many more months of evenings, and probably more than a year.

### What the agents did not do

I'd rather be plain about this, because "AI wrote it" can mean many things.

- **They did not decide.** Every choice that shapes the editor came to me as a question: where a type lives, what a feature does when the WPF behavior is questionable, what is in scope. There were hundreds of them, and answering them well was the real bottleneck.
- **They did not test on real hardware.** A cloud container has no real GPU and no Windows. I ran each milestone on my own machines, and that is where the most interesting bugs appeared (see the viewport story below).
- **They made mistakes.** A property editor that looped forever when a model was selected, tests that failed once in a while, a preview drawn upside down. Reviews, tests and CI caught them, as they catch mine.
- **They did not review themselves.** Each stack was read by **xen2** and by me before it merged. 117 pull requests in three weeks is a lot to review, and I am grateful for his patience.

What the agents changed is the cost of the mechanical part: reading thousands of files, moving a type and every use of it, writing the Avalonia twin of a WPF view, writing the tests. That used to be the part that never ended. Design and review are still the work of people.

## What changed, layer by layer

The new editor is not a separate program glued next to the old one. Most of the work went into the layers under it, and the WPF editor now runs on those same layers.

### Presentation and core libraries

Every Stride tool sits on a presentation library: base classes for view models, commands, undo and redo, dialogs, and the system that turns any asset into rows of a property grid. This layer used to be tied to WPF. It is now split in three:

- `Stride.Core.Presentation` knows nothing about any UI framework;
- `Stride.Core.Presentation.Wpf` holds the WPF controls and services;
- `Stride.Core.Presentation.Avalonia` is its Avalonia twin, with its own controls: number and vector boxes, a color picker, a node graph, a code editor.

The core libraries got their share: nullable annotations and modern C# across the core, asset and Quantum libraries, a translation extractor that runs on every system, and services with a lifetime (the editor, a project, an editor tab) instead of one global bag.

### The launcher

Covered above: Avalonia 12, a new Markdown viewer, and since launcher 7.0 one .NET tool for Windows, Linux and macOS.

### The editor

The editor follows the same three-way split, at every level:

| | Shared, no UI framework | WPF | Avalonia |
|---|---|---|---|
| Base | `Stride.Core.Presentation` | `.Wpf` | `.Avalonia` |
| Projects and assets | `Stride.Core.Assets.Presentation`, `Stride.Assets.Presentation` | | |
| Editors and services | `Stride.Core.Assets.Editor`, `Stride.Editor`, `Stride.Assets.Editor` | `.Wpf` | `.Avalonia` |
| Application | | `Stride.GameStudio` | `Stride.GameStudio.Avalonia` |
| Engine plugins | `Stride.UI.Editor`, `Stride.Audio.Editor`, ... | `.Wpf` | `.Avalonia` |

The middle column is the important one. The session, the assets, the property grid logic, the scene and prefab editors, the sprite editor, the UI editor, the graphics compositor editor, the curve editor, build and run: all of it exists once, and both editors use it. Each editor only adds its views.

On top of that, the Avalonia Game Studio has docking panels and editor tabs, a script editor, and a few things the WPF editor never had: several views of one scene, a command palette (Ctrl+Shift+P), a page to change keyboard shortcuts, recovery of unsaved changes after a crash, and a Plugins panel with a safe mode for when a plugin misbehaves.

The graphics compositor editor, on a node graph control written for Avalonia:

{% img-click 'The graphics compositor editor, on a node graph control written for Avalonia.' '/images/blog/2026-12-avalonia-game-studio/graphics-compositor-editor.webp#gh-light-mode-only' %}{% img-click 'The graphics compositor editor, on a node graph control written for Avalonia.' '/images/blog/2026-12-avalonia-game-studio/graphics-compositor-editor-dark.webp#gh-dark-mode-only' %}

The command palette:

{% img-click 'The command palette.' '/images/blog/2026-12-avalonia-game-studio/command-palette.webp#gh-light-mode-only' %}{% img-click 'The command palette.' '/images/blog/2026-12-avalonia-game-studio/command-palette-dark.webp#gh-dark-mode-only' %}

## Technical corner: showing a 3D scene inside the UI

The WPF editor embeds the game's own window inside the editor window. This is a Windows trick, and it doesn't travel: it fights with docking, with keyboard focus, and with macOS.

The Avalonia editor does it differently ([#3729](https://github.com/stride3d/stride/pull/3729)). The editor's game renders **offscreen**, into a texture, and Avalonia draws that texture as a normal control:

- **GPU sharing when possible.** On Windows, Stride renders into a Direct3D 11 shared texture that Avalonia's compositor opens directly. On Linux, it exports Vulkan memory and Avalonia imports it. The frame never leaves the graphics card.
- **A CPU fallback otherwise.** If the compositor can't share, the frames are read back and copied. It is slower but always works.
- **Input goes the other way.** Mouse and keyboard events on the control are replayed into the game's input system.

Because the viewport is now an ordinary control, panels can float over it, it docks like any other panel, and showing four views of the same scene is "four controls" rather than "four native windows".

This is also the part that needed real hardware. On my Windows machine the first GPU version showed 47 frames out of 60. Sharing two textures instead of one, so that the game never waits for the UI, brought it to 60 out of 60. Another surprise: the whole editor was rendering in software on my machine, because my development folder is case-sensitive and a graphics library was loaded under a name with the wrong case. No container in the cloud would have found that one.

## Technical corner: one logic, two editors

When the port restarted, the fastest way forward was to let the Avalonia editor have its own copy of anything that was tangled with WPF. One week in, 259 types existed twice.

Removing the duplicates without breaking the WPF editor took a fixed routine, repeated for every group of types:

1. Port into the shared copy whatever only the WPF copy did, with tests.
2. Move the shared copy to a project that both editors reference.
3. Delete the WPF copy and switch the WPF editor to the shared one, in the same commit.
4. Build both editors, run the tests, and open the WPF editor to check.

22 pull requests later ([#3828](https://github.com/stride3d/stride/pull/3828) to [#3848](https://github.com/stride3d/stride/pull/3848), then [#3861](https://github.com/stride3d/stride/pull/3861)), the duplicates were gone and the projects had their final layout. From that point, features like the curve editor ([#3889](https://github.com/stride3d/stride/pull/3889)) were written once: the logic in shared code, then a view for Avalonia, and the WPF view switched to the same logic.

## Technical corner: speaking XAML with an accent

WPF and Avalonia both describe their views in XAML, and most of it translates mechanically. The real work was Stride's own vocabulary. Our views lean heavily on small inline helpers, and each had to exist on the Avalonia side too. A button that shows only when two conditions hold looks like this in the WPF launcher:

```xml
<Button Visibility="{sskk:MultiBinding {Binding CanBeDownloaded}, {Binding CanDelete},
                     Converter={sskk:MultiChained {sskk:AndMultiConverter}, {sskk:VisibleOrCollapsed}}}" />
```

And like this in the Avalonia one:

```xml
<Button IsVisible="{sd:MultiBinding {Binding CanBeDownloaded}, {Binding CanDelete}, Converter={sd:AndMulti}}" />
```

Avalonia checks bindings when it compiles the views, which catches at build time a whole family of mistakes that WPF only reports at run time, quietly, in a log.

## What works today, and what doesn't yet

The new Game Studio is part of Stride 4.5, so trying it takes nothing special:

- **With the launcher:** install Stride 4.5. On Windows, where 4.5 has both editors, the launcher lets you pick which one it starts. On Linux and macOS, it starts the new one.
- **From the command line:** the [Stride CLI](https://doc.stride3d.net/latest/en/manual/get-started/stride-cli.html) gives the same choice. `stride studio --editor avalonia` opens the new editor, `stride studio --editor wpf` the classic one. Without the option, you get the classic editor on Windows and the new one everywhere else.
- **From source:** build the `Stride.GameStudio.Avalonia.Desktop` project of `Stride.slnx`.

What you can expect to work: creating and opening projects, the asset view with import and thumbnails, the property grid, the scene and prefab editors with their gizmos, the sprite, UI, graphics compositor, curve and script editors, undo and redo, saving, build and run, and reloading your game code after a change ([#4084](https://github.com/stride3d/stride/pull/4084)).

What to keep in mind:

- **It is experimental.** Expect bugs and rough edges, and keep your project under source control.
- **Windows and Linux are the tested platforms.** macOS support is the newest and has seen the least use.
- **The script editor is basic.** It highlights code but has no completion yet.
- **The WPF Game Studio is still the default on Windows.** It will only be retired after the two editors have been compared side by side, and not before the new one has earned it.

Panels can be moved, grouped, floated and pinned:

{% img-click 'Panels can be moved, grouped, floated and pinned.' '/images/blog/2026-12-avalonia-game-studio/docking-floating-panel.webp#gh-light-mode-only' %}{% img-click 'Panels can be moved, grouped, floated and pinned.' '/images/blog/2026-12-avalonia-game-studio/docking-floating-panel-dark.webp#gh-dark-mode-only' %}

## What's next

The new editor needs users more than anything else. Every project opened in it, on every system, tells us something. If you try it, please report what you find on [GitHub](https://github.com/stride3d/stride/issues).

On the roadmap: closing the remaining gaps with the WPF editor, a richer script editor, themes, and a plugin model that lets you extend the editor with your own panels, commands and asset editors. The contracts for plugins are in place and marked experimental while they are tried on real extensions.

## Thanks

This was never a solo project, whatever the commit counts say.

- **xen2** (**Virgile Bello**) for the plugin architecture that the new editor stands on, for the launcher's second life and the macOS work, and for reviewing 117 pull requests in three weeks.
- **Jklawreszuk**, **ferafiks** and **minktusk** for their work on the launcher and its look.
- **Aggror** and everyone who took part in the editor discussions over the years, and the contributors who tried the `xplat-editor` branch when there was not much to see.
- The **Avalonia** team and community for the framework, and for answering issues.
- Everyone who supports Stride on [Open Collective](https://opencollective.com/stride3d), which funded part of this effort.

The launcher was the small door. Game Studio was the big one, and it is now open on three systems. Come in and tell us what you think.

## Links

- GitHub: [{{site.links.github-stride-url}}]({{site.links.github-stride-url}})
- Website: [{{site.links.stride-url}}]({{site.links.stride-url}})
- The first stack of the port: [#3707](https://github.com/stride3d/stride/pull/3707)
- The launcher story: [The Door, Rebuilt](https://github.com/Kryptos-FR/stride/tree/avalonia-challenge-2026)
- MarkView.Avalonia: [repository](https://github.com/Kryptos-FR/MarkView.Avalonia)
