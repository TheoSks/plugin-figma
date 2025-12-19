import { WizardState, DeviceType } from '../types';
import typographyData from '../../data/typography.json';

interface StepTypographyProps {
  state: WizardState;
  updateState: (updates: Partial<WizardState>) => void;
}

interface FontOption {
  id: string;
  name: string;
  family: string;
  fallback: string;
}

const fonts = typographyData.fonts as FontOption[];
const scales = typographyData.scales as Record<
  DeviceType,
  {
    name: string;
    description: string;
    styles: Record<
      string,
      {
        name: string;
        fontSize: number;
        fontWeight: number;
        lineHeight: number;
      }
    >;
  }
>;

function StepTypography({ state, updateState }: StepTypographyProps) {
  const currentScale = scales[state.device];

  return (
    <div>
      <div className="step-title">Typography</div>
      <div className="step-description">
        Configure text styles for your UI Kit
      </div>

      {/* Device selection */}
      <div className="form-group">
        <label className="form-label">Target platform</label>
        <div className="toggle-group">
          <button
            className={`toggle-option ${state.device === 'mobile' ? 'selected' : ''}`}
            onClick={() => updateState({ device: 'mobile' })}
          >
            Mobile First
          </button>
          <button
            className={`toggle-option ${state.device === 'web' ? 'selected' : ''}`}
            onClick={() => updateState({ device: 'web' })}
          >
            Web First
          </button>
        </div>
      </div>

      {/* Font family selection */}
      <div className="form-group">
        <label className="form-label">Font family</label>
        <div className="radio-group">
          {fonts.map((font) => (
            <label
              key={font.id}
              className={`radio-option ${state.fontFamily === font.family ? 'selected' : ''}`}
              style={{ padding: '10px 12px' }}
            >
              <input
                type="radio"
                name="fontFamily"
                checked={state.fontFamily === font.family || (font.id === 'custom' && state.fontFamily === 'custom')}
                onChange={() =>
                  updateState({
                    fontFamily: font.id === 'custom' ? 'custom' : font.family,
                  })
                }
              />
              <div className="radio-content">
                <div
                  className="radio-title"
                  style={{
                    fontFamily:
                      font.id !== 'custom' ? `"${font.family}", sans-serif` : 'inherit',
                  }}
                >
                  {font.name}
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Custom font input */}
      {state.fontFamily === 'custom' && (
        <div className="form-group">
          <label className="form-label">Custom font family name</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Roboto, Open Sans"
            value={state.customFontFamily}
            onChange={(e) => updateState({ customFontFamily: e.target.value })}
          />
          <div className="info-box" style={{ marginTop: '8px' }}>
            Make sure the font is installed in Figma. If not found, Inter will be used as fallback.
          </div>
        </div>
      )}

      <div className="section-divider" />

      {/* Preview */}
      <div className="form-group">
        <label className="form-label">Type scale preview ({currentScale.name})</label>
        <div
          style={{
            background: 'var(--bg-subtle)',
            borderRadius: '8px',
            padding: '12px',
          }}
        >
          {Object.entries(currentScale.styles).map(([key, style]) => (
            <div
              key={key}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom:
                  key !== 'caption' ? '1px solid var(--border)' : 'none',
              }}
            >
              <span
                style={{
                  fontSize: `${Math.min(style.fontSize, 24)}px`,
                  fontWeight: style.fontWeight,
                  lineHeight: `${style.lineHeight}%`,
                }}
              >
                {style.name}
              </span>
              <span
                style={{
                  fontSize: '10px',
                  color: 'var(--text-secondary)',
                }}
              >
                {style.fontSize}px / {style.lineHeight}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StepTypography;
