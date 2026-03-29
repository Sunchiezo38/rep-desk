export interface StepState {
  enabled: boolean
  currentStep: number
  maxStep: number
}

export function createStepState(): StepState {
  return { enabled: false, currentStep: 0, maxStep: 0 }
}

export function nextStep(state: StepState): StepState {
  return { ...state, currentStep: Math.min(state.currentStep + 1, state.maxStep) }
}

export function prevStep(state: StepState): StepState {
  return { ...state, currentStep: Math.max(state.currentStep - 1, 0) }
}

export function isObjectVisible(objStep: number | undefined, currentStep: number, isTeacher: boolean): boolean {
  if (objStep === undefined) return true
  if (isTeacher) return true // teacher sees all
  return objStep <= currentStep
}

export function getObjectOpacity(objStep: number | undefined, currentStep: number, isTeacher: boolean): number {
  if (objStep === undefined) return 1
  if (objStep <= currentStep) return 1
  if (isTeacher) return 0.15 // teacher sees future steps dimmed
  return 0
}
