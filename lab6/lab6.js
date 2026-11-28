const CHANNEL_NAME = 'lab6-object-channel';
const channel = new BroadcastChannel(CHANNEL_NAME);

const dialog = document.getElementById('parameters-dialog');
const form = document.getElementById('parameters-form');
const status = document.getElementById('status');
const retryObject2 = document.getElementById('retry-object2');
const retryObject3 = document.getElementById('retry-object3');

let object2Window = null;
let object3Window = null;
let object2Ready = false;
let object3Ready = false;
let pendingParameters = null;
let pendingVector = null;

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
        object2Ready = true;
        sendParametersWhenReady();
    }
    if (event.data.type === 'object3-ready') {
        object3Ready = true;
        sendVectorWhenReady();
    }
    if (event.data.type === 'vector-generated') {
        pendingVector = event.data.vector;
        sendVectorWhenReady();
    }
    if (event.data.type === 'vector-sorted') {
        status.textContent = 'Роботу завершено: Object3 відобразив відсортований вектор.';
    }
});

function startSystem(parameters) {
    pendingParameters = parameters;
    pendingVector = null;
    openObject2();
    openObject3();
    positionWindows();
    sendParametersWhenReady();
}

retryObject2.addEventListener('click', () => {
    openObject2();
    positionWindows();
    sendParametersWhenReady();
});

retryObject3.addEventListener('click', () => {
    openObject3();
    positionWindows();
    sendVectorWhenReady();
});

function openObject2() {
    if (!object2Window || object2Window.closed) {
        object2Ready = false;
    }
    object2Window = openWindow('object2.html', 'lab6-object2', object2Window);
    retryObject2.hidden = Boolean(object2Window);
}

function openObject3() {
    if (!object3Window || object3Window.closed) {
        object3Ready = false;
    }
    object3Window = openWindow('object3.html', 'lab6-object3', object3Window);
    retryObject3.hidden = Boolean(object3Window);
}

function sendParametersWhenReady() {
    if (!pendingParameters) {
        return;
    }

    if (!retryObject2.hidden) {
        status.textContent = 'Відкрийте Object2 кнопкою нижче.';
        return;
    }

    if (!object2Ready) {
        status.textContent = 'Очікування готовності Object2...';
        return;
    }

    channel.postMessage({
        type: 'generate-request',
        parameters: pendingParameters
    });
    pendingParameters = null;
    status.textContent = 'Параметри передано Object2.';
}

function sendVectorWhenReady() {
    if (!pendingVector) {
        return;
    }

    if (!object3Window || object3Window.closed) {
        retryObject3.hidden = false;
        status.textContent = 'Вектор створено. Відкрийте Object3 для сортування.';
        return;
    }

    if (!object3Ready) {
        status.textContent = 'Вектор створено. Очікування готовності Object3...';
        return;
    }

    channel.postMessage({ type: 'sort-request', vector: pendingVector });
    pendingVector = null;
    status.textContent = 'Вектор передано Object3 для сортування.';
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
