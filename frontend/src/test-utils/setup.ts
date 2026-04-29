import '@testing-library/jest-dom/vitest';

import { vi } from 'vitest';

// Global fetch mock — reset before each test via vitest globals
global.fetch = vi.fn();
