# Calculator

A modern, fully functional calculator built for **CodeAlpha Frontend Development Internship – Task 2**.

## Project overview

This project is a responsive, accessible calculator web application created with plain HTML, CSS and JavaScript. It evaluates expressions safely with correct operator precedence (using a token-based shunting-yard algorithm) instead of `eval()`. The interface uses a dark navy/charcoal theme with violet and teal accents, and the app is fully usable with either a mouse/touch or a keyboard.

## Key features

- Addition (`+`), subtraction (`−`), multiplication (`×`) and division (`÷`)
- Correct operator precedence and left-to-right evaluation for equal-precedence operators
- Decimal numbers with a guard against multiple decimal points in one number
- Percentage (`%`) — contextual for `+` and `−` (e.g. `50 + 10%` = `55`), and a simple `/ 100` for `×`, `÷` or a standalone number
- Clear all (`AC`), delete last character (`DEL`) and positive/negative toggle (`+/−`)
- Equals (`=`) with continuous calculations (the result becomes the start of the next calculation)
- Real-time expression and result preview while typing
- Friendly errors for division by zero, incomplete or invalid expressions, and overflow
- Full keyboard support and visible focus states
- Responsive layout for desktop, tablet and mobile with no horizontal overflow

## Technologies used

- HTML5 (semantic markup, ARIA labels and live regions)
- CSS3 (custom properties, grid/flexbox, transitions, media queries, reduced-motion support)
- Vanilla JavaScript (ES5-compatible syntax, no frameworks, libraries or external assets)

## How to run locally

No build step or installation is required.

1. Download or copy this folder to your computer.
2. Open `index.html` in any modern web browser (double-click the file), **or**
3. Serve the folder locally, for example:

   ```bash
   cd Calculator
   python -m http.server 8000
   ```

   Then visit `http://localhost:8000` in your browser.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9` | Enter a digit |
| `.` or `,` | Decimal point |
| `+` | Add |
| `-` | Subtract / start a negative number |
| `*` or `x` | Multiply |
| `/` | Divide |
| `%` | Percentage |
| `Enter` or `=` | Calculate the result |
| `Backspace` or `Delete` | Delete the last character |
| `Escape` | Clear all |

## Project structure

```
Calculator/
├── index.html   # Semantic markup and calculator keypad
├── style.css    # Theme, responsive layout and animations
├── script.js    # State handling, safe parser and keyboard support
└── README.md    # Project documentation
```

## Testing

The following were verified manually in a browser: all four arithmetic operations, decimal math, operator precedence (`2 + 3 × 4` = `14`), chained division, percentage (`50 + 10%` = `55`, `200 × 10%` = `20`), `AC`, `DEL`, sign toggle, continuous calculations, all keyboard shortcuts, division by zero, invalid/incomplete expressions and layouts at desktop, tablet and mobile widths.

For quick logic checks in a browser console, the pure helpers are exposed as `window.CalculatorLogic` (`evaluateTokens`, `formatResult`, `numberToken`, `operatorToken`).

## Attribution

Created for the **CodeAlpha Frontend Development Internship – Task 2** calculator assignment.

## Repository

- GitHub: https://github.com/GhopikhashriAS/CodeAlpha_Calculator
- The repository's initial README (commit `faef426`) is preserved below so neither description is lost.

```text
# CodeAlpha_Calculator
A responsive calculator built using HTML, CSS, and JavaScript as part of the CodeAlpha Frontend Development Internship - Task 2.
```
