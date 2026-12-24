import { mergeTests } from '@playwright/test';
import { test as pages } from './pages.fixture';
import { test as users } from './users.fixture';

export const test = mergeTests(pages, users);
export { expect } from '@playwright/test';
