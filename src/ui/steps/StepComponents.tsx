import { useEffect } from 'react';
import { WizardState, ComponentType } from '../types';
import packsData from '../../data/packs.json';

interface StepComponentsProps {
  state: WizardState;
  updateState: (updates: Partial<WizardState>) => void;
}

const componentsMeta = packsData.componentsMeta as Record<
  ComponentType,
  { name: string; description: string }
>;

const packs = packsData.packs as Record<
  string,
  { components: string[] }
>;

const allComponents: ComponentType[] = ['button', 'input', 'card', 'checkbox', 'switch'];

function StepComponents({ state, updateState }: StepComponentsProps) {
  // Initialize components based on pack when entering this step
  useEffect(() => {
    const packComponents = packs[state.pack]?.components || [];
    updateState({ components: packComponents as ComponentType[] });
  }, [state.pack]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleComponent = (component: ComponentType) => {
    const isSelected = state.components.includes(component);
    if (isSelected) {
      updateState({
        components: state.components.filter((c) => c !== component),
      });
    } else {
      updateState({
        components: [...state.components, component],
      });
    }
  };

  const selectAll = () => {
    updateState({ components: allComponents });
  };

  const clearAll = () => {
    updateState({ components: [] });
  };

  return (
    <div>
      <div className="step-title">Components</div>
      <div className="step-description">
        Select which components to generate for your UI Kit
      </div>

      {/* Quick actions */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '12px',
        }}
      >
        <button
          className="btn btn-secondary"
          onClick={selectAll}
          style={{ fontSize: '11px', padding: '6px 12px' }}
        >
          Select all
        </button>
        <button
          className="btn btn-secondary"
          onClick={clearAll}
          style={{ fontSize: '11px', padding: '6px 12px' }}
        >
          Clear all
        </button>
      </div>

      {/* Component checkboxes */}
      <div className="checkbox-group">
        {allComponents.map((component) => {
          const meta = componentsMeta[component];
          const isSelected = state.components.includes(component);
          const isInPack = packs[state.pack]?.components.includes(component);

          return (
            <label
              key={component}
              className={`checkbox-option ${isSelected ? 'selected' : ''}`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggleComponent(component)}
              />
              <div style={{ flex: 1 }}>
                <div className="checkbox-label">
                  {meta.name}
                  {isInPack && (
                    <span
                      style={{
                        marginLeft: '6px',
                        fontSize: '9px',
                        padding: '1px 4px',
                        background: 'var(--bg-muted)',
                        borderRadius: '3px',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {state.pack}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: '10px',
                    color: 'var(--text-secondary)',
                    marginTop: '2px',
                  }}
                >
                  {meta.description}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      <div className="info-box">
        Components will be created as Figma components and appear in your local Assets panel.
        Naming convention: component/[type]/[variant]
      </div>
    </div>
  );
}

export default StepComponents;
