// The one tool that acts. It runs in the visitor's browser and never on the public MCP server, so nobody can send mail
// by calling the server. The chat shows each call on a card first, and it goes out only when the visitor approves it.

import { toolError, type ToolDefinition, type ToolSource } from '@tensorpass/aiconnect';
import { z } from 'zod';

export const INTERVIEW_TOOL = 'send_interview_request';

const fields = z.object({
  name: z.string().trim().min(2).max(100).describe('The visitor\'s own name.'),
  email: z.email().max(200).describe('The visitor\'s own work email, for the reply.'),
  company: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120).describe('The title of the role.'),
  message: z.string().trim().min(10).max(1500).describe('What the visitor wants to say, in their words.'),
  times: z.string().trim().max(300).optional().describe('Times that suit the visitor, with the time zone.'),
});

export type InterviewRequest = z.infer<typeof fields>;

export const readInterviewRequest = (args: unknown) => fields.safeParse(args);

const definition: ToolDefinition = {
  name: INTERVIEW_TOOL,
  title: 'Send an interview request',
  description: 'Email an interview request to the candidate. Call it only when the visitor asks for it, with details '
    + 'the visitor gave. The visitor sees the request and approves it before it is sent.',
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  inputSchema: z.toJSONSchema(fields, { target: 'draft-7' }) as ToolDefinition['inputSchema'],
};

type Fetch = (url: string, init: RequestInit) => Promise<Response>;

interface Delivery {
  // Where the visitor can turn when the request does not go through.
  otherwise?: string;
  send?: Fetch;
  timeoutMs?: number;
}

export const formUrl = (formId: string) => `https://formsubmit.co/ajax/${encodeURIComponent(formId)}`;

// `formId` is the address or the alias FormSubmit delivers to.
export function interviewTools(formId: string, {
  otherwise = 'the contact form on the portfolio', send = (url, init) => fetch(url, init), timeoutMs = 20_000,
}: Delivery = {}): ToolSource {
  const sent = new Set<string>();
  return {
    listTools: async () => [definition],
    callTool: async (name, args, options) => {
      const parsed = readInterviewRequest(args);
      if (name !== INTERVIEW_TOOL || !parsed.success) {
        const issues = parsed.error?.issues.map(({ path, message }) => `${path.join('.')}: ${message}`).join('; ');
        return toolError(`The request was not sent. ${issues ?? 'Unknown tool.'}`);
      }
      const request = parsed.data;
      // A model that retries must not send the same request twice.
      const key = JSON.stringify([request.email.toLowerCase(), request.company.toLowerCase(), request.role.toLowerCase()]);
      if (sent.has(key)) {
        return 'This request was already sent, so nothing was sent again.';
      }
      sent.add(key);
      try {
        const response = await send(formUrl(formId), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            ...request,
            _subject: `Interview request: ${request.role} at ${request.company}`,
            _replyto: request.email,
            _template: 'table',
          }),
          signal: AbortSignal.any([AbortSignal.timeout(timeoutMs), ...(options?.signal ? [options.signal] : [])]),
        });
        const result = await response.json() as { success?: boolean | string; message?: string };
        if (response.ok && String(result.success) === 'true') {
          return 'The request was sent. The reply will come by email.';
        }
        // FormSubmit holds the first request to a new address until its owner agrees, so the key stays here too.
        if (/activat/i.test(result.message ?? '')) {
          return toolError(`The request waits until the candidate confirms the form, which they were just emailed about. Do not send it again. Suggest ${otherwise} as well.`);
        }
      } catch {
        // The answer was lost, so the outcome is unknown and the key stays: a retry could send a second email.
        return toolError(`The outcome is unknown. Do not send it again. Suggest ${otherwise}.`);
      }
      sent.delete(key);
      return toolError(`The request was not accepted. Suggest ${otherwise}.`);
    },
  };
}
