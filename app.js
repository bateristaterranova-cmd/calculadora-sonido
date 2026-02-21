import {
    SpeedOfSoundCalculator,
    DelayDistanceCalculator,
    PhaseAlignmentCalculator
} from './calculators.js';

class AudioPhysicsApp {
    constructor() {
        this.calculators = [
            new SpeedOfSoundCalculator(),
            new DelayDistanceCalculator(),
            new PhaseAlignmentCalculator()
        ];
        this.container = document.getElementById('calculators-container');
        this.init();
    }

    init() {
        this.renderCalculators();
        this.registerServiceWorker();
        this.listenToNetworkStatus();
    }

    renderCalculators() {
        this.container.innerHTML = '';
        this.calculators.forEach(calc => {
            const card = this.createCardElement(calc);
            this.container.appendChild(card);
        });
        // Trigger initial calculation
        this.updateAllCalculations();
    }

    createCardElement(calc) {
        const card = document.createElement('article');
        card.className = 'calc-card';
        card.dataset.id = calc.id;

        const header = document.createElement('div');
        header.className = 'card-header';
        header.innerHTML = `
            <h2>${calc.title}</h2>
            <p>${calc.description}</p>
        `;

        const inputsContainer = document.createElement('div');
        inputsContainer.className = 'inputs-container';
        inputsContainer.style.display = 'flex';
        inputsContainer.style.flexDirection = 'column';
        inputsContainer.style.gap = '12px';

        calc.inputs.forEach(inputDef => {
            const group = document.createElement('div');
            group.className = 'input-group';
            group.innerHTML = `
                <label for="${inputDef.id}">${inputDef.label}</label>
                <div class="input-wrapper">
                    <input type="${inputDef.type}" id="${inputDef.id}" value="${inputDef.default}" step="${inputDef.step}">
                    <span class="input-suffix">${inputDef.suffix}</span>
                </div>
            `;

            const inputEl = group.querySelector('input');
            inputEl.addEventListener('input', () => this.updateAllCalculations());

            inputsContainer.appendChild(group);
        });

        const resultContainer = document.createElement('div');
        resultContainer.className = 'result-display';
        resultContainer.innerHTML = `
            <span class="result-label">Cargando...</span>
            <div class="result-value">
                <span class="val">---</span>
                <span class="result-unit"></span>
            </div>
            <div class="result-extra"></div>
        `;

        card.appendChild(header);
        card.appendChild(inputsContainer);
        card.appendChild(resultContainer);

        return card;
    }

    updateAllCalculations() {
        // Collect all input values globally
        const globalValues = {};
        this.calculators.forEach(c => {
            const cardEl = this.container.querySelector(`.calc-card[data-id="${c.id}"]`);
            if (cardEl) {
                c.inputs.forEach(inputDef => {
                    const el = cardEl.querySelector(`#${inputDef.id}`);
                    if (el) {
                        globalValues[inputDef.id] = el.value;
                    }
                });
            }
        });

        // Update all calculators
        this.calculators.forEach(calc => {
            const cardEl = this.container.querySelector(`.calc-card[data-id="${calc.id}"]`);
            if (!cardEl) return;

            const result = calc.calculate(globalValues);

            // Update DOM
            const labelEl = cardEl.querySelector('.result-label');
            const valEl = cardEl.querySelector('.result-value .val');
            const unitEl = cardEl.querySelector('.result-unit');
            const extraEl = cardEl.querySelector('.result-extra');

            labelEl.textContent = result.label;
            valEl.textContent = result.value;
            unitEl.textContent = result.unit;

            if (result.htmlExtra) {
                extraEl.innerHTML = result.htmlExtra;
            } else {
                extraEl.innerHTML = '';
            }
        });
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register('./sw.js')
                    .then(reg => console.log('SW Registered!', reg))
                    .catch(err => console.error('SW Registration failed:', err));
            });
        }
    }

    listenToNetworkStatus() {
        const statusEl = document.getElementById('network-status');

        const updateStatus = () => {
            if (navigator.onLine) {
                statusEl.textContent = 'Online';
                statusEl.className = 'online';
            } else {
                statusEl.textContent = 'Offline';
                statusEl.className = 'offline';
            }
        };

        window.addEventListener('online', updateStatus);
        window.addEventListener('offline', updateStatus);
        updateStatus(); // Set initial
    }
}

// Start App
document.addEventListener('DOMContentLoaded', () => {
    new AudioPhysicsApp();
});
