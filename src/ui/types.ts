// Wizard state types
export type PackType = 'starter' | 'intermediate' | 'pro';
export type ColorMode = 'custom' | 'harmonic' | 'preset';
export type HarmonicMode = 'monochromatic' | 'complementary' | 'analogous';
export type DeviceType = 'mobile' | 'web';
export type ComponentType = 'button' | 'input' | 'card' | 'checkbox' | 'switch';

export interface WizardState {
  // Step 1: Pack
  pack: PackType;

  // Step 2: Colors
  colorMode: ColorMode;
  customHex: string;
  harmonicMode: HarmonicMode;
  presetId: string;

  // Step 3: Typography
  device: DeviceType;
  fontFamily: string;
  customFontFamily: string;

  // Step 4: Components
  components: ComponentType[];

  // Step 5: Structure
  createStructure: boolean;
}

export const initialWizardState: WizardState = {
  pack: 'intermediate',
  colorMode: 'preset',
  customHex: '#3B82F6',
  harmonicMode: 'monochromatic',
  presetId: 'tailwind',
  device: 'web',
  fontFamily: 'Inter',
  customFontFamily: '',
  components: ['button', 'input', 'card'],
  createStructure: true,
};

// Message types
export interface ProgressMessage {
  type: 'PROGRESS';
  message: string;
  percent: number;
}

export interface DoneMessage {
  type: 'DONE';
  results: {
    colorStyles: number;
    textStyles: number;
    components: number;
    pages: number;
  };
}

export interface ErrorMessage {
  type: 'ERROR';
  message: string;
}

export type PluginMessage = ProgressMessage | DoneMessage | ErrorMessage;
