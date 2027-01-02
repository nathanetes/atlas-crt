# Changelog

## v3.3.5-beta

### Changed

- **Plain sliders.** Every control in the signal chain and the quick ones in Looks are a name, a slider and a value on one line, instead of a metal knob. Intensity and Signal Clean are simple flat dials. Automation, LFOs, looks and presets work as before, and a slider moves with its LFO.

## v3.3.4-beta

### Added

- **Nathan's presets.** Looks has a new tab with 15 looks by Nathan Etes, with their automation.

### Fixed

- **Names of looks fit their buttons.** A long name without spaces, like nullsevenpointone, ran over the icons and the next button when the panel was small.
- **The signal chain fits a narrow panel.** With some effects, the switches ran off the edge and names were cut short.

## v3.3.3-beta

### Added

- **Light and Dark.** Settings has a Look row with Metal, Light and Dark. Atlas remembers your pick.

### Changed

- **Settings is easier to find.** Its button in the top bar says Settings now.

### Removed

- **The Metal button.** Atlas keeps the metal it came with.

## v3.3.2-beta

### Fixed

- **The space bar plays and pauses, whatever you pressed last.** After a press on a button, like the + on an effect, it pressed that button again. Enter still presses the chosen button, and a space still types in search, name and number fields.

## v3.3.1-beta

### Changed

- **Cooler while playing.** The preview now draws at most 60 times a second. On a 120 Hz screen, like a MacBook Pro's, that halves the work for the graphics card. There, moving grain looks a little calmer and phosphor trails last a little longer, closer to what an export looks like. Speed, timing and exports are unchanged.

## v3.3.0-beta

### Added

- **An effects browser.** All 66 effects are in a list on the left, in groups, with search. Drag one into the chain, drop it on the picture, or double-click it.
- **A signal chain.** The right panel shows only the effects you're using, each with its own dials, an on and off switch and a way to take it out.
- **Metal.** A button in the top bar opens a tray of metals, dials and buttons you can drag onto any part of Atlas.

### Changed

- **A new look.** Satin titanium and black metal, round dials in place of most sliders, and Space Mono in capitals.
- **Light, Dark and Terminal themes, the accent color, pinned controls and the module list in Settings are gone.** The Metal tray and the signal chain take their place.
- **Your saved looks still open,** and effects look the same as before.

## Mac app, first version

### Added

- **Atlas as a Mac app,** made from the website's own files (`mac/`). The website itself works as before.
- **ProRes clips open in the Mac app.** macOS makes a copy Atlas can play, and the original isn't touched.

## v3.2.4-beta

### Fixed

- **ProRes clips left a dead picture.** Some browsers open a clip they can't decode as if all were well, so Atlas went blank without a word. It now checks that there's really a picture before switching to the clip. If there isn't, it says so, names ProRes when that's the reason, and keeps what you had open.
- **The last file you pick is the one that opens,** even if an earlier one takes longer to load.

## v3.2.3-beta

### Fixed

- **Frozen on the opening screen.** Atlas used to ask the graphics card to build every effect before the page could do anything else, so if the browser's graphics were stuck or slow, the page froze behind the intro with no explanation. It now checks the graphics from the side first, builds the effects in the background, and stays responsive throughout.
- **A dead picture after the graphics reset.** If the browser takes the graphics card away (another app used it up, or the driver crashed), Atlas now says so, rebuilds itself when it comes back, and keeps your look. An export that was running stops with a message instead of carrying on with black frames.
- **A slow font server could hold up the whole page.** The Terminal font now loads on the side.

### Changed

- **Plain messages** when the graphics are slow, stuck, switched off or keep stopping, with what to do about it.
- **Effects look exactly the same.** All 55 looks were rendered from the same photo in this version and v3.2.2, and match pixel for pixel.

## v3.2.2-beta

### Added

- **What your computer needs.** Settings has a new Your Computer section with the minimum and recommended hardware, what your machine reports (graphics, processor, memory), whether Pro export works in your browser, and tips for running cooler. The README has the full table.

### Fixed

