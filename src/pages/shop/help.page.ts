import { type Page } from '@playwright/test';

export class HelpPage {
  constructor(private readonly page: Page) {}

  private get main() {
    return this.page.getByRole('main');
  }
  get heading() {
    return this.main.getByRole('heading', { name: 'Help', exact: true });
  }
  /** Each group holds a question and its answer, open or closed. */
  get questions() {
    return this.main.getByRole('group');
  }
  /** Only the answers that are open: a closed answer has no role. */
  get openAnswers() {
    return this.questions.getByRole('paragraph');
  }

  async goto() {
    await this.page.goto('/help');
  }

  /** Starts from the main content, where the skip link lands, so Tab must reach the question. */
  async focusFirstQuestion() {
    await this.main.focus();
    await this.page.keyboard.press('Tab');
  }

  /** Clicks near the top, because the middle of an open question is its answer, which does not close it. */
  async toggle(question: string) {
    await this.questions.filter({ hasText: question }).click({ position: { x: 24, y: 24 } });
  }
}
