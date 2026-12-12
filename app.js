(() => {
  const expressionEl = document.getElementById('expression-display');
  const resultEl = document.getElementById('result-display');
  const keypadEl = document.querySelector('.keypad');
  const historyDrawer = document.getElementById('history-drawer');
  const historyListEl = document.getElementById('history-list');
  const historyToggleBtn = document.getElementById('history-toggle-btn');
  const closeHistoryBtn = document.getElementById('close-history-btn');
  const clearHistoryBtn = document.getElementById('clear-history-btn');
  const installBtn = document.getElementById('install-btn');
  const offlineBadge = document.getElementById('offline-badge');

  let currentInput = '0';
  let previousValue = null;
  let operator = null;
  let shouldResetScreen = false;
  let history = JSON.parse(localStorage.getItem('calc_history') || '[]');
  let deferredPrompt = null;

  const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

  function formatNumber(numStr) {
    if (numStr === '오류') return '오류';
    const [intPart, decPart] = numStr.split('.');
    const formattedInt = Number(intPart).toLocaleString('ko-KR');
    return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  }

  function updateDisplay() {
    resultEl.textContent = formatNumber(currentInput);
    if (previousValue !== null && operator) {
      expressionEl.textContent = `${formatNumber(String(previousValue))} ${opSymbols[operator]}`;
    } else {
      expressionEl.textContent = '';
    }
  }

  function appendDigit(digit) {
    if (currentInput === '오류') currentInput = '0';
    if (shouldResetScreen) {
      currentInput = digit === '.' ? '0.' : digit;
      shouldResetScreen = false;
      updateDisplay();
      return;
    }
    if (digit === '.') {
      if (currentInput.includes('.')) return;
      currentInput += '.';
    } else {
      if (currentInput.replace('-', '').replace('.', '').length >= 14) return;
      currentInput = currentInput === '0' ? digit : currentInput + digit;
    }
    updateDisplay();
  }

  function compute(a, b, op) {
    const x = parseFloat(a);
    const y = parseFloat(b);
    let res = 0;
    switch (op) {
      case '+': res = x + y; break;
      case '-': res = x - y; break;
      case '*': res = x * y; break;
      case '/':
        if (y === 0) return '오류';
        res = x / y;
        break;
      default: return b;
    }
    // 부동소수점 오차 보정
    return String(Math.round((res + Number.EPSILON) * 1e10) / 1e10);
  }

  function chooseOperator(nextOp) {
    if (currentInput === '오류') return;
    if (operator && !shouldResetScreen) {
      const calculated = compute(previousValue, currentInput, operator);
      currentInput = calculated;
      previousValue = calculated === '오류' ? null : calculated;
    } else {
      previousValue = currentInput;
    }
    operator = nextOp;
    shouldResetScreen = true;
    updateDisplay();
  }

  function evaluate() {
    if (!operator || previousValue === null || shouldResetScreen) return;
    const expText = `${formatNumber(String(previousValue))} ${opSymbols[operator]} ${formatNumber(currentInput)} =`;
    const result = compute(previousValue, currentInput, operator);

    expressionEl.textContent = expText;
    currentInput = result;
    resultEl.textContent = formatNumber(result);

    if (result !== '오류') {
      addHistory(expText, formatNumber(result), result);
    }

    previousValue = null;
    operator = null;
    shouldResetScreen = true;
  }

  function clearAll() {
    currentInput = '0';
    previousValue = null;
    operator = null;
    shouldResetScreen = false;
    updateDisplay();
  }

  function backspace() {
    if (shouldResetScreen || currentInput === '오류') {
      currentInput = '0';
      shouldResetScreen = false;
      updateDisplay();
      return;
    }
    if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith('-'))) {
      currentInput = '0';
    } else {
      currentInput = currentInput.slice(0, -1);
    }
    updateDisplay();
  }

  function toggleSign() {
    if (currentInput === '0' || currentInput === '오류') return;
    currentInput = currentInput.startsWith('-') ? currentInput.slice(1) : '-' + currentInput;
    updateDisplay();
  }

  function percent() {
    if (currentInput === '오류') return;
    const val = parseFloat(currentInput) / 100;
    currentInput = String(Math.round((val + Number.EPSILON) * 1e10) / 1e10);
    updateDisplay();
  }

  function addHistory(expression, formattedResult, rawResult) {
    history.unshift({ expression, formattedResult, rawResult });
    if (history.length > 30) history.pop();
    localStorage.setItem('calc_history', JSON.stringify(history));
    renderHistory();
  }

  function renderHistory() {
    if (history.length === 0) {
      historyListEl.innerHTML = '<li class="empty-history">기록이 없습니다.</li>';
      return;
    }
    historyListEl.innerHTML = history
      .map(
        (item, idx) => `
        <li class="history-item" data-idx="${idx}">
          <div class="hist-exp">${item.expression}</div>
          <div class="hist-res">${item.formattedResult}</div>
        </li>`
      )
      .join('');
  }

  // Keypad click events
  keypadEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;

    const { value, action } = btn.dataset;
    if (value !== undefined) {
      if (['+', '-', '*', '/'].includes(value)) {
        chooseOperator(value);
      } else {
        appendDigit(value);
      }
      return;
    }

    switch (action) {
      case 'clear': clearAll(); break;
      case 'backspace': backspace(); break;
      case 'percent': percent(); break;
      case 'negate': toggleSign(); break;
      case 'equals': evaluate(); break;
    }
  });

  // Keyboard support
  window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendDigit(e.key);
    else if (e.key === '.') appendDigit('.');
    else if (['+', '-', '*', '/'].includes(e.key)) chooseOperator(e.key);
    else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); evaluate(); }
    else if (e.key === 'Backspace') backspace();
    else if (e.key === 'Escape') clearAll();
    else if (e.key === '%') percent();
  });

  // History drawer controls
  historyToggleBtn.addEventListener('click', () => {
    renderHistory();
    historyDrawer.classList.remove('hidden');
  });

  closeHistoryBtn.addEventListener('click', () => {
    historyDrawer.classList.add('hidden');
  });

  clearHistoryBtn.addEventListener('click', () => {
    history = [];
    localStorage.removeItem('calc_history');
    renderHistory();
  });

  historyListEl.addEventListener('click', (e) => {
    const itemEl = e.target.closest('.history-item');
    if (!itemEl) return;
    const idx = Number(itemEl.dataset.idx);
    currentInput = history[idx].rawResult;
    shouldResetScreen = true;
    historyDrawer.classList.add('hidden');
    updateDisplay();
  });

  // Offline status indicator
  function updateOnlineStatus() {
    if (navigator.onLine) {
      offlineBadge.classList.add('hidden');
    } else {
      offlineBadge.classList.remove('hidden');
    }
  }
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();

  // PWA Install Prompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installBtn.classList.remove('hidden');
  });

  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installBtn.classList.add('hidden');
  });

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('Service Worker 등록 실패:', err);
      });
    });
  }

  updateDisplay();
})();
