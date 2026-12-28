// Proves to TensorPass that this domain owns its site key. The key is public.

export function GET() {
  const key = process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY;
  return key ? new Response(`tensorpass-key=${key}\n`) : new Response('No site key is set.\n', { status: 404 });
}
