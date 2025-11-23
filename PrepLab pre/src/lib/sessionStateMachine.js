/**
 * Session State Machine
 * Prevents auto-skipping and requires manual confirmation
 */

export const SESSION_STATES = {
  IDLE: 'idle',
  CONSENT: 'consent',
  CAMERA_CHECK: 'camera_check',
  HEALTH_CHECK: 'health_check',
  PREPARE_WARMUP: 'prepare_warmup',
  WARMUP: 'warmup',
  MINI_PRACTICE: 'mini_practice',
  REPORT: 'report'
}

export class SessionStateMachine {
  constructor(autoAdvance = false) {
    this.state = SESSION_STATES.IDLE
    this.autoAdvance = autoAdvance
    this.listeners = []
  }

  setState(newState) {
    if (this.canTransition(this.state, newState)) {
      this.state = newState
      this.notifyListeners()
      return true
    }
    return false
  }

  canTransition(from, to) {
    const transitions = {
      [SESSION_STATES.IDLE]: [SESSION_STATES.CONSENT],
      [SESSION_STATES.CONSENT]: [SESSION_STATES.CAMERA_CHECK],
      [SESSION_STATES.CAMERA_CHECK]: [SESSION_STATES.HEALTH_CHECK],
      [SESSION_STATES.HEALTH_CHECK]: [SESSION_STATES.PREPARE_WARMUP],
      [SESSION_STATES.PREPARE_WARMUP]: [SESSION_STATES.WARMUP],
      [SESSION_STATES.WARMUP]: [SESSION_STATES.MINI_PRACTICE],
      [SESSION_STATES.MINI_PRACTICE]: [SESSION_STATES.REPORT],
      [SESSION_STATES.REPORT]: [SESSION_STATES.IDLE]
    }
    return transitions[from]?.includes(to) || false
  }

  requiresConfirmation(state) {
    // These states require manual confirmation unless autoAdvance is enabled
    const confirmationStates = [
      SESSION_STATES.HEALTH_CHECK,
      SESSION_STATES.PREPARE_WARMUP
    ]
    return confirmationStates.includes(state) && !this.autoAdvance
  }

  next() {
    const nextStateMap = {
      [SESSION_STATES.IDLE]: SESSION_STATES.CONSENT,
      [SESSION_STATES.CONSENT]: SESSION_STATES.CAMERA_CHECK,
      [SESSION_STATES.CAMERA_CHECK]: SESSION_STATES.HEALTH_CHECK,
      [SESSION_STATES.HEALTH_CHECK]: SESSION_STATES.PREPARE_WARMUP,
      [SESSION_STATES.PREPARE_WARMUP]: SESSION_STATES.WARMUP,
      [SESSION_STATES.WARMUP]: SESSION_STATES.MINI_PRACTICE,
      [SESSION_STATES.MINI_PRACTICE]: SESSION_STATES.REPORT,
      [SESSION_STATES.REPORT]: SESSION_STATES.IDLE
    }
    const next = nextStateMap[this.state]
    if (next && this.canTransition(this.state, next)) {
      if (this.requiresConfirmation(next)) {
        return false // Requires manual confirmation
      }
      return this.setState(next)
    }
    return false
  }

  subscribe(listener) {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener)
    }
  }

  notifyListeners() {
    this.listeners.forEach(listener => listener(this.state))
  }

  reset() {
    this.state = SESSION_STATES.IDLE
    this.notifyListeners()
  }
}

