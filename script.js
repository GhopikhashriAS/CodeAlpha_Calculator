/* ============================================================
   Calculator — CodeAlpha Frontend Internship Task 2
   Safe expression evaluation with operator precedence.
   No eval(), no Function(), no external libraries.
   ============================================================ */

(function (global) {
  'use strict';

  const PRECISION = 12;
  const SYMBOLS = { '+': '+', '-': '\u2212', '*': '\u00d7', '/': '\u00f7' };
  const PRECEDENCE = { '+': 1, '-': 1, '*': 2, '/': 2 };
  const ERROR = {
    DIVIDE: 'Cannot divide by zero',
    INVALID: 'Invalid expression',
    OVERFLOW: 'Number too large',
    FIRST: 'Enter a number first',
    COMPLETE: 'Complete the expression first'
  };

  /* ---------- Pure calculation helpers ---------- */

  function roundValue(value) {
    return Number(value.toPrecision(PRECISION));
  }

  function numberToken(value) {
    return { type: 'number', value: String(value) };
  }

  function operatorToken(value) {
    return { type: 'operator', value: value };
  }

  /**
   * Evaluate a token list using the shunting-yard algorithm.
   * Tokens must alternate number / operator and start with a number.
   * `preview` silently ignores one trailing operator for live results.
   */
  function evaluateTokens(tokens, options) {
    const list = Array.isArray(tokens) ? tokens.slice() : [];
    const preview = Boolean(options && options.preview);

    if (preview && list.length && list[list.length - 1].type === 'operator') {
      list.pop();
    }
    if (!list.length) return 0;

    for (let index = 0; index < list.length; index += 1) {
      const token = list[index];
      const expected = index % 2 === 0 ? 'number' : 'operator';
      if (!token || token.type !== expected) {
        throw new Error(ERROR.INVALID);
      }
      if (expected === 'number' && !Number.isFinite(Number(token.value))) {
        throw new Error(ERROR.INVALID);
      }
      if (expected === 'operator' && !Object.prototype.hasOwnProperty.call(PRECEDENCE, token.value)) {
        throw new Error(ERROR.INVALID);
      }
    }

    const output = [];
    const operators = [];

    list.forEach(function (token) {
      if (token.type === 'number') {
        output.push(Number(token.value));
        return;
      }
      while (operators.length && PRECEDENCE[operators[operators.length - 1]] >= PRECEDENCE[token.value]) {
        output.push(operators.pop());
      }
      operators.push(token.value);
    });

    while (operators.length) output.push(operators.pop());

    const stack = [];
    output.forEach(function (item) {
      if (typeof item === 'number') {
        stack.push(item);
        return;
      }
      if (stack.length < 2) throw new Error(ERROR.INVALID);

      const right = stack.pop();
      const left = stack.pop();
      let value;

      switch (item) {
        case '+': value = left + right; break;
        case '-': value = left - right; break;
        case '*': value = left * right; break;
        case '/':
          if (right === 0) throw new Error(ERROR.DIVIDE);
          value = left / right;
          break;
        default: throw new Error(ERROR.INVALID);
      }
      stack.push(value);
    });

    if (stack.length !== 1) throw new Error(ERROR.INVALID);
    if (!Number.isFinite(stack[0])) throw new Error(ERROR.OVERFLOW);
    return roundValue(stack[0]);
  }

  function formatResult(value) {
    if (!Number.isFinite(value)) return ERROR.OVERFLOW;
    const rounded = roundValue(value);
    if (rounded === 0) return '0';

    const absolute = Math.abs(rounded);
    if (absolute >= 1e15 || absolute < 1e-9) {
      return rounded.toExponential(6).replace(/\.?0+e/, 'e');
    }
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 10 }).format(rounded);
  }

  function normalizeNumberString(value) {
    let text = String(value).trim();
    if (text === '' || text === '-' || text === '.') return null;
    if (text === '-.') text = '-0.';
    if (text.charAt(0) === '.') text = '0' + text;
    if (text.charAt(text.length - 1) === '.') text = text.slice(0, -1);

    const parsed = Number(text);
    if (!Number.isFinite(parsed)) return null;
    return String(roundValue(parsed));
  }

  function flipSign(text) {
    if (text === '0') return '-0';
    if (text === '-0') return '0';
    return text.charAt(0) === '-' ? text.slice(1) : '-' + text;
  }

  /* Exposed for lightweight automated checks; the UI never depends on it. */
  if (global) {
    global.CalculatorLogic = Object.freeze({
      numberToken: numberToken,
      operatorToken: operatorToken,
      evaluateTokens: evaluateTokens,
      formatResult: formatResult,
      ERROR: Object.freeze(ERROR)
    });
  }

  if (typeof document === 'undefined') return;

  /* ---------- Application state and DOM ---------- */

  const display = document.getElementById('display');
  const expressionEl = document.getElementById('expression');
  const resultEl = document.getElementById('result');
  const keypad = document.getElementById('keypad');

  const state = {
    tokens: [],          // completed alternating number/operator tokens
    current: null,       // number being typed, e.g. "12."
    signed: false,       // a leading minus is waiting for a number
    justEvaluated: false,
    error: null
  };

  function getSequence() {
    const sequence = state.tokens.slice();
    if (state.current !== null) sequence.push(numberToken(state.current));
    return sequence;
  }

  function buildExpression() {
    const parts = state.tokens.map(function (token) {
      return token.type === 'number'
        ? formatResult(Number(token.value))
        : SYMBOLS[token.value];
    });

    if (state.current !== null) {
      parts.push(state.current.replace('-', '\u2212'));
    } else if (state.signed) {
      parts.push('\u2212');
    }

    return parts.length ? parts.join(' ') : '0';
  }

  function render() {
    expressionEl.textContent = buildExpression();
    display.classList.toggle('has-error', Boolean(state.error));

    if (state.error) {
      resultEl.textContent = state.error;
      resultEl.classList.add('is-error');
      resultEl.dataset.state = 'error';
      return;
    }

    resultEl.classList.remove('is-error');
    resultEl.dataset.state = state.justEvaluated ? 'final' : 'preview';

    const sequence = getSequence();
    if (!sequence.length) {
      resultEl.textContent = '0';
      return;
    }

    try {
      resultEl.textContent = formatResult(evaluateTokens(sequence, { preview: true }));
    } catch (error) {
      resultEl.textContent = '\u2014';
    }
  }

  function reset() {
    state.tokens = [];
    state.current = null;
    state.signed = false;
    state.justEvaluated = false;
    state.error = null;
  }

  function setError(message) {
    state.error = message;
  }

  function commitCurrent() {
    const normalized = normalizeNumberString(state.current);
    if (normalized === null) {
      setError(ERROR.INVALID);
      return false;
    }
    state.tokens.push(numberToken(normalized));
    state.current = null;
    return true;
  }

  function resumeLastNumber() {
    const last = state.tokens[state.tokens.length - 1];
    if (last && last.type === 'number') {
      state.current = last.value;
      state.tokens.pop();
    }
  }

  /* ---------- Input actions ---------- */

  function inputDigit(digit) {
    if (state.error) reset();
    if (state.justEvaluated) reset();
    if (state.current === null) resumeLastNumber();

    if (state.current === null) {
      state.current = state.signed ? '-' + digit : digit;
      state.signed = false;
      return;
    }

    if (state.current === '0') {
      state.current = digit;
    } else if (state.current === '-0') {
      state.current = digit === '0' ? '-0' : '-' + digit;
    } else {
      state.current += digit;
    }
  }

  function inputDecimal() {
    if (state.error) reset();
    if (state.justEvaluated) reset();
    if (state.current === null) resumeLastNumber();

    if (state.current === null) {
      state.current = state.signed ? '-0.' : '0.';
      state.signed = false;
      return;
    }
    if (state.current.indexOf('.') === -1) {
      state.current += '.';
    }
  }

  function inputOperator(operator) {
    if (state.error) return;
    if (state.justEvaluated) state.justEvaluated = false;

    if (state.current !== null && !commitCurrent()) return;

    if (state.signed) {
      const lastSigned = state.tokens[state.tokens.length - 1];
      if (lastSigned && lastSigned.type === 'operator' && operator !== '-') {
        state.tokens[state.tokens.length - 1] = operatorToken(operator);
      }
      state.signed = false;
      return;
    }

    if (!state.tokens.length) {
      if (operator === '-') {
        state.signed = true;
      } else {
        setError(ERROR.FIRST);
      }
      return;
    }

    const last = state.tokens[state.tokens.length - 1];
    if (last.type === 'operator') {
      // A minus after an operator starts a negative operand; other operators replace it.
      if (operator === '-' && last.value !== '-') {
        state.signed = true;
      } else {
        state.tokens[state.tokens.length - 1] = operatorToken(operator);
      }
    } else {
      state.tokens.push(operatorToken(operator));
    }
  }

  function inputPercent() {
    if (state.error) return;
    if (state.justEvaluated) state.justEvaluated = false;
    if (state.current === null && state.signed) {
      state.signed = false;
      return;
    }

    const sequence = getSequence();
    if (!sequence.length) {
      setError(ERROR.FIRST);
      return;
    }

    const numberIndex = sequence.length - 1;
    const target = sequence[numberIndex];
    if (target.type !== 'number') {
      setError(ERROR.INVALID);
      return;
    }

    const value = Number(target.value);
    const previous = sequence[numberIndex - 1];
    let percentage = value / 100;

    // For + and -, a percentage refers to the value on the left of that operator.
    if (previous && previous.type === 'operator' && (previous.value === '+' || previous.value === '-')) {
      const prefix = sequence.slice(0, numberIndex - 1);
      if (prefix.length) {
        try {
          percentage = (evaluateTokens(prefix) * value) / 100;
        } catch (error) {
          // Fall back to the simple "divide by 100" behaviour.
        }
      }
    }

    const normalized = normalizeNumberString(String(roundValue(percentage)));
    if (normalized === null) {
      setError(ERROR.INVALID);
      return;
    }

    if (state.current !== null) {
      state.current = normalized;
    } else {
      state.tokens[state.tokens.length - 1] = numberToken(normalized);
    }
  }

  function inputSign() {
    if (state.error) return;
    if (state.justEvaluated) state.justEvaluated = false;

    if (state.current !== null) {
      state.current = flipSign(state.current);
      return;
    }

    const last = state.tokens[state.tokens.length - 1];
    if (last && last.type === 'number') {
      state.tokens.pop();
      state.current = flipSign(last.value);
      return;
    }

    state.signed = !state.signed;
  }

  function inputDelete() {
    if (state.error) {
      state.error = null;
      return;
    }

    if (state.current !== null) {
      const next = state.current.slice(0, -1);
      state.current = next === '' || next === '-' ? null : next;
      state.justEvaluated = false;
      return;
    }

    if (state.signed) {
      state.signed = false;
      state.justEvaluated = false;
      return;
    }

    if (state.tokens.length) {
      const index = state.tokens.length - 1;
      const last = state.tokens[index];

      if (last.type === 'operator') {
        state.tokens.pop();
      } else {
        const next = last.value.slice(0, -1);
        state.tokens.pop();
        if (next !== '' && next !== '-') state.current = next;
      }
      state.justEvaluated = false;
    }
  }

  function inputEquals() {
    if (state.error) return;
    if (state.signed) {
      setError(ERROR.FIRST);
      return;
    }

    const sequence = getSequence();
    if (!sequence.length) {
      setError(ERROR.FIRST);
      return;
    }
    if (sequence[sequence.length - 1].type === 'operator') {
      setError(ERROR.COMPLETE);
      return;
    }

    try {
      const normalized = normalizeNumberString(String(roundValue(evaluateTokens(sequence))));
      if (normalized === null) throw new Error(ERROR.OVERFLOW);

      state.tokens = [numberToken(normalized)];
      state.current = null;
      state.signed = false;
      state.justEvaluated = true;
      state.error = null;
    } catch (error) {
      const known = [ERROR.DIVIDE, ERROR.OVERFLOW, ERROR.INVALID];
      setError(known.indexOf(error.message) !== -1 ? error.message : ERROR.INVALID);
    }
  }

  function performAction(action, value) {
    switch (action) {
      case 'digit': inputDigit(value); break;
      case 'decimal': inputDecimal(); break;
      case 'operator': inputOperator(value); break;
      case 'percent': inputPercent(); break;
      case 'sign': inputSign(); break;
      case 'delete': inputDelete(); break;
      case 'clear': reset(); break;
      case 'equals': inputEquals(); break;
      default: return;
    }
    render();
  }

  /* ---------- Events ---------- */

  keypad.addEventListener('click', function (event) {
    const button = event.target.closest('button');
    if (!button || !keypad.contains(button)) return;
    performAction(button.dataset.action, button.dataset.value);
  });

  function findButton(selector) {
    return keypad.querySelector(selector);
  }

  function flashButton(button) {
    if (!button) return;
    button.classList.add('is-pressed');
    global.setTimeout(function () {
      button.classList.remove('is-pressed');
    }, 130);
  }

  document.addEventListener('keydown', function (event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;

    const target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;

    const key = event.key;
    let handled = true;
    let button = null;

    if (/^[0-9]$/.test(key)) {
      performAction('digit', key);
      button = findButton('[data-value="' + key + '"][data-action="digit"]');
    } else if (key === '+' || key === '-' || key === '\u2212') {
      performAction('operator', key === '\u2212' ? '-' : key);
      button = findButton('[data-action="operator"][data-value="' + (key === '\u2212' ? '-' : key) + '"]');
    } else if (key === '*' || key === 'x' || key === 'X') {
      performAction('operator', '*');
      button = findButton('[data-action="operator"][data-value="*"]');
    } else if (key === '/') {
      performAction('operator', '/');
      button = findButton('[data-action="operator"][data-value="/"]');
    } else if (key === '.' || key === ',') {
      performAction('decimal');
      button = findButton('[data-action="decimal"]');
    } else if (key === '%') {
      performAction('percent');
      button = findButton('[data-action="percent"]');
    } else if (key === 'Enter' || key === '=') {
      performAction('equals');
      button = findButton('[data-action="equals"]');
    } else if (key === 'Backspace' || key === 'Delete') {
      performAction('delete');
      button = findButton('[data-action="delete"]');
    } else if (key === 'Escape') {
      performAction('clear');
      button = findButton('[data-action="clear"]');
    } else {
      handled = false;
    }

    if (handled) {
      event.preventDefault();
      flashButton(button);
    }
  });

  render();
})(typeof globalThis !== 'undefined' ? globalThis : window);
