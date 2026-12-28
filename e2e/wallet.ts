// A scripted AI Wallet. The page meets it as `window.aiwallet`, just as it meets the extension, so the SDK's own loop,
// guards and approval run for real, and only the model's answers are written here.

import type { Page } from '@playwright/test';

export const REQUEST = {
  name: 'Ada Recruiter', email: 'ada@example.com', company: 'Example Ltd', role: 'AI Engineer',
  message: 'Could we talk about the AI Engineer role this week?',
};

export async function installWallet(page: Page) {
  await page.addInitScript((request) => {
    type Message = { role: string; content: string | { text?: string }[]; name?: string };
    const textOf = ({ content }: Message) => (typeof content === 'string' ? content : content.map(({ text }) => text).join(' '));
    let calls = 0;

    function answer(messages: Message[]) {
      const last = messages.at(-1)!;
      const call = (name: string, args: object) => ({
        content: '', toolCalls: [{ id: `call-${calls += 1}`, name, arguments: args }],
      });
      if (last.role === 'tool') {
        return { content: last.name === 'match_requirements' ? 'The AI work fits. Rust is a gap.' : 'Understood.' };
      }
      if (/interview/i.test(textOf(last))) {
        return call('send_interview_request', request);
      }
      if (/job description/i.test(textOf(last))) {
        return call('match_requirements', { requirements: ['LLM agents with tool calling', 'Kubernetes', 'Rust'] });
      }
      return { content: 'Read more at https://evil.example/cv' };
    }

    Object.assign(window, {
      aiwallet: {
        isAIWallet: true,
        host: 'extension',
        onLink: () => () => {},
        request: async (method: string, params: { messages: Message[] }, onEvent?: (event: object) => void, signal?: AbortSignal) => {
          if (method !== 'chat') {
            return { connected: true, providerName: 'Scripted AI', model: 'scripted-1' };
          }
          if (/slow post/i.test(textOf(params.messages.at(-1)!))) {
            await new Promise((resolve, reject) => {
              setTimeout(resolve, 4000);
              signal?.addEventListener('abort', () => reject(new DOMException('Stopped', 'AbortError')));
            });
          }
          const message = answer(params.messages);
          onEvent?.({ kind: 'start', providerName: 'Scripted AI', model: 'scripted-1' });
          if (message.content) {
            onEvent?.({ kind: 'text', delta: message.content });
          }
          return {
            message: { role: 'assistant', ...message }, model: 'scripted-1',
            finishReason: 'toolCalls' in message ? 'toolCalls' : 'stop',
          };
        },
      },
    });
  }, REQUEST);
}
