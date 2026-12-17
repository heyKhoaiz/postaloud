import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Vitest runs without globals, so Testing Library can't register its own cleanup.
// The admin app keeps the open page in the URL hash; start every test on Home.
afterEach(() => {
  cleanup()
  window.history.replaceState(null, '', window.location.pathname)
})
