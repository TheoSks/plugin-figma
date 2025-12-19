import { WizardState, PackType } from '../types';
import packsData from '../../data/packs.json';

interface StepPackProps {
  state: WizardState;
  updateState: (updates: Partial<WizardState>) => void;
}

const packs = packsData.packs as Record<
  PackType,
  {
    name: string;
    description: string;
    components: string[];
    tokens: {
      spacing: number[];
      radius: number[];
      shadows: string[];
    };
  }
>;

function StepPack({ state, updateState }: StepPackProps) {
  const packOptions: { id: PackType; badge?: string }[] = [
    { id: 'starter' },
    { id: 'intermediate', badge: 'Recommended' },
    { id: 'pro' },
  ];

  return (
    <div>
      <div className="step-title">Choose your pack</div>
      <div className="step-description">
        Select a component pack based on your project needs
      </div>

      <div className="radio-group">
        {packOptions.map((option) => {
          const pack = packs[option.id];
          return (
            <label
              key={option.id}
              className={`radio-option ${state.pack === option.id ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name="pack"
                checked={state.pack === option.id}
                onChange={() => updateState({ pack: option.id })}
              />
              <div className="radio-content">
                <div className="radio-title">
                  {pack.name}
                  {option.badge && (
                    <span
                      style={{
                        marginLeft: '8px',
                        fontSize: '9px',
                        padding: '2px 6px',
                        background: 'var(--primary)',
                        color: '#fff',
                        borderRadius: '4px',
                        fontWeight: 500,
                      }}
                    >
                      {option.badge}
                    </span>
                  )}
                </div>
                <div className="radio-description">{pack.description}</div>
                <div
                  style={{
                    marginTop: '8px',
                    display: 'flex',
                    gap: '4px',
                    flexWrap: 'wrap',
                  }}
                >
                  {pack.components.map((comp) => (
                    <span
                      key={comp}
                      style={{
                        fontSize: '10px',
                        padding: '2px 6px',
                        background: 'var(--bg-subtle)',
                        borderRadius: '4px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      <div className="info-box">
        The pack determines which components will be pre-selected. You can customize
        the selection in the Components step.
      </div>
    </div>
  );
}

export default StepPack;
