import React, { useState } from 'react';
import type { SettingsState } from '../types';

interface CalculatorProps {
    settings: SettingsState;
}

const Calculator: React.FC<CalculatorProps> = ({ settings }) => {
    const [display, setDisplay] = useState('0');
    const [operand, setOperand] = useState<number | null>(null);
    const [operator, setOperator] = useState<string | null>(null);
    const [waitingForOperand, setWaitingForOperand] = useState(true);

    const inputDigit = (digit: string) => {
        if (waitingForOperand) {
            setDisplay(digit);
            setWaitingForOperand(false);
        } else {
            setDisplay(display === '0' ? digit : display + digit);
        }
    };

    const inputDecimal = () => {
        if (waitingForOperand) {
            setDisplay('0.');
            setWaitingForOperand(false);
        } else if (!display.includes('.')) {
            setDisplay(display + '.');
        }
    };

    const performOperation = (nextOperator: string) => {
        const inputValue = parseFloat(display);
        if (operand === null) {
            setOperand(inputValue);
        } else if (operator) {
            const result = calculate(operand, inputValue, operator);
            setOperand(result);
            setDisplay(String(result));
        }
        setWaitingForOperand(true);
        setOperator(nextOperator);
    };

    const calculate = (left: number, right: number, op: string): number => {
        switch (op) {
            case '+': return left + right;
            case '-': return left - right;
            case '*': return left * right;
            case '/': return left / right;
            default: return right;
        }
    };

    const handleEquals = () => {
        const inputValue = parseFloat(display);
        if (operand !== null && operator) {
            const result = calculate(operand, inputValue, operator);
            setOperand(null);
            setOperator(null);
            setDisplay(String(result));
            setWaitingForOperand(true);
        }
    };

    const clearAll = () => {
        setDisplay('0');
        setOperand(null);
        setOperator(null);
        setWaitingForOperand(true);
    };

    const buttons = [
        '7', '8', '9', '/',
        '4', '5', '6', '*',
        '1', '2', '3', '-',
        'C', '0', '.', '+',
    ];

    const handleClick = (value: string) => {
        if (/\d/.test(value)) {
            inputDigit(value);
        } else if (value === '.') {
            inputDecimal();
        } else if (value === 'C') {
            clearAll();
        } else if (['+', '-', '*', '/'].includes(value)) {
            performOperation(value);
        }
    };

    const isClassic = settings?.theme === 'classic';
    const classicButton = 'bg-[#C0C0C0] border-2 border-t-white border-l-white border-b-gray-800 border-r-gray-800 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white text-black text-2xl focus:outline-none';
    const modernButton = 'bg-gray-600 text-white text-2xl rounded-md hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500';

    return (
        <div className={`w-full h-full flex flex-col p-2 ${isClassic ? 'bg-[#C0C0C0]' : 'bg-gray-800'}`}>
            <div className={`text-right text-4xl p-4 font-mono mb-2 overflow-x-auto ${isClassic ? 'bg-white text-black border-2 border-t-gray-800 border-l-gray-800 border-b-white border-r-white' : 'bg-gray-900 text-white rounded-t-md'}`}>
                {display}
            </div>
            <div className="grid grid-cols-4 gap-2 flex-grow">
                {buttons.map(btn => (
                    <button key={btn} onClick={() => handleClick(btn)} className={isClassic ? classicButton : modernButton}>
                        {btn}
                    </button>
                ))}
                <button onClick={handleEquals} className={`col-span-4 ${isClassic ? classicButton : 'bg-blue-600 text-white text-2xl rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500'}`}>
                    =
                </button>
            </div>
        </div>
    );
};

export default Calculator;