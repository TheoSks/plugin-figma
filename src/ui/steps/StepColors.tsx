import { useState } from 'react';
import { WizardState, ColorMode, HarmonicMode } from '../types';
import palettesData from '../../data/palettes.json';

interface StepColorsProps {
  state: WizardState;
  updateState: (updates: Partial<WizardState>) => void;
}

const presets = palettesData.presets as Record<
  string,
  {
    name: string;
    description: string;
    primary: Record<string, string>;
    secondary: Record<string, string>;
    neutral: Record<string, string>;
  }
>;

const harmonicModes = palettesData.harmonicModes as Record<
  HarmonicMode,
  { name: string; description: string }
>;

function StepColors({ state, updateState }: StepColorsProps) {
  const [hexError, setHexError] = useState<string | null>(null);

  const validateHex = (hex: string): boolean => {
    const regex = /^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return regex.test(hex);
  };

  const handleHexChange = (value: string) => {
    updateState({ customHex: value });
    if (value && !validateHex(value)) {
      setHexError('Invalid hex color (e.g., #3B82F6)');
    } else {
      setHexError(null);
    }
  };

  const colorModes: { id: ColorMode; title: string; description: string }[] = [
    {
      id: 'custom',
      title: 'I have a color',
      description: 'Enter your brand color hex code',
    },
    {
      id: 'harmonic',
      title: 'Generate harmonious palette',
      description: 'Create a palette from a base color',
    },
    {
      id: 'preset',
      title: 'Use a preset palette',
      description: 'Choose from popular design systems',
    },
  ];

  return (
    <div>
      <div className="step-title">Color palette</div>
      <div className="step-description">
        Define your color system for the UI Kit
      </div>

      {/* Color mode selection */}
      <div className="radio-group" style={{ marginBottom: '16px' }}>
        {colorModes.map((mode) => (
          <label
            key={mode.id}
            className={`radio-option ${state.colorMode === mode.id ? 'selected' : ''}`}
          >
            <input
              type="radio"
              name="colorMode"
              checked={state.colorMode === mode.id}
              onChange={() => updateState({ colorMode: mode.id })}
            />
            <div className="radio-content">
              <div className="radio-title">{mode.title}</div>
              <div className="radio-description">{mode.description}</div>
            </div>
          </label>
        ))}
      </div>

      {/* Custom/Harmonic hex input */}
      {(state.colorMode === 'custom' || state.colorMode === 'harmonic') && (
        <div className="form-group">
          <label className="form-label">Base color (HEX)</label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                background: validateHex(state.customHex) ? state.customHex : '#ccc',
              }}
            />
            <input
              type="text"
              className={`form-input ${hexError ? 'error' : ''}`}
              placeholder="#3B82F6"
              value={state.customHex}
              onChange={(e) => handleHexChange(e.target.value)}
              style={{ flex: 1 }}
            />
          </div>
          {hexError && <div className="form-error">{hexError}</div>}
        </div>
      )}

      {/* Harmonic mode selection */}
      {state.colorMode === 'harmonic' && (
        <div className="form-group">
          <label className="form-label">Harmony type</label>
          <div className="toggle-group">
            {(Object.keys(harmonicModes) as HarmonicMode[]).map((mode) => (
              <button
                key={mode}
                className={`toggle-option ${state.harmonicMode === mode ? 'selected' : ''}`}
                onClick={() => updateState({ harmonicMode: mode })}
              >
                {harmonicModes[mode].name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Preset selection */}
      {state.colorMode === 'preset' && (
        <div className="form-group">
          <label className="form-label">Select a preset</label>
          <div className="preset-grid">
            {Object.entries(presets).map(([id, preset]) => (
              <div
                key={id}
                className={`preset-card ${state.presetId === id ? 'selected' : ''}`}
                onClick={() => updateState({ presetId: id })}
              >
                <div className="preset-name">{preset.name}</div>
                <div className="preset-colors">
                  {['500', '400', '300', '200', '100'].map((shade) => (
                    <div
                      key={shade}
                      className="preset-color"
                      style={{ background: preset.primary[shade] }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="info-box">
        Color styles will be created as: color/primary/50...900, color/secondary/50...900,
        color/neutral/50...900, plus semantic colors for text and background.
      </div>
    </div>
  );
}

export default StepColors;
