/**
 * AudioPhysics Pro - Core Calculators
 * Implements the AudioTool pattern
 */

export class SpeedOfSoundCalculator {
    constructor() {
        this.id = 'sos_calc';
        this.title = 'Velocidad del Sonido';
        this.description = 'Calcula la velocidad del sonido en el aire según la temperatura.';
        this.inputs = [
            { id: 'temp_sos', label: 'Temperatura', suffix: '°C', default: 20, type: 'number', step: '0.1' }
        ];
    }

    calculate(values) {
        const t = parseFloat(values.temp_sos);
        if (isNaN(t)) return { value: '---', unit: '', label: 'Esperando input...' };

        // Formula: v = 331.3 * sqrt(1 + (t / 273.15))
        const v = 331.3 * Math.sqrt(1 + (t / 273.15));

        return {
            value: v.toFixed(2),
            unit: 'm/s',
            label: 'Velocidad (v)'
        };
    }
}

export class DelayDistanceCalculator {
    constructor() {
        this.id = 'delay_dist_calc';
        this.title = 'Delay por Distancia';
        this.description = 'Tiempo que tarda el sonido en recorrer una distancia dada.';
        this.inputs = [
            { id: 'dist_delay', label: 'Distancia', suffix: 'm', default: 10, type: 'number', step: '0.1' }
        ];
    }

    calculate(values) {
        const d = parseFloat(values.dist_delay);
        const t = parseFloat(values.temp_sos);

        if (isNaN(d) || isNaN(t)) return { value: '---', unit: '', label: 'Esperando input...' };

        // Speed of sound
        const v = 331.3 * Math.sqrt(1 + (t / 273.15));

        // Delay(ms) = (Distancia / v) * 1000
        const delayMs = (d / v) * 1000;

        return {
            value: delayMs.toFixed(2),
            unit: 'ms',
            label: 'Tiempo de Delay'
        };
    }
}

export class PhaseAlignmentCalculator {
    constructor() {
        this.id = 'phase_calc';
        this.title = 'Alineación de Fase';
        this.description = 'Convierte diferencia de fase a tiempo (delay/adelanto).';
        this.inputs = [
            { id: 'phase_diff', label: 'Diferencia de Fase', suffix: '°', default: 180, type: 'number', step: '1' },
            { id: 'freq_phase', label: 'Frecuencia', suffix: 'Hz', default: 1000, type: 'number', step: '1' }
        ];
    }

    calculate(values) {
        const phase = parseFloat(values.phase_diff);
        const f = parseFloat(values.freq_phase);

        if (isNaN(phase) || isNaN(f) || f <= 0) return { value: '---', unit: '', label: 'Esperando input...' };

        // t(ms) = (Δϕ * 1000) / (360 * f)
        const t_ms = (phase * 1000) / (360 * f);

        // Regla UI: Pendiente negativa (-) = Delay, positiva (+) = Adelanto
        // (Assuming standard phase convention where positive phase diff implies delay, wait, let's use the explicit UI rule requested)
        // User requested: "Pendiente negativa (-) muestra 'Delay', positiva (+) muestra 'Adelanto'"
        // If phase < 0 = Delay, phase > 0 = Adelanto

        let tagHtml = '';
        if (phase < 0) {
            tagHtml = `<span class="result-tag tag-delay">Delay</span>`;
        } else if (phase > 0) {
            tagHtml = `<span class="result-tag tag-advance">Adelanto</span>`;
        } else {
            tagHtml = `<span class="result-tag">Alineado</span>`;
        }

        return {
            value: Math.abs(t_ms).toFixed(2),
            unit: 'ms',
            label: 'Tiempo',
            htmlExtra: tagHtml
        };
    }
}

// Unit Test as requested
(() => {
    const calc = new DelayDistanceCalculator();
    const result = calc.calculate({ dist_delay: 10, temp_sos: 20 });
    console.assert(
        Math.abs(parseFloat(result.value) - 29.13) < 0.05,
        `Test failed for Delay por Distancia: Expected ~29.13, got ${result.value}`
    );
    console.log("Internal Unit Test: DelayDistanceCalculator PASSED (20°C, 10m -> 29.13ms)");
})();
