/**
 * Calculator Application
 * A fully functional calculator with keyboard support
 */

class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
    }

    /**
     * Clear all calculator state
     */
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    /**
     * Delete the last digit from current operand
     */
    delete() {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }
        if (this.currentOperand.length === 1 || 
            (this.currentOperand.length === 2 && this.currentOperand.startsWith('-'))) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    /**
     * Append a number to the current operand
     * @param {string} number - The number to append
     */
    appendNumber(number) {
        // Handle error state
        if (this.currentOperand === 'Error') {
            this.currentOperand = number;
            return;
        }

        // Reset screen after calculation
        if (this.shouldResetScreen) {
            this.currentOperand = number;
            this.shouldResetScreen = false;
            return;
        }

        // Prevent multiple decimal points
        if (number === '.' && this.currentOperand.includes('.')) return;

        // Replace initial zero unless adding decimal
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            // Limit input length to prevent overflow
            if (this.currentOperand.length < 15) {
                this.currentOperand += number;
            }
        }
    }

    /**
     * Choose an operation to perform
     * @param {string} operation - The operation symbol
     */
    chooseOperation(operation) {
        if (this.currentOperand === 'Error') {
            this.clear();
            return;
        }

        // If there's a previous operation pending, compute it first
        if (this.previousOperand !== '') {
            this.compute();
            if (this.currentOperand === 'Error') return;
        }

        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '0';
        this.shouldResetScreen = false;
    }

    /**
     * Perform the calculation
     */
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        // Don't compute if values are invalid
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.previousOperand = '';
                    this.operation = undefined;
                    this.shouldResetScreen = true;
                    return;
                }
                computation = prev / current;
                break;
            case '%':
                computation = prev % current;
                break;
            default:
                return;
        }

        // Handle very large or very small numbers
        if (!isFinite(computation)) {
            this.currentOperand = 'Error';
        } else {
            // Round to avoid floating point precision issues
            this.currentOperand = this.roundResult(computation);
        }

        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    /**
     * Round the result to avoid floating point issues
     * @param {number} number - The number to round
     * @returns {string} - The rounded number as a string
     */
    roundResult(number) {
        // Handle very large numbers with scientific notation
        if (Math.abs(number) >= 1e15) {
            return number.toExponential(5);
        }
        
        // Round to 10 decimal places to avoid floating point errors
        const rounded = Math.round(number * 1e10) / 1e10;
        return rounded.toString();
    }

    /**
     * Format number for display with thousand separators
     * @param {string} number - The number string to format
     * @returns {string} - The formatted number
     */
    getDisplayNumber(number) {
        if (number === 'Error') return 'Error';
        
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', {
                maximumFractionDigits: 0
            });
        }

        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    /**
     * Get the display symbol for an operation
     * @param {string} operation - The operation
     * @returns {string} - The display symbol
     */
    getOperationSymbol(operation) {
        const symbols = {
            '+': '+',
            '-': '−',
            '*': '×',
            '/': '÷',
            '%': '%'
        };
        return symbols[operation] || operation;
    }

    /**
     * Update the display elements
     */
    updateDisplay() {
        this.currentOperandElement.textContent = this.getDisplayNumber(this.currentOperand);
        
        if (this.operation != null) {
            this.previousOperandElement.textContent = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.getOperationSymbol(this.operation)}`;
        } else {
            this.previousOperandElement.textContent = '';
        }

        // Add error class if needed
        const display = document.querySelector('.display');
        if (this.currentOperand === 'Error') {
            display.classList.add('error');
        } else {
            display.classList.remove('error');
        }
    }
}

// Initialize calculator
const previousOperandElement = document.getElementById('previousOperand');
const currentOperandElement = document.getElementById('currentOperand');
const calculator = new Calculator(previousOperandElement, currentOperandElement);

// Button click handlers
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', () => {
        const action = button.dataset.action;
        const value = button.dataset.value;

        // Add pressed animation
        button.classList.add('pressed');
        setTimeout(() => button.classList.remove('pressed'), 100);

        handleAction(action, value);
    });
});

/**
 * Handle calculator actions
 * @param {string} action - The action type
 * @param {string} value - The value associated with the action
 */
function handleAction(action, value) {
    switch (action) {
        case 'number':
            calculator.appendNumber(value);
            break;
        case 'decimal':
            calculator.appendNumber('.');
            break;
        case 'operator':
            calculator.chooseOperation(value);
            break;
        case 'equals':
            calculator.compute();
            break;
        case 'clear':
            calculator.clear();
            break;
        case 'delete':
            calculator.delete();
            break;
    }
    calculator.updateDisplay();
}

/**
 * Simulate button press for visual feedback
 * @param {string} selector - CSS selector for the button
 */
function simulateButtonPress(selector) {
    const button = document.querySelector(selector);
    if (button) {
        button.classList.add('pressed');
        button.focus();
        setTimeout(() => button.classList.remove('pressed'), 100);
    }
}

// Keyboard support
document.addEventListener('keydown', (event) => {
    // Prevent default for calculator keys
    if (event.key.match(/[0-9]/) || 
        ['+', '-', '*', '/', '%', '.', 'Enter', 'Backspace', 'Escape', '='].includes(event.key)) {
        event.preventDefault();
    }

    // Number keys
    if (event.key >= '0' && event.key <= '9') {
        simulateButtonPress(`[data-value="${event.key}"]`);
        handleAction('number', event.key);
    }

    // Decimal point
    if (event.key === '.') {
        simulateButtonPress('[data-action="decimal"]');
        handleAction('decimal', '.');
    }

    // Operators
    if (event.key === '+') {
        simulateButtonPress('[data-value="+"]');
        handleAction('operator', '+');
    }
    if (event.key === '-') {
        simulateButtonPress('[data-value="-"]');
        handleAction('operator', '-');
    }
    if (event.key === '*') {
        simulateButtonPress('[data-value="*"]');
        handleAction('operator', '*');
    }
    if (event.key === '/') {
        simulateButtonPress('[data-value="/"]');
        handleAction('operator', '/');
    }
    if (event.key === '%') {
        simulateButtonPress('[data-value="%"]');
        handleAction('operator', '%');
    }

    // Equals (Enter or =)
    if (event.key === 'Enter' || event.key === '=') {
        simulateButtonPress('[data-action="equals"]');
        handleAction('equals');
    }

    // Delete (Backspace)
    if (event.key === 'Backspace') {
        simulateButtonPress('[data-action="delete"]');
        handleAction('delete');
    }

    // Clear (Escape)
    if (event.key === 'Escape') {
        simulateButtonPress('[data-action="clear"]');
        handleAction('clear');
    }
});

// Initialize display
calculator.updateDisplay();
