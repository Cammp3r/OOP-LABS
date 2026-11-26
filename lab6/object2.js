const CHANNEL_NAME = 'lab6-object-channel';
const VECTOR_KEY = 'lab6-vector';
const channel = new BroadcastChannel(CHANNEL_NAME);

const parametersElement = document.getElementById('parameters');
const vectorElement = document.getElementById('vector');
const clipboardStatus = document.getElementById('clipboard-status');

channel.addEventListener('message', (event) => {
    if (event.data.type === 'generate-request') {
        generateAndSend(event.data.parameters);
    }
    if (event.data.type === 'manager-closing') {
        channel.close();
        window.close();
    }
});

window.addEventListener('beforeunload', () => {
    channel.close();
});

async function generateAndSend({ n, min, max }) {
    const vector = [];
    for (let i = 0; i < n; i++) {
        const value = min + Math.random() * (max - min);
        vector.push(Number(value.toFixed(3)));
    }

    parametersElement.textContent =
        `n = ${n}; діапазон: [${min}, ${max}]`;
    renderVector(vector);

    const text = vector.join('\n');
    localStorage.setItem(VECTOR_KEY, text);

    try {
        await navigator.clipboard.writeText(text);
        clipboardStatus.textContent =
            'Вектор записано в буфер обміну.';
    } catch {
        clipboardStatus.textContent =
            'Вектор збережено в локальному буфері браузера.';
    }

    channel.postMessage({
        type: 'vector-generated',
        vector
    });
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
    const savedVector = savedText
        .split('\n')
        .map((value) => Number(value))
        .filter(Number.isFinite);
    if (savedVector.length) {
        parametersElement.textContent =
            `Попередній вектор збережено: ${savedVector.length} елементів`;
        renderVector(savedVector);
    }
}

channel.postMessage({ type: 'object2-ready' });
