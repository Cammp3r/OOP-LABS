const CHANNEL_NAME = 'lab6-object-channel';
const VECTOR_KEY = 'lab6-vector';
const channel = new BroadcastChannel(CHANNEL_NAME);

const resultStatus = document.getElementById('result-status');
const vectorElement = document.getElementById('sorted-vector');

channel.addEventListener('message', (event) => {
    if (event.data.type === 'vector-generated') {
        readClipboardAndSort(event.data.vector);
    }
    if (event.data.type === 'manager-closing') {
        channel.close();
        window.close();
    }
});

window.addEventListener('beforeunload', () => {
    channel.close();
});

function sortAndDisplay(vector, prefix = '') {
    const sorted = [...vector].sort((a, b) => a - b);
    renderVector(sorted);
    resultStatus.textContent =
        `${prefix ? `${prefix} ` : ''}Отримано ${vector.length} чисел. Вектор відсортовано за зростанням.`;
    channel.postMessage({ type: 'vector-sorted', vector: sorted });
}

async function readClipboardAndSort(fallbackVector) {
    let vector = fallbackVector;
    let statusPrefix = '';

    try {
        const text = await navigator.clipboard.readText();
        const clipboardVector = text
            .split('\n')
            .map((value) => Number(value.trim()))
            .filter(Number.isFinite);
        if (clipboardVector.length) {
            vector = clipboardVector;
            statusPrefix = 'Дані успішно зчитано з буфера обміну.';
        }
    } catch {
        statusPrefix =
            'Браузер не дозволив пряме читання буфера; використано передані дані.';
    }

    sortAndDisplay(vector, statusPrefix);
}

function renderVector(vector) {
    vectorElement.replaceChildren();
    vector.forEach((value) => {
        const cell = document.createElement('span');
        cell.textContent = value.toFixed(3);
        vectorElement.appendChild(cell);
    });
}

const savedText = localStorage.getItem(VECTOR_KEY);
if (savedText) {
    const vector = savedText
        .split('\n')
        .map((value) => Number(value))
        .filter(Number.isFinite);
    if (vector.length) {
        sortAndDisplay(vector);
    }
}

channel.postMessage({ type: 'object3-ready' });
