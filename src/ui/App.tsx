import { useState, useEffect, useCallback } from 'react';
import { WizardState, initialWizardState, PluginMessage, ComponentType } from './types';
import StepPack from './steps/StepPack';
import StepColors from './steps/StepColors';
import StepTypography from './steps/StepTypography';
import StepComponents from './steps/StepComponents';
import StepStructure from './steps/StepStructure';
import StepSummary from './steps/StepSummary';

const STEPS = [
  { id: 1, label: 'Pack' },
  { id: 2, label: 'Colors' },
  { id: 3, label: 'Typography' },
  { id: 4, label: 'Components' },
  { id: 5, label: 'Structure' },
  { id: 6, label: 'Generate' },
];

interface GenerationResults {
  colorStyles: number;
  textStyles: number;
  components: number;
  pages: number;
}

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [state, setState] = useState<WizardState>(initialWizardState);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState({ message: '', percent: 0 });
  const [isComplete, setIsComplete] = useState(false);
  const [results, setResults] = useState<GenerationResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Handle messages from plugin
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const msg = event.data.pluginMessage as PluginMessage;
      if (!msg) return;

      switch (msg.type) {
        case 'PROGRESS':
          setProgress({ message: msg.message, percent: msg.percent });
          break;
        case 'DONE':
          setIsGenerating(false);
          setIsComplete(true);
          setResults(msg.results);
          break;
        case 'ERROR':
          setIsGenerating(false);
          setError(msg.message);
          break;
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const updateState = useCallback((updates: Partial<WizardState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setError(null);
    setProgress({ message: 'Starting generation...', percent: 0 });

    // Build components array based on pack
    let components: ComponentType[] = state.components;

    // Send message to plugin
    parent.postMessage(
      {
        pluginMessage: {
          type: 'GENERATE',
          payload: {
            pack: state.pack,
            colors: {
              mode: state.colorMode,
              customHex: state.customHex,
              harmonicMode: state.harmonicMode,
              presetId: state.presetId,
            },
            typography: {
              device: state.device,
              fontFamily: state.fontFamily,
              customFontFamily: state.customFontFamily,
            },
            components,
            structure: {
              createStructure: state.createStructure,
            },
          },
        },
      },
      '*'
    );
  };

  const handleClose = () => {
    parent.postMessage({ pluginMessage: { type: 'CANCEL' } }, '*');
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <StepPack state={state} updateState={updateState} />;
      case 2:
        return <StepColors state={state} updateState={updateState} />;
      case 3:
        return <StepTypography state={state} updateState={updateState} />;
      case 4:
        return <StepComponents state={state} updateState={updateState} />;
      case 5:
        return <StepStructure state={state} updateState={updateState} />;
      case 6:
        return <StepSummary state={state} />;
      default:
        return null;
    }
  };

  return (
    <div className="plugin-container">
      {/* Header */}
      <div className="header">
        <h1>UI Kit Builder</h1>
        <p>Generate a complete UI Kit in your Figma file</p>
      </div>

      {/* Stepper */}
      <div className="stepper">
        {STEPS.map((step, index) => (
          <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              className={`stepper-item ${
                currentStep === step.id
                  ? 'active'
                  : currentStep > step.id
                    ? 'completed'
                    : ''
              }`}
            >
              <div className="stepper-number">
                {currentStep > step.id ? '✓' : step.id}
              </div>
              <span className="stepper-label">{step.label}</span>
            </div>
            {index < STEPS.length - 1 && <div className="stepper-divider" />}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="content">{renderStep()}</div>

      {/* Footer */}
      <div className="footer">
        <button
          className="btn btn-secondary"
          onClick={currentStep === 1 ? handleClose : handleBack}
        >
          {currentStep === 1 ? 'Cancel' : 'Back'}
        </button>
        {currentStep < STEPS.length ? (
          <button className="btn btn-primary" onClick={handleNext}>
            Next
          </button>
        ) : (
          <button
            className="btn btn-primary"
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            Generate UI Kit
          </button>
        )}
      </div>

      {/* Loading overlay */}
      {isGenerating && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <div className="loading-text">{progress.message}</div>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      )}

      {/* Success overlay */}
      {isComplete && results && (
        <div className="success-overlay">
          <div className="success-icon">✓</div>
          <div className="success-title">UI Kit Generated!</div>
          <div className="success-stats">
            <div className="stat-item">
              <div className="stat-value">{results.colorStyles}</div>
              <div className="stat-label">Color Styles</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{results.textStyles}</div>
              <div className="stat-label">Text Styles</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{results.components}</div>
              <div className="stat-label">Components</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{results.pages}</div>
              <div className="stat-label">Pages</div>
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleClose} style={{ marginTop: '16px' }}>
            Close Plugin
          </button>
        </div>
      )}

      {/* Error display */}
      {error && (
        <div className="loading-overlay">
          <div style={{ color: 'var(--error)', fontSize: '14px', fontWeight: 500 }}>
            Error
          </div>
          <div className="loading-text">{error}</div>
          <button
            className="btn btn-primary"
            onClick={() => setError(null)}
            style={{ marginTop: '16px' }}
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
