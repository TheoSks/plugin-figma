import { WizardState } from '../types';
import packsData from '../../data/packs.json';
import palettesData from '../../data/palettes.json';
import typographyData from '../../data/typography.json';

interface StepSummaryProps {
  state: WizardState;
}

const packs = packsData.packs as Record<string, { name: string }>;
const presets = palettesData.presets as Record<string, { name: string }>;
const scales = typographyData.scales as Record<string, { name: string }>;

function StepSummary({ state }: StepSummaryProps) {
  const getColorDescription = () => {
    switch (state.colorMode) {
      case 'custom':
        return `Custom color: ${state.customHex}`;
      case 'harmonic':
        return `Harmonic (${state.harmonicMode}): ${state.customHex}`;
      case 'preset':
        return presets[state.presetId]?.name || state.presetId;
      default:
        return 'Unknown';
    }
  };

  const getFontDescription = () => {
    if (state.fontFamily === 'custom') {
      return state.customFontFamily || 'Custom (fallback: Inter)';
    }
    return state.fontFamily;
  };

  return (
    <div>
      <div className="step-title">Summary</div>
      <div className="step-description">
        Review your configuration before generating the UI Kit
      </div>

      {/* Pack */}
      <div className="summary-section">
        <div className="summary-title">Pack</div>
        <div className="summary-item">
          <span className="summary-label">Selected pack</span>
          <span className="summary-value">{packs[state.pack]?.name || state.pack}</span>
        </div>
      </div>

      {/* Colors */}
      <div className="summary-section">
        <div className="summary-title">Colors</div>
        <div className="summary-item">
          <span className="summary-label">Color mode</span>
          <span className="summary-value">{getColorDescription()}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Styles to create</span>
          <span className="summary-value">~37 color styles</span>
        </div>
      </div>

      {/* Typography */}
      <div className="summary-section">
        <div className="summary-title">Typography</div>
        <div className="summary-item">
          <span className="summary-label">Platform</span>
          <span className="summary-value">{scales[state.device]?.name || state.device}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Font family</span>
          <span className="summary-value">{getFontDescription()}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Styles to create</span>
          <span className="summary-value">6 text styles</span>
        </div>
      </div>

      {/* Components */}
      <div className="summary-section">
        <div className="summary-title">Components</div>
        <div className="summary-item">
          <span className="summary-label">Selected</span>
          <span className="summary-value">
            {state.components.length > 0
              ? state.components.map((c) => c.charAt(0).toUpperCase() + c.slice(1)).join(', ')
              : 'None'}
          </span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Components to create</span>
          <span className="summary-value">{state.components.length} components</span>
        </div>
      </div>

      {/* Structure */}
      <div className="summary-section">
        <div className="summary-title">Structure</div>
        <div className="summary-item">
          <span className="summary-label">Create pages</span>
          <span className="summary-value">{state.createStructure ? 'Yes' : 'No'}</span>
        </div>
        {state.createStructure && (
          <div className="summary-item">
            <span className="summary-label">Pages to create</span>
            <span className="summary-value">3 pages</span>
          </div>
        )}
      </div>

      <div className="section-divider" />

      <div
        style={{
          background: 'rgba(13, 153, 255, 0.08)',
          borderRadius: '8px',
          padding: '12px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            marginBottom: '4px',
          }}
        >
          Ready to generate!
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
          Click "Generate UI Kit" to create all styles and components in your Figma file.
        </div>
      </div>
    </div>
  );
}

export default StepSummary;
