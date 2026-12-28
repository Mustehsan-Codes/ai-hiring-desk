import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { installWallet, REQUEST } from './wallet.ts';

test.beforeEach(({ context }) => context.setExtraHTTPHeaders({ 'x-real-ip': `test-${crypto.randomUUID()}` }));

const REPOSITORIES = [{
  name: 'help-bot', html_url: 'https://github.com/ada/help-bot', description: 'LLM agent with tool calling for support teams',
  language: 'Python', topics: ['llm'], fork: false,
}];

// Stands in for GitHub, the portfolio reader and the mail service, so no test leaves this machine.
async function standIn(page: Page, github: { status: number; json: unknown } = { status: 200, json: REPOSITORIES }) {
  const mail: { to: string; body: Record<string, string> }[] = [];
  await page.route('https://api.github.com/**', (route) => route.fulfill({ ...github, headers: { 'access-control-allow-origin': '*' } }));
  await page.route('**/api/read-page', (route) => route.fulfill({
    json: { lines: [{ text: 'Projects', level: 2 }, { text: `Shop built with React and Stripe. ${'It sells tea. '.repeat(20)}` }] },
  }));
  await page.route('https://formsubmit.co/**', async (route) => {
    mail.push({ to: decodeURIComponent(route.request().url().split('/').at(-1)!), body: route.request().postDataJSON() });
    await route.fulfill({ json: { success: 'true' } });
  });
  return mail;
}

async function make(page: Page, fields: Record<string, string>) {
  await page.goto('/create');
  for (const [label, value] of Object.entries(fields)) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
  await page.getByRole('button', { name: 'Make my page' }).click();
}

const ADA = {
  'Name (required)': 'Ada Example', GitHub: 'github.com/ada', 'Portfolio website': 'ada.dev', LinkedIn: 'linkedin.com/in/ada',
  Location: 'Berlin, Germany', Email: 'ada@example.com', 'Other skills': 'Kubernetes',
};

async function openMade(page: Page) {
  const link = await page.getByLabel('Your link').inputValue();
  await page.goto(link);
  await expect(page.getByText('supplied these details')).toBeVisible();
  return link;
}

const chatOf = (page: Page) => page.getByRole('region', { name: 'Fit report and questions' });

async function checkSample(page: Page) {
  await page.getByRole('button', { name: 'AI engineer', exact: true }).click();
  await page.getByRole('button', { name: 'Check the fit' }).click();
  return page.getByRole('region', { name: 'Requirements checked' });
}

test('the home page leads to the form', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Make your own' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Make your own hiring page' })).toBeVisible();
});

test('a person makes a page, and a recruiter gets a report on that person', async ({ page }) => {
  await standIn(page);
  await installWallet(page);
  await make(page, ADA);
  await expect(page.getByRole('heading', { name: 'Your page is ready, Ada Example' })).toBeFocused();
  await expect(page.getByText('1 public GitHub project was read.')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: /^Stripe$/ })).toBeVisible();

  const asked: string[] = [];
  page.on('request', (request) => asked.push(request.url()));
  await openMade(page);
  await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/ada');
  const report = await checkSample(page);
  const row = (text: string) => report.getByRole('listitem').filter({ hasText: text }).first();
  await expect(row('LLM agents with tool calling')).toContainText('Strong');
  await expect(row('Kubernetes')).toContainText('no project shown');
  await expect(report).toContainText('Not on the portfolio: Rust.');
  await report.locator('summary').first().click();
  await expect(report.getByRole('link', { name: 'help-bot' })).toHaveAttribute('href', 'https://github.com/ada/help-bot');
  // The details and the job never reach this site's server.
  expect(asked.filter((url) => url.includes('/api/mcp') || url.includes('#'))).toEqual([]);
});

test('an interview request goes to the person whose page it is', async ({ page }) => {
  const mail = await standIn(page);
  await installWallet(page);
  await make(page, ADA);
  await openMade(page);
  await chatOf(page).getByRole('textbox').fill('Please send an interview request');
  await chatOf(page).getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText(REQUEST.message)).toBeVisible();
  expect(mail).toHaveLength(0);
  await page.waitForTimeout(700); // The card ignores clicks for its first half second.
  await page.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect.poll(() => mail.length).toBe(1);
  expect(mail[0]).toMatchObject({ to: 'ada@example.com', body: REQUEST });
});

test('the form names what is missing, and sends nothing until it is right', async ({ page }) => {
  const mail = await standIn(page);
  await make(page, { GitHub: 'https://evil.example/x' });
  await expect(page.getByText('Use a GitHub link, such as github.com/your-name.')).toBeVisible();
  await expect(page.getByText('Enter your name.')).toBeVisible();
  await expect(page.getByLabel('GitHub', { exact: true })).toBeFocused();
  await expect(page.getByLabel('Your link')).toHaveCount(0);
  expect(mail).toHaveLength(0);
});

test('when GitHub refuses, the page says so and uses the rest', async ({ page }) => {
  await standIn(page, { status: 403, json: {} });
  await installWallet(page);
  await make(page, ADA);
  await expect(page.getByText(/GitHub allows only a few reads an hour/)).toBeVisible();
  await openMade(page);
  await expect(page.getByText(/GitHub allows only a few reads an hour/)).toBeVisible();
  await expect(await checkSample(page)).toContainText('Kubernetes');
});

test('when GitHub refuses only the recruiter, the projects of the link stand in', async ({ page }) => {
  await standIn(page);
  await installWallet(page);
  await make(page, ADA);
  await expect(page.getByLabel('Your link')).toBeVisible();
  await page.route('https://api.github.com/**', (route) => route.fulfill({ status: 403, json: {}, headers: { 'access-control-allow-origin': '*' } }));
  await openMade(page);
  await expect(page.getByText(/shown as they were when this page was made/)).toBeVisible();
  await expect((await checkSample(page)).getByRole('listitem').filter({ hasText: 'LLM agents with tool calling' }).first()).toContainText('Strong');
});

test('a cut link is explained, and a whole one fills the form again', async ({ page }) => {
  await standIn(page);
  await make(page, ADA);
  const link = await openMade(page);
  await page.goto('about:blank');
  await page.goto(link.slice(0, -30));
  await expect(page.getByRole('heading', { name: 'This link is not complete' })).toBeVisible();
  await page.goto('about:blank');
  await page.goto(link.replace('/desk#', '/create#'));
  await expect(page.getByLabel('Name (required)')).toHaveValue('Ada Example');
  await expect(page.getByLabel('GitHub', { exact: true })).toHaveValue('https://github.com/ada');
});

test('two people with one name keep separate chats in one tab', async ({ page }) => {
  await standIn(page);
  await installWallet(page);
  await make(page, ADA);
  await openMade(page);
  await expect(await checkSample(page)).toBeVisible();
  await make(page, { ...ADA, GitHub: 'github.com/other-ada' });
  await openMade(page);
  await expect(chatOf(page).getByRole('textbox')).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.locator('.chat .aic-question')).toHaveCount(0);
});

test('the form and a made page hold their width and pass axe, in light and dark', async ({ page }) => {
  await standIn(page);
  await installWallet(page);
  await make(page, ADA);
  await expect(page.getByLabel('Your link')).toBeVisible();
  const check = async () => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  };
  await check();
  await openMade(page);
  await expect(await checkSample(page)).toBeVisible();
  await check();
});