- **Cooler while paused.** The preview used to redraw every effect on every screen refresh even when nothing was moving. Paused, it now draws only when something changes (a control, a seek, the view, a new file), then lets the graphics card rest. Photos and paused clips should run noticeably cooler and quieter.
- **Pro export stuck on one frame.** A Pro render of a video kept the effects moving but showed the same frame of the clip from start to end. Every frame of the clip now comes through.
- **Quick export started from the wrong place.** If the playhead wasn't at the start, a Quick recording could open late and flash pieces of wherever the playhead had been, most visibly with Datamosh, Freeze or phosphor persistence on. Both exports now start clean from the first frame, wherever the playhead is.

## v3.2.1-beta

### Fixed

- **Spacing with the timeline on top.** The gap sat above the timeline instead of below it, so the timeline touched the preview and controls, and the resize handle was on the wrong side. It now sits between them, matching the other panels.

## v3.2.0-beta

Atlas grows from a CRT emulator into a creative tool: custom glitches, big color moves, a rebuilt moiré camera, details under every control, and a frame-accurate Pro export.

Try it at https://atlas-crt.nathanetes.com

### Added

- **Glitch 1 to 4.** Four independent slots. Choose the type (Slice Shift, Block Shift, Line Hold, Mosaic, Pixel Sort, Sparkle Dashes, Streaks, RGB Tear, Freeze, Invert), how often, how long, how likely, where, how big, which direction, how it moves, how stepped its edges are, what color, and how that color blends. Every setting can take keyframes or an LFO.
- **Creative looks,** now the first tab: Stipple, Stipple Red, Screen Print, Acid Print, Red Room, Oil Slick, Expired Film, Burnt CRT, Data Rot, Slice Cinema, Sparkle Static and Liquid Dream. Each is a fast start, and every part stays adjustable.
- **Stipple & Print:** turn the picture into two colors of your choice, from grainy stipple to a clean screen print, with paper texture and halftone dots. Detail keeps features visible however the photo was lit.
- **Color FX:** Burn, oil-slick Iridescence, Hue Cycle, Hue by Brightness, Hue Across Picture and Light Leak. Gradient Map gains six palettes and your own three colors, and there's a full Channel Mixer.
- **Warp:** bend the whole picture eight ways, from flowing liquid to mirror folds, with Scale, Speed, Turbulence and Stutter.
- **Details under every control.** The arrow beside a control opens the settings that belong to it, so modules open simple and go as deep as you want. Search finds them too.
- **Motion on every control.** Each numeric control's dropdown adds Stutter, Jitter, Spikes and Drift, so anything can misbehave on its own.
- **Pro export.** Renders every frame in full instead of recording in real time, so nothing drops, and it's usually faster than real time. Choose the format (H.264 or HEVC), frame rate, size, aspect ratio, crop or black bars, quality, color (Rec. 709 or Display P3), and for videos, sound on or muted, sample rate and bitrate.
- **Aspect Ratio** under Render, from 21:9 to 9:16, cropped or with bars, and the preview matches. Output adds 4K.

### Changed

- **Moiré is rebuilt to behave like a camera.** It used to read as a clean stripe overlay that flattened the picture. Fringes now fade with focus, ripple with the glass, weave in two directions and carry sensor noise, and the picture survives underneath. A handheld camera sways through them, and new Pan and Tilt controls fan them out. Rainbow Streaks keeps the bold look.
- **Moiré moves by default.** Raising Rainbow Moiré or Moiré Bands starts random LFOs on Moiré Angle, Tube Curvature, Camera Position and Moiré Rings, and the camera looks all use them.
- **Dust looks like dust.** The hard stars, crosses and diamonds are gone. Specks are now soft, organic flecks in three sizes, with Size, Softness and Hold controls.
- **Head-Switch Band and Top-Line Spectral now do something.** They were too thin to see, and partly hidden by overscan. Both are real bands now, with height, shift, noise and speed controls.
- **Tear** is sharper and more jagged, with Height and Speed.
- **Liquid glass** on the export window, popovers and notices, and more room around the panels. The export window now floats over the whole app.

### Fixed

- **Moiré no longer rebuilds its camera every frame.** An LFO on Moiré Angle was reallocating GPU memory constantly, which hurt playback.

### Known limitations

