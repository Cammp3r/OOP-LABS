const CHANNEL_NAME = 'lab6-object-channel';
const channel = new BroadcastChannel(CHANNEL_NAME);

const dialog = document.getElementById('parameters-dialog');
const form = document.getElementById('parameters-form');
const status = document.getElementById('status');

let object2Window = null;
let object3Window = null;

document.getElementById('open-dialog').addEventListener('click', () => {
    dialog.showModal();
});

document.getElementById('cancel').addEventListener('click', () => {
    dialog.close();
});

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const n = Number(document.getElementById('n').value);
    const min = Number(document.getElementById('min').value);
    const max = Number(document.getElementById('max').value);

    if (!Number.isInteger(n) || n < 1 || n > 100) {
        status.textContent = 'n повинно бути цілим числом від 1 до 100.';
        return;
    }
    
    if (!Number.isFinite(min) || !Number.isFinite(max) || min > max || min < -1000 || max > 1000) {
        status.textContent = 'Параметри Min і Max задано некоректно.';
        return;
    }

    dialog.close();
    startSystem({ n, min, max });
});

channel.addEventListener('message', (event) => {
    if (event.data.type === 'object2-ready') {
        status.textContent = 'Object2 готовий.';
    }
    if (event.data.type === 'object3-ready') {
        status.textContent = 'Object2 і Object3 готові до роботи.';
    }
    if (event.data.type === 'vector-generated') {
        status.textContent = 'Object2 створив вектор і передав дані Object3.';
    }
    if (event.data.type === 'vector-sorted') {
        status.textContent = 'Роботу завершено: Object3 відобразив відсортований вектор.';
    }
});

function startSystem(parameters) {
    status.textContent = 'Запуск Object2 та Object3...';

    object2Window = openWindow(
        'object2.html',
        'lab6-object2',
        object2Window
    );
    object3Window = openWindow(
        'object3.html',
        'lab6-object3',
        object3Window
    );

    positionWindows();

    setTimeout(() => {
        channel.postMessage({
            type: 'generate-request',
            parameters
        });
        status.textContent = 'Параметри передано Object2.';
    }, 300);
}

function openWindow(url, name, existingWindow) {
    if (existingWindow && !existingWindow.closed) {
        existingWindow.focus();
        return existingWindow;
    }
    return window.open(url, name, 'width=700,height=520');
}

function positionWindows() {
    if (object2Window) {
        object2Window.moveTo(20, 80);
        object2Window.resizeTo(700, 520);
        object2Window.focus();
    }
    if (object3Window) {
        object3Window.moveTo(740, 80);
        object3Window.resizeTo(700, 520);
        object3Window.focus();
    }
    window.focus();
}

window.addEventListener('beforeunload', () => {
    channel.postMessage({ type: 'manager-closing' });
    channel.close();
    if (object2Window && !object2Window.closed) {
        object2Window.close();
    }
    if (object3Window && !object3Window.closed) {
        object3Window.close();
    }
});
