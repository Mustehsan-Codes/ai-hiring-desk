import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { installWallet, REQUEST } from './wallet.ts';

// The server limits calls by address, so each test comes from an address of its own, as visitors do.
test.beforeEach(({ context }) => context.setExtraHTTPHeaders({ 'x-real-ip': `test-${crypto.randomUUID()}` }));

async function ask(page: Page, question: string) {
  const chat = page.getByRole('region', { name: 'Fit report and questions' });
  await chat.getByRole('textbox').fill(question);
  // On a touch screen, Enter adds a line, so the button sends on both sizes.
  await chat.getByRole('button', { name: 'Send', exact: true }).click();
}

// Stands in for the mail service, so no test sends an email.
async function catchMail(page: Page) {
  const sent: Record<string, string>[] = [];
  await page.route('https://formsubmit.co/**', async (route) => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ json: { success: 'true' } });
  });
  return sent;
}

async function checkSample(page: Page) {
  await page.getByRole('button', { name: 'AI engineer', exact: true }).click();
  await page.getByRole('button', { name: 'Check the fit' }).click();
  return page.getByRole('region', { name: 'Requirements checked' });
}

test('a job description becomes a report with evidence and named gaps', async ({ page }) => {
  await installWallet(page);
  await page.goto('/');
  const report = await checkSample(page);
  await expect(report.getByRole('listitem').filter({ hasText: 'LLM agents with tool calling' })).toContainText('Strong');
  await expect(report.getByRole('listitem').filter({ hasText: 'Kubernetes' }).first()).toContainText('no project shown');
  await expect(report).toContainText('Not on the portfolio: Rust.');
  const proof = report.getByRole('link', { name: 'Owesome AI' }).first();
  await expect(proof).toBeHidden();
  await report.locator('summary').first().press('Enter');
  await expect(proof).toBeVisible();
  await expect(proof).toHaveAttribute('href', 'https://hr.beowesome.com/');
  await expect(page.getByText('Rust is a gap.')).toBeVisible();
});

test('an interview request waits for approval, and then goes out once', async ({ page }) => {
  const sent = await catchMail(page);
  await installWallet(page);
  await page.goto('/');
  await ask(page, 'Please send an interview request');
  await expect(page.getByText(`${REQUEST.name} (${REQUEST.email})`)).toBeVisible();
  await expect(page.getByText(REQUEST.message)).toBeVisible();
  expect(sent).toHaveLength(0);
  await page.waitForTimeout(700); // The card ignores clicks for its first half second.
  await page.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect.poll(() => sent.length).toBe(1);
  expect(sent[0]).toMatchObject({ ...REQUEST, _replyto: REQUEST.email });
});

test('a declined interview request sends nothing', async ({ page }) => {
  const sent = await catchMail(page);
  await installWallet(page);
  await page.goto('/');
  await ask(page, 'Please send an interview request');
  await page.waitForTimeout(700);
  await page.getByRole('button', { name: 'Decline', exact: true }).click();
  await expect(page.getByText('Understood.')).toBeVisible();
  expect(sent).toHaveLength(0);
});

test('an answer that links to a strange host is replaced', async ({ page }) => {
  await installWallet(page);
  await page.goto('/');
  await ask(page, 'Where is the CV?');
  await expect(page.getByText('I can only answer from the public portfolio.')).toBeVisible();
  await expect(page.getByText('evil.example')).toHaveCount(0);
});

test('the page holds its width and passes axe, in light and dark', async ({ page }) => {
  await installWallet(page);
  await page.goto('/');
  await expect(await checkSample(page)).toBeVisible();
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('the discovery documents point to the MCP server', async ({ request, baseURL }) => {
  const catalog = await (await request.get('/.well-known/ai-catalog.json')).json();
  const card = await request.get(catalog.entries[0].url);
  expect(card.headers()['content-type']).toContain('application/mcp-server-card+json');
  expect((await card.json()).remotes[0].url).toBe(`${baseURL}/api/mcp`);
});

test('a post over the limit is kept whole and explained, not cut', async ({ page }) => {
  await installWallet(page);
  await page.goto('/');
  const field = page.getByLabel('Job description');
  const post = `${'We need Python. '.repeat(600)}Kubernetes is a must.`;
  await field.fill(post);
  await expect(page.getByText(/has 9,6\d\d characters, and the limit is 8,000/)).toBeVisible();
  await page.getByRole('button', { name: 'Check the fit' }).click();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(post);
  await expect(page.locator('.chat .aic-question')).toHaveCount(0);
  await field.fill('We need Python and Kubernetes.');
  await page.getByRole('button', { name: 'Check the fit' }).click();
  await expect(page.getByRole('region', { name: 'Requirements checked' })).toBeVisible();
});

test('a second check during an answer takes its place', async ({ page }) => {
  await installWallet(page);
  await page.goto('/');
  await page.getByLabel('Job description').fill('Slow post: we need Python and Rust.');
  await page.getByRole('button', { name: 'Check the fit' }).click();
  await expect(page.locator('.chat .aic-question')).toHaveCount(1);
  await expect(await checkSample(page)).toHaveCount(1);
  await expect(page.getByText('Rust is a gap.')).toHaveCount(1);
  await page.waitForTimeout(4500); // Past the moment the first answer would have come.
  await expect(page.getByRole('region', { name: 'Requirements checked' })).toHaveCount(1);
});

test('without an AI connected, the check waits and the page offers ways to connect', async ({ page }) => {
  await page.goto('/');
  const report = await checkSample(page);
  await expect(page.getByText('Your question is ready. Connect your AI to see the answer.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Continue with OpenRouter/ })).toBeVisible();
  await expect(report).toHaveCount(0);
});

test('when the MCP server is down, the page says so and draws no report', async ({ page }) => {
  await page.route('**/api/mcp', (route) => route.fulfill({ status: 503, body: '' }));
  await installWallet(page);
  await page.goto('/');
  const report = await checkSample(page);
  await expect(page.getByRole('alert').getByText('tools are not responding')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  await expect(report).toHaveCount(0);
});

test('the page may only send data to the hosts it names', async ({ page }) => {
  await page.goto('/');
  const reach = (url: string) => page.evaluate((target) => new Promise<boolean>((resolve) => {
    document.addEventListener('securitypolicyviolation', () => resolve(false), { once: true });
    fetch(target, { mode: 'no-cors' }).then(() => resolve(true), () => setTimeout(resolve, 200, true));
  }), url);
  await page.route('https://**', (route) => route.fulfill({ body: '' }));
  expect(await reach('https://evil.example/steal')).toBe(false);
  expect(await reach('https://openrouter.ai/api/v1/models')).toBe(true);
});
