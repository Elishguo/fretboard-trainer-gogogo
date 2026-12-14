# 视觉

界面文案是英文。颜色集中在 `src/styles/global.css` 的 `:root` 里，改一个变量就会跟着变。指板上的高亮也用同一组颜色，这样浅色页面和深色指板能放在一起。

English: the UI is English. Colors are CSS variables in `src/styles/global.css`. Change a token there instead of hard-coding a new hex in a component.

## Palette

Airy cream page, a small macaron set, and a rosewood fingerboard. Text is warm gray, not pure black. Buttons use dark ink on a pastel fill so the contrast stays readable.

| Token | Hex | Use |
| --- | --- | --- |
| `--bg` | `#f7f4ef` | Page background |
| `--bg-deep` | `#efeae3` | Tracks, steppers, empty dots |
| `--card` | `#fffcf9` | Cards |
| `--ink` | `#3f3b37` | Headings and body |
| `--ink-soft` | `#7d756d` | Secondary text |
| `--line` | `#e8e1d8` | Hairline borders |
| `--peach` / `--peach-ink` | `#f6d4c6` / `#6d4336` | Primary buttons, Notes |
| `--mint` / `--mint-ink` | `#cfe6d8` / `#1f5c43` | Secondary buttons, Intervals, practiced days |
| `--macaron-yellow` / `--macaron-yellow-soft` | `#fff6d6` / `#fffbea` | Today’s “Start here” card gradient |
| `--macaron-yellow-line` | `#f1de9c` | Border of that card |
| `--macaron-yellow-btn` / `--macaron-yellow-ink` | `#fbe7a6` / `#6b5212` | Button fill and label on that card |
| `--butter` / `--butter-ink` | `#f6e7b8` / `#7a5e28` | Triads, “learning” on the heatmap |
| `--lavender` / `--lavender-ink` | `#ddd6f1` / `#5e5078` | Scales, bass-note dots |
| `--blue` / `--blue-ink` | `#d5e3f4` / `#3e5e80` | Arpeggios, other chord tones |
| `--good` | `#8fd0b2` | Correct, known dots (soft mint on rosewood) |
| `--learn` | `#f3d39a` | Learning dots |
| `--bad` / `--bad-ink` | `#f0b7b4` / `#8a3e3c` | Wrong answers |
| `--wood-light` | `#6a3b34` | Rosewood highlight |
| `--wood-mid` | `#4a2824` | Rosewood body |
| `--wood-deep` | `#2c1816` | Rosewood edge |
| `--fret-metal` | `#e6e1d8` | Fret wire |
| `--nut-ivory` | `#f6f1e8` | Nut |
| `--inlay` | `#f8f4ee` | Pearl dots |
| `--string-metal` | `#e7e2da` | Strings |
| `--board-ink` | `#f4ebe3` | Fret numbers on the dark board |

Skill marks use peach, mint, butter, lavender, and powder blue in that order: Notes, Intervals, Triads, Scales, Arpeggios.

Corners are `--radius` (22px) on cards and `--radius-sm` (14px) on buttons. Shadows are `--shadow`, a soft warm gray.

The page chrome stays this palette. The fingerboard has its own theme, chosen on Today and in Settings and saved as `settings.fretboardTheme` (`dark` by default). Tokens are set on `.fret-svg[data-theme]` and `.fret-scroll[data-theme]` in `src/styles/global.css`. Marker fills (`--fb-known`, `--fb-learn`, `--fb-wrong`, and the root / chord-tone dots) are part of the theme so they stay readable on each board.

Clicks do not leave a focus ring. `:focus` is `outline: none` everywhere, including fret cells, and `-webkit-tap-highlight-color` is transparent. Keyboard `:focus-visible` uses a 2px `--peach-deep` ring, never the browser blue.

| Theme | Board | Markers |
| --- | --- | --- |
| `dark` | Current rosewood, pale frets, pearl dots | Light mint, butter, and rose; dark lettering |
| `light` | Honey maple, darker frets, strings, and dots | Deeper green, amber, and red; white lettering on those fills |
| `minimal` | Flat cream, thin lines, no grain or shine | Slightly deeper pastels than the page fill; dark lettering |

To add a theme: add its id to `FRETBOARD_THEMES` in `src/model/fretboardTheme.ts`, a `copy.settings.themes` entry, and a `[data-theme="…"]` variable block. The SVG does not need a new drawing path.