- **Saved looks that use moiré will look softer,** because the camera changed. Raise Fringe Contrast to bring the strength back.
- **Pro export writes MP4 only.** ProRes needs an encoder browsers don't have, and WebM stays in Quick.
- **Pro needs WebCodecs,** which current Chrome, Edge and Safari have. HEVC and AAC sound depend on the browser and device, and Atlas says so if one isn't available.
- **Display P3 is untested on a wide-gamut screen,** so check a clip before relying on it.

## v3.1.0-beta

Real VHS, from the real thing: ntsc-rs now runs inside Atlas. And the interface moves closer to a native Apple app.

Try it at https://atlas-crt.nathanetes.com

### Added

- **VHS Tape and NTSC Signal modules, powered by [ntsc-rs](https://github.com/valadaptive/ntsc-rs).** This is the ntsc-rs engine by valadaptive compiled to run in the browser, not an imitation. Compared directly with the ntsc-rs 0.9.7 app, the same image and settings give the same picture, with no pixel off by more than 1/255. Every setting is here with the same ranges and defaults: tape speed, edge wave, head switching, tracking noise, chroma loss, composite noise, snow, ringing, luma smear, chroma phase and delay, field handling and demodulation filters.
- **The tape sits before the TV,** where it belongs. Play it alone, or send it through Atlas's tube, moiré and grading. Every tape setting can take keyframes or an LFO, so edge wave can drift or tracking can fall apart on cue.
- **New looks in Tape:** VHS Tape (the ntsc-rs defaults), VHS SP, VHS EP, Living Room VHS, Tracking Error and Broadcast NTSC. VHS Camcorder, Rental Tape EP and Haunted Tape are rebuilt on the new engine.
- **Import ntsc-rs presets.** Import under Mine now takes `.json` presets saved by the ntsc-rs app, and adds each as a look.
- **Tube Drive** in Screen, the set's contrast drive, which used to be fixed. 1.00 shows the signal at its true level.

### Changed

- **The interface is closer to Apple's.** The toolbar is one surface with the window, with controls grouped in capsules. The transport floats over the picture in frosted glass and steps back while a clip plays, as in QuickTime. Controls sit in inset grouped lists like Settings, with iOS-style switches, Apple's system colors and translucent materials, and popovers and toggles move on springs.
- **Init is truly neutral now.** It used to brighten everything about 12% and compress the highlights, so even with every effect off the picture didn't match the source. It now passes the picture through at its true level. Factory looks keep Tube Drive at 1.30, so they look as they did.
- While a tape plays, the raster opens up to at least its 480 lines, then returns to your setting.

### Known limitations

- **The tape runs on the CPU,** at about 10 ms a frame at 640×480 on a recent Mac, and updates 30 times a second. On a slower phone or computer, lower Scanlines in NTSC Signal.
- **VHS Camcorder, Rental Tape EP and Haunted Tape look different,** since they're rebuilt on ntsc-rs. Looks you saved keep their own settings.
- **Betamax Archive, S-VHS Master and Late Night Ad** still use Atlas's own signal path, as ntsc-rs has no Betamax or S-VHS mode.
- **A saved look based on Init** keeps the brightness it was saved with. Only a freshly loaded Init is neutral.

## v3.0.0-beta

A new interface, in the same family as covrt and cobalt, with LFOs alongside keyframes, a real automation timeline, undo, and looks you can keep in a file.

Try it at https://atlas-crt.nathanetes.com

### Added

- **LFOs on any control.** The diamond next to a control now offers Off, Keyframes or LFO, and each control keeps both, so switching loses nothing. Eight shapes: sine, triangle, ramp, saw, square, random, drift, and one you draw yourself. Rate runs from 0.02 to 20 Hz, with Depth and Offset, and the shape has its own controls in the spirit of Ableton's LFO and Serum's warp modes: **Smooth** takes Random from hard steps to a continuous glide, **Jitter** drifts the timing, **Bend** and **Symmetry** warp the cycle, **Phase** sets the start, and **Steps** quantizes the output. LFOs export exactly as they preview.
- **Automation timeline.** A panel along the bottom (or top) with one lane per automated control, stacked like Ableton's automation lanes. Double-click to add a keyframe, drag to move it, drag the dot on a line to bend it, and drag across a lane to select several. LFO lanes draw what the LFO will do. The panel beside the lanes has exact time and value fields and the velocity curve editor. It zooms, snaps to frames or a grid, and lanes resize and bypass. Add parameter opens a searchable list of every control.
- **Moiré Screen,** a new Camera look built on what you found: aperture grille moiré at a low scale, with Moiré Angle, Tube Curvature, Camera Position and Moiré Rings each on a slow random LFO, so bold rainbow streaks keep bending across the picture on their own.
- **Undo and redo,** with buttons in the top bar and ⌘Z and ⇧⌘Z. The clock button lists everything you've changed this session, so you can jump back to any point.
- **Export and import looks.** Under Mine, Export all saves your looks to a file, and Import adds them back on any device, without replacing what you have. Each look can be exported on its own.
- **Your looks are harder to lose.** They're now copied to a second store in the browser and restored from it if the main copy disappears. Atlas also asks the browser to keep them, and deleting a look offers Undo.
- **Direction for Pixel Smear and Circuit Bend.** Smear Direction points the trail any way around the circle, and Direction in Circuit Bend turns the ringing and the way it crawls.
- **Settings.** System, Light, Dark and Terminal themes (Terminal is the original green look), any accent color, three text sizes, the controls on either side, the timeline on top, on the bottom or hidden, and which modules show and in what order. Drag the gaps between panels to resize them.
- **Search** across every control on the Adjust tab, **pinned controls** at the top of it, and click any value to type an exact number.
- **Tools** in the top bar links to covrt and cobalt, and a finished export points you to them for other formats. They stay separate apps on their own addresses.

### Changed

- **The interface is rebuilt** on the design system covrt and cobalt share: the same type, spacing, rounded cards, pill buttons and light and dark themes. Atlas keeps its own name, mark and phosphor green. It opens in Dark, since a dark surround is the honest way to judge a picture.
- **The timeline is now a set length on photos and the test card.** Length in the timeline bar sets it, and exporting records it once.
- **Dust looks like dust.** The wavy vertical line is gone. Specks are now irregular flecks, and scratches are a separate control, off by default, that runs perfectly straight.
- Files can be dropped anywhere on the page.

### Removed

- The automation list on the Adjust tab. The timeline replaces it.

### Known limitations

- **Looks saved at another address stay there.** Browsers file saved data by exact address, so looks saved before the site moved to its current https address can't be reached from here. Saved looks at this address are safe from now on, and an exported file is safe anywhere.
- **History lasts until you reload the page.** Your settings and automation are still saved between visits.
- **Automation from before v2.3.0-beta** comes back as an LFO if it's still in a saved look. Automation dropped from a session by v2.3.0-beta is gone.
- **Looks that used Dust** no longer include scratches. Raise Scratches to add them back.
- **Video export still runs in real time,** and the tab has to stay in front while it records.

## v2.3.0-beta

Keyframes with a curve editor replace waveform automation, and moiré now bends with the real shape of the tube.

Try it at https://atlas-crt.nathanetes.com

### Added

- **Keyframes.** Click ◆ next to any slider to keyframe it. Move the playhead, set the slider, and that value is keyed there. Dragging a slider while the clip plays edits one keyframe instead of leaving a trail of them. Each control gets a lane under its slider: click a keyframe to jump to it, drag it to retime it, and step between keyframes with < and >. Keyframes export with the video and save with looks.
- **Curve editor.** The move out of each keyframe follows a curve you shape: drag its two handles, or pick ease in-out, linear, ease in, ease out, snap, overshoot or hold. The solid line shows the value over the move and the dashed line its speed, so you can see where it speeds up and where it settles.
- **A timeline for photos and the test card.** It loops every 10 seconds, or longer to fit the last keyframe, and the scrub bar now moves through it. Still exports start from the beginning of the timeline.
- **Tube Curvature** and **Camera Position** in Capture. The moiré camera now photographs its grid on curved glass. Each photosite traces a ray to the tube face (a sphere, or a cylinder for Aperture Grille, which is flat top to bottom like a Trinitron), and the grid is laid out along the glass. The fringes bend into hyperbolas and zone-plate rings toward the sides, as they do when you film a real tube. Camera Position moves the phone left or right, so the rings shift off center. The camera uses whichever is stronger, Tube Curvature or the picture's Curvature in Glass & Optics.

### Removed

- **Waveform automation** from v1.2.0-beta (the ~ button with shape, rate and depth). Keyframes replace it.

### Known limitations

- **Saved looks and sessions lose their old automation.** Waveform automation can't be turned into keyframes, so it's dropped when a look or session loads. The rest of the look is kept.
- **Keyframes follow the clip's own time.** Keyframes set past the end of a shorter clip sit dimmed at the end of the lane until you drag them back.
- **At full Tube Curvature** the moiré gets so dense at the far corners that it turns into fine noise there.

## v2.2.2-beta

Atlas CRT now opens with its own title intro.

Try it at https://atlas-crt.nathanetes.com

### Added

- **Intro.** The Atlas CRT title video plays when the page opens, then fades quickly into the app, the same way the nathanetes.com intro works. Phones held upright get a portrait version, so the title fills the screen instead of a thin line. It plays once per browser session (add `?intro` to the address to see it again), a click or any key skips it, and it's skipped for anyone with reduced motion turned on.

## v2.2.1-beta

Moiré rebuilt on real camera physics, down to single-pixel scale, plus grading before and after the tube.

Try it at https://atlas-crt.nathanetes.com

### Added

- **Pre Grade module:** exposure, brightness, contrast, saturation, temperature, tint and hue on the source before it reaches the tube, so the signal, beams and glow all work on the graded picture.
- **Exposure in Post Grade** (the old Grade module), in stops. Brightness and Contrast moved there from Master, so each grade has exposure, brightness, contrast and color.
- **Dust Opacity** and **Speck Opacity** in Noise & Film, to make dust, scratches and RF specks fainter without making them rarer.
- **Moiré Scale** in Capture: the grid the camera photographs, from single-pixel cells (fine pixel moiré, like a phone filming a screen) up to chunky stripes. It no longer depends on the Screen mask.
- **Moiré Grid** (Pixel Grid, Aperture Grille, Slot Mask, Delta Dot, or Same as Screen), **Pixel Visibility** (how sharply the grid's cells show), **Moiré Color** (the false color a phone camera boosts), **Moiré Coverage** (room light on the glass) and **Moiré Drift** (the camera breathing, so the fringes crawl).
- **Pixel Moiré**, a new Camera look: fine rows of colored pixels, after a phone filming a CRT.

### Changed

- **Moiré works from any starting point and across the whole picture.** The simulated camera from v2.0.0-beta photographed the Screen's phosphor mask, so with Phosphor at 0 (as in Init) it produced nothing, and it only showed where the picture was lit. The camera now photographs a grid of its own, so moiré works with the mask off, and Coverage lights the glass with room light so the fringes carry across black, as they do on a real filmed screen. The physics is the same as before: a flat sensor, turned by Angle and bent by the lens (Rings), beats against the grid on the curved glass, so the fringes warp with both.
- **The picture stays sharp at every Moiré Scale.** The sensor photographs only the fine structure (the grid and the raster lines), and that photo multiplies the picture. The grid's cells are also drawn sharp at full resolution, since a sensor at two photosites per triad records the fringes but not the cells themselves.
- **Phone-camera sensor.** Photosites gather light from 40% of their width, with no anti-aliasing filter, so detail finer than the sensor aliases into strong fringes instead of averaging away. Raster lines beat against the sensor rows too, adding horizontal streaks when Scanlines is on.
- **Moiré Density** reaches much tighter fringes, from broad bands to streaks a few cells apart. Moiré Angle defaults to 0.
- **The preview matches the export.** The camera always shoots at export resolution, so the fitted preview shows the same moiré scaled down, instead of finer aliased stripes.
- Phone Off Screen, Rainbow Grille and Filmed Off TV photograph the Screen's own mask again (Moiré Grid: Same as Screen), as in v2.0.0-beta, and their dark areas now show moiré too.

### Known limitations

- **Saved looks that use moiré will look different**, because the moiré controls changed. Looks that set Brightness or Contrast keep their values; those controls now live in Post Grade.
- **Moiré adds two render passes** while Rainbow Moiré or Moiré Bands is above zero, so long or 4K exports are slower with it on.
- **In the fitted preview,** single-pixel moiré is drawn smaller than in the export. Use the 100% view (Z) to see exactly what you'll export.

## v2.0.0-beta

A rebuilt renderer. The tube now works in linear light, so beams, phosphors and glow add up the way light does on a real screen, and Atlas CRT can now carry the picture over a real composite signal, onto tape, and through an interlaced raster. The factory looks are new to match.

Try it at https://atlas-crt.nathanetes.com

### Added

- **Composite and S-Video.** Signal Path in Color Signal encodes the picture onto a 3.58 MHz color subcarrier and decodes it again the way an inexpensive TV did. Fine detail turns into rainbow cross-color, and color edges get crawling dots. S-Video keeps color on its own wire, so it's softer but clean. The approach follows Cathode Retro by DeadlyRedCube.
- **Luma Bandwidth** in Color Signal: limits sharpness to S-VHS (about 400 TV lines), broadcast NTSC (330), Betamax (250) or VHS (240). Post Sharpen then rings at the tape's own scale, like a deck's detail enhancer.
- **480i raster.** 480 lines drawn as two interlaced fields, one per frame. Moving edges comb and detail one line tall flickers (line twitter), as on an interlaced TV.
- **Tube Gamut** in Screen: P22 · D65 shows color through CRT phosphors with a standard white, P22 · D93 adds the bluish white of many Japanese and consumer sets, and Modern (sRGB) turns it off. P22 · D65 is the new default.
- **A real camera for moiré.** Rainbow Moiré and Moiré Bands now come from a simulated camera: a sensor with a Bayer color filter photographs the tube, and its flat grid beats against the curved phosphor grid. The fringes cover the whole picture and bend with the glass. Density, Angle and Rings set the camera's pitch, rotation and lens.
- **New looks:** Tokyo Trinitron and Console on Composite in TV, Green Phosphor in Terminal, and a new **Tape** group with VHS Camcorder, Rental Tape EP, Betamax Archive and S-VHS Master.

### Changed

- **Linear light.** Beams, the phosphor mask, glow and halation are computed in linear light. Edges are smoother, the mask stays visible in bright areas, and glow falls off like light.
- **Glow** has a long, soft tail from light scattering in the faceplate. Next to large bright areas it lifts the blacks a little, as real glass does.
- **Persistence** fades per phosphor: red lingers longest and blue fades fastest, so trails behind bright moving things lean red.
- **Tape grain** runs in horizontal streaks, like real tape noise.
- **Fine phosphor masks** are anti-aliased exactly, and a light dither keeps dark gradients and glow from banding.
- **The factory looks are rebuilt** for the new renderer: 33 looks in six groups (TV, Tape, Camera, Terminal, Color, Glitch). Haunted Tape and Late Night Ad moved into Tape. The looks tab now opens on the group of the look you're using.

### Removed

- Nine factory looks: Camcorder '94 (replaced by VHS Camcorder), Green Screen Glitch (replaced by Green Phosphor), Grunge Zine, Hot Screen, Macroblock Rot, Overcooked, Pixel Melt, Slice & Dice and Solar Flare. Every control they used is still there, so you can rebuild them and save them under **mine**.

### Known limitations

- **Saved looks will look different.** They pick up the new renderer, the P22 · D65 gamut and the camera-based moiré. Set Tube Gamut to Modern (sRGB) to get the old colors back.
- **Looks don't set the raster.** Choose 480i yourself for interlaced footage.
- **The moiré camera adds a render pass** while Rainbow Moiré or Moiré Bands is above zero. With very large Mask Scale settings the camera's picture gets soft, because a camera that close wouldn't see moiré.
- **In the fitted preview,** fine masks and moiré are drawn smaller than in the export. Use the 100% view (Z) to see exactly what you'll export.

## v1.2.0-beta

### Added

- **Automation.** Click ~ next to any slider to swing it around its value. Six shapes (sine, triangle, saw, square, random, drift), rate from 0.02 to 10 Hz, and depth. It exports with the video and saves with looks.
- **Quick macros** on the looks tab: tube, glow, moiré, color, grime and corrupt. Each scales a family of controls at once.
- **Corrupt module:** datamosh with block size, motion gain, drift, keyframes and residual, plus block glitch, slice shift, pixel smear, compression and bit crush.
- **Grade module** for creative color: hue shift, saturation, temperature, tint, shadow and highlight toning, gradient map, cross process, black level, gamma, solarize, posterize, invert, channel swap and grunge.
- **Film grain** in the Noise & Film module: size, mono-to-RGB color, shadow-to-highlight response and variation, so it clumps and breathes like film. Also dust and scratches, and gate weave.
- **Rainbow moiré** in Capture: the camera sensor beats against the curved grille, with density, angle and rings controls.
- **Bigger pixels.** Mask Scale goes up to 36px triads, Phosphor goes up to 1.5 where the gaps turn black, and there's a new LO raster (120 lines).
- **14 new looks:** Rainbow Grille (it replaces Rainbow Moiré), Phone Off Screen, 16mm Print, Big Pixel Max, a new Color group (Teal Night, Cross Processed, Duotone, Grunge Zine, Solar Flare, Bleach Bypass), and Datamosh Bloom, Macroblock Rot, Pixel Melt and Slice & Dice in Glitch.

### Changed

- The interface is simpler: a looks tab (looks, macros, render settings, save) and an adjust tab (automation, master, modules). Raster and output size moved from the header into the looks tab.
- The defaults are cleaner: no dropouts, hum, echo, shake or head-switch band unless a look adds them.
- The controls window no longer flickers.
- Sources are mipmapped, so large photos and 4K video downsample cleanly into the raster.

## v1.0.0-beta

The first public beta of Atlas CRT, a CRT and analog video emulator that runs in the browser. Open a photo or video, shape the look, and export a PNG or a video. Everything renders on your GPU, and nothing is uploaded.

Try it at https://atlas-crt.nathanetes.com

### Features

- **Photos and videos.** Open a file or drag it onto the preview. Video plays with sound and a scrub bar. A built-in test card loads first, so the effects show right away.
- **Nine effect modules**, each with its own on/off switch and reset:
  - **Color Signal:** gain, chroma, hue drift, chroma bleed, RGB split, sharpening, post glow, halation
  - **Circuit Bend:** resonant ringing and fold-over, with frequency, Q, boost, thresholds and feedback
  - **Damage:** shake, tear, vertical roll, exposure flash, dropouts in five styles, hum band, echo, head-switch band, top-line noise
  - **Noise:** reception specks and tape grain
  - **Waves:** rolling modulation bands with four blend modes
  - **Screen:** five phosphor masks, scanlines, phosphor color (full color, green, amber, white), refresh rate, persistence, sync, ripple, flicker, beam softness, bloom, overscan
  - **Capture:** a camera filming the tube, with shutter, scan band, rolling-shutter readout, moiré and rainbow interference
  - **Convergence:** beam and phosphor misregistration
  - **Glass & Optics:** glow, spectral bloom, curvature, vignette, line stretch, fisheye, transparent outside area
- **22 factory looks** in four groups (Terminal, Camera, TV, Glitch), plus **Randomize**, and saved looks of your own.
- **Master controls:** dry/wet, brightness, contrast and signal clean.
- **Raster quality:** SD (240 lines), HI (480 lines) or FULL (source resolution).
- **Output sizes:** 720p, 1080p, 1440p or source size.
- **Compare:** a draggable split between the source and the result.
- **100% view** for checking the mask and scanlines pixel for pixel.
- **Export:**
  - PNG stills at the output size.
  - Video recorded in real time with sound: MP4 in Chrome, Edge and Safari, WebM in Firefox. Stills can be recorded as 5 to 30 second clips.
- **Keyboard shortcuts:** Space plays and pauses, C toggles compare, Z toggles 100% view.
- **Works on phones**, with the layout stacked into one column.

### Known limitations

- Video export runs in real time, and the tab has to stay in front while it records.
- Video exports only as MP4 (H.264) or WebM, depending on the browser. There is no ProRes or HEVC export.
- Needs WebGL2. Tested mainly in Chromium-based browsers; Safari and Firefox have had less testing.
- Long or 4K clips can be slow on older or integrated GPUs. Use SD raster and a smaller output size to speed things up.
- Saved looks stay in the browser where you made them and don't sync between devices.
- There is no undo yet. Double-click a control to reset it, or use a module's reset button.
