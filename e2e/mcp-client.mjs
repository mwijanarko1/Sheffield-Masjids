import assert from 'node:assert/strict';
import { jsonResponse } from './local-stack.mjs';

export const protocolVersion = '2025-11-25';
const acceptedTypes = 'application/json, text/event-stream';
const initializeParams = {
  protocolVersion,
  capabilities: {},
  clientInfo: { name: 'masjidly-e2e', version: '1.0.0' },
};

export function postMcpBody(url, body, headers) {
  return fetch(url, {
    method: 'POST',
    headers: { ...headers, accept: acceptedTypes, 'content-type': 'application/json' },
    body,
    redirect: 'error',
    signal: AbortSignal.timeout(30_000),
  });
}

function post(url, message, headers) {
  return postMcpBody(url, JSON.stringify({ jsonrpc: '2.0', ...message }), headers);
}

// Streamable HTTP permits either JSON or events on the response to a POST.
// Read until the matching RPC response, since an SSE stream may stay open.
export async function rpcResponse(response, id) {
  const type = response.headers.get('content-type') ?? '';
  if (!type.startsWith('text/event-stream') || response.status !== 200) {
    return jsonResponse(response, 200);
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) assert.fail(`MCP stream ended without a response to request ${id}`);
      buffer += value;
      let match;
      while ((match = /\r?\n\r?\n/.exec(buffer))) {
        const event = buffer.slice(0, match.index);
        buffer = buffer.slice(match.index + match[0].length);
        const data = event.split(/\r?\n/).filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trimStart()).join('\n');
        if (!data) continue;
        const message = JSON.parse(data);
        if (message.id === id) return message;
      }
    }
  } finally {
    await reader.cancel();
  }
}

export async function connectMcp(url) {
  const headers = {};
  let sequence = 0;
  async function request(method, params) {
    const id = ++sequence;
    const response = await post(url, { id, method, params }, headers);
    const session = response.headers.get('mcp-session-id');
    if (session) headers['mcp-session-id'] = session;
    const message = await rpcResponse(response, id);
    assert.equal(message.jsonrpc, '2.0');
    assert.equal(message.id, id);
    assert.equal(message.error, undefined, JSON.stringify(message.error));
    assert.ok(message.result, `MCP ${method} returned no result`);
    return message.result;
  }

  const initialized = await request('initialize', initializeParams);
  assert.equal(initialized.protocolVersion, protocolVersion);
  assert.ok(initialized.capabilities.tools);
  headers['mcp-protocol-version'] = initialized.protocolVersion;
  const response = await post(url, { method: 'notifications/initialized' }, headers);
  assert.equal(response.status, 202);
  assert.equal(await response.text(), '');

  return {
    list: () => request('tools/list'),
    call: (name, args) => request('tools/call', { name, arguments: args }),
  };
}

export async function toolValue(client, name, args) {
  const result = await client.call(name, args);
  assert.ok(!result.isError, result.content?.[0]?.text);
  assert.ok(result.structuredContent, 'MCP tool returned no structured content');
  assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
  return result.structuredContent;
}
