# LuxEngine docs

I wrote LuxEngine, my open-source 3D game engine and editor for Windows and Linux, in C++20. It renders with Vulkan today, and DirectX 12 is planned. Start here to build the editor and learn how the engine works.

The repository's default `master` branch still holds the older StarEngine project; ignore it.

!!! note "Before you start"
    These guides follow the public `dev` branch. [Getting started](getting-started.md) lists what to install and how to build on Windows or Linux.

<div class="grid cards" markdown>

- **Build it**

    The SDKs to install, then clone, fetch, generate and build, on Windows or Linux.

    [Getting started →](getting-started.md)

- **Find your way around**

    Edit, Play and Simulate, camera controls, shortcuts, and every panel.

    [The editor →](editor.md)

- **Rendering and materials**

    What the deferred renderer does, what it deliberately doesn't, and how to compare changes.

    [Rendering →](rendering.md)

- **Audio**

    A built-in engine on miniaudio, Sounds and a mixer authored in the editor, and Soundwave acoustics.

    [Audio →](audio.md)

- **Scripting**

    C# on .NET 10: a first script, the API you can reach, and what's missing.

    [Scripting →](scripting.md)

- **Scenes and physics**

    EnTT scenes, prefabs with variants, Jolt in 3D and Box2D in 2D.

    [Scenes and physics →](scenes-and-physics.md)

- **Assets and export**

    UUID handles, imports, asset and shader packs, and exporting a player.

    [Assets and export →](assets-and-export.md)

- **Profiling**

    The Renderer Debugger, Tracy, RenderDoc, Aftermath and the headless tests.

    [Profiling →](profiling.md)

</div>

## A look inside

![The LuxEngine editor with the Sponza scene open](assets/images/lux-editor-sponza.webp)

*A development capture of the scene, hierarchy, rendering controls and content browser in one workspace. Your checkout may look different as the editor changes.*

## What's next

The [roadmap](roadmap.md) explains the plan for 2027.1 and links to the project board, where every item is a GitHub issue.

## If something gets in the way

Start with [Troubleshooting](troubleshooting.md). If you're still stuck, open a [GitHub issue](https://github.com/starbounded-dev/LuxEngine/issues) with your branch, commit, setup output and the steps that led to the problem. [Contributing](contributing.md) has the details.

[Back to Starbounded ↗](https://www.starbounded.com/)
