let currentInput = '0';
let expression = '';
let memory = 0;
let history = [];
const MAX_HISTORY = 5;

const resultDisplay = document.getElementById('result');
const expressionDisplay = document.getElementById('expression');
const memoryDisplay = document.getElementById('memoryValue');
const historyList = document.getElementById('historyList');

updateDisplay();
updateMemoryDisplay();

function appendNumber(num) {
    if (currentInput === '0' && num !== '.') {
        currentInput = num;
    } else if (num === '.' && currentInput.includes('.')) {
        return;
    } else {
        currentInput += num;
    }
    updateDisplay();
}

function appendOperator(operator) {
    if (expression && currentInput !== '0') {
        calculate();
    }
    
    if (currentInput !== '') {
        expression = currentInput + ' ' + operator + ' ';
        currentInput = '0';
        updateDisplay();
    }
}

function calculate() {
    if (!expression || currentInput === '') return;
    
    const fullExpression = expression + currentInput;
    
    try {
        const sanitizedExpression = fullExpression
            .replace(/×/g, '*')
            .replace(/÷/g, '/');
        
        if (sanitizedExpression.includes('/0') && !sanitizedExpression.includes('/0.')) {
            throw new Error('Division by zero');
        }
        
        const result = eval(sanitizedExpression);
        
        if (!isFinite(result)) {
            throw new Error('Invalid calculation');
        }
        
        const roundedResult = Math.round(result * 100000000) / 100000000;
        
        addToHistory(fullExpression, roundedResult);
        
        expression = '';
        currentInput = roundedResult.toString();
        updateDisplay();
        
    } catch (error) {
        if (error.message === 'Division by zero') {
            showError('Error: Tidak bisa membagi dengan nol');
        } else {
            showError('Error: Perhitungan tidak valid');
        }
    }
}

function clearAll() {
    currentInput = '0';
    expression = '';
    updateDisplay();
}

function clearEntry() {
    currentInput = '0';
    updateDisplay();
}

function deleteDigit() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

function memoryAdd() {
    const value = parseFloat(currentInput);
    if (!isNaN(value)) {
        memory += value;
        updateMemoryDisplay();
        showMemoryNotification('Memory +');
    }
}

function memorySubtract() {
    const value = parseFloat(currentInput);
    if (!isNaN(value)) {
        memory -= value;
        updateMemoryDisplay();
        showMemoryNotification('Memory -');
    }
}

function memoryRecall() {
    currentInput = memory.toString();
    updateDisplay();
    showMemoryNotification('Memory Recalled');
}

function memoryClear() {
    memory = 0;
    updateMemoryDisplay();
    showMemoryNotification('Memory Cleared');
}

function addToHistory(expr, result) {
    const historyItem = {
        expression: expr,
        result: result,
        timestamp: new Date()
    };
    
    history.unshift(historyItem);
    
    if (history.length > MAX_HISTORY) {
        history.pop();
    }
    
    updateHistoryDisplay();
}

function clearHistory() {
    history = [];
    updateHistoryDisplay();
}

function useHistoryItem(result) {
    currentInput = result.toString();
    expression = '';
    updateDisplay();
}

function updateDisplay() {
    resultDisplay.textContent = currentInput;
    expressionDisplay.textContent = expression;
}

function updateMemoryDisplay() {
    memoryDisplay.textContent = memory.toFixed(2);
}

function updateHistoryDisplay() {
    if (history.length === 0) {
        historyList.innerHTML = '<p class="text-muted text-center">Belum ada perhitungan</p>';
        return;
    }
    
    historyList.innerHTML = history.map(item => `
        <div class="history-item" onclick="useHistoryItem(${item.result})">
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">= ${item.result}</div>
        </div>
    `).join('');
}

function showError(message) {
    const originalInput = currentInput;
    currentInput = message;
    updateDisplay();
    
    setTimeout(() => {
        currentInput = '0';
        expression = '';
        updateDisplay();
    }, 2000);
}

function showMemoryNotification(message) {
    const originalValue = memoryDisplay.textContent;
    memoryDisplay.textContent = message;
    
    setTimeout(() => {
        memoryDisplay.textContent = memory.toFixed(2);
    }, 1000);
}

document.addEventListener('keydown', (e) => {
    e.preventDefault();
    
    if (e.key >= '0' && e.key <= '9') {
        appendNumber(e.key);
    }
    
    if (e.key === '.' || e.key === ',') {
        appendNumber('.');
    }
    
    if (e.key === '+') appendOperator('+');
    if (e.key === '-') appendOperator('-');
    if (e.key === '*' || e.key === 'x') appendOperator('*');
    if (e.key === '/' || e.key === ':') appendOperator('/');
    
    if (e.key === 'Enter' || e.key === '=') {
        calculate();
    }
    
    if (e.key === 'Escape') {
        clearAll();
    }
    
    if (e.key === 'Backspace') {
        deleteDigit();
    }
});

document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', function() {
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 100);
    });
});