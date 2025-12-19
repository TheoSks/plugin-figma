import { WizardState } from '../types';

interface StepStructureProps {
  state: WizardState;
  updateState: (updates: Partial<WizardState>) => void;
}

function StepStructure({ state, updateState }: StepStructureProps) {
  return (
    <div>
      <div className="step-title">File structure</div>
      <div className="step-description">
        Optionally create an organized page structure for your UI Kit
      </div>

      {/* Toggle */}
      <div className="form-group">
        <label className="form-label">Create page structure?</label>
        <div className="toggle-group">
          <button
            className={`toggle-option ${state.createStructure ? 'selected' : ''}`}
            onClick={() => updateState({ createStructure: true })}
          >
            Yes
          </button>
          <button
            className={`toggle-option ${!state.createStructure ? 'selected' : ''}`}
            onClick={() => updateState({ createStructure: false })}
          >
            No
          </button>
        </div>
      </div>

      {state.createStructure && (
        <>
          <div className="section-divider" />

          {/* Structure preview */}
          <div className="form-group">
            <label className="form-label">Pages to be created</label>
            <div
              style={{
                background: 'var(--bg-subtle)',
                borderRadius: '8px',
                padding: '12px',
              }}
            >
              {/* Page: UI Kit */}
              <div style={{ marginBottom: '12px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginBottom: '6px',
                  }}
                >
                  <span style={{ fontSize: '14px' }}>📄</span>
                  <span style={{ fontWeight: 500 }}>UI Kit</span>
                </div>
                <div
                  style={{
                    marginLeft: '20px',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  └ Overview
                </div>
              </div>

              {/* Page: Styles */}
              <div style={{ marginBottom: '12px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginBottom: '6px',
                  }}
                >
                  <span style={{ fontSize: '14px' }}>📄</span>
                  <span style={{ fontWeight: 500 }}>Styles</span>
                </div>
                <div
                  style={{
                    marginLeft: '20px',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  └ Colors
                  <br />
                  └ Typography
                </div>
              </div>

              {/* Page: Components */}
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginBottom: '6px',
                  }}
                >
                  <span style={{ fontSize: '14px' }}>📄</span>
                  <span style={{ fontWeight: 500 }}>Components</span>
                </div>
                <div
                  style={{
                    marginLeft: '20px',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                  }}
                >
                  └ Buttons
                  <br />
                  └ Inputs
                  <br />
                  └ Cards
                  <br />
                  └ Controls
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {!state.createStructure && (
        <div className="info-box">
          Styles and components will be created on the current page. You can organize them
          manually later.
        </div>
      )}
    </div>
  );
}

export default StepStructure;
