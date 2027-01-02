import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { constants } from 'node:fs';
import { cp, lstat, mkdir, mkdtemp, rm, symlink } from 'node:fs/promises';
import { createServer as createHttpServer, request as httpRequest } from 'node:http';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';
import { ConvexHttpClient } from 'convex/browser';

export const repo = fileURLToPath(new URL('../', import.meta.url));
export const readSecret = 'e2e-convex-read-secret';
export const adminSecret = 'e2e-convex-admin-secret';

function redact(text) {
  for (const secret of [readSecret, adminSecret]) {
    text = text.replaceAll(secret, '[redacted]');
  }
  return text;
}

// Hold all sockets until all ports have been assigned. Binding on the wildcard
// address checks existing listeners before assigning a port to either server.
async function checkPorts(ports) {
  const sockets = [];
  try {
    for (const port of ports) {
      const socket = createServer();
      await new Promise((resolve, reject) => {
        socket.once('error', reject);
        socket.listen(port, resolve);
      });
      sockets.push(socket);
    }
    return sockets.map((socket) => socket.address().port);
  } finally {
    await Promise.all(sockets.map((socket) => new Promise((resolve) => socket.close(resolve))));
  }
}

function signalGroup(pid, signal) {
  if (!pid) return false;
  try {
    process.kill(-pid, signal);
    return true;
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
    return false;
  }
}

function startProcess(cwd, env, binary, args, processes) {
  const child = spawn(process.execPath, [join(cwd, 'node_modules', '.bin', binary), ...args], {
    cwd, env, detached: true, stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  const collect = (chunk) => { output = (output + chunk).slice(-12_000); };
  child.stdout.on('data', collect);
  child.stderr.on('data', collect);
  const finished = new Promise((resolve) => {
    child.once('close', resolve);
    child.once('error', (error) => {
      collect(String(error));
      resolve(1);
    });
  });
  const service = {
    pid: child.pid,
    output: () => redact(stripVTControlCharacters(output)),
    finished,
    async stop() {
      if (signalGroup(child.pid, 'SIGTERM')) {
        for (let attempt = 0; attempt < 30 && signalGroup(child.pid, 0); attempt++) await delay(100);
        signalGroup(child.pid, 'SIGKILL');
      }
      await finished;
      processes.delete(service);
    },
  };
  processes.add(service);
  return service;
}

async function untilReady(service, name, pattern, timeout) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const exited = await Promise.race([service.finished.then(() => true), delay(150, false)]);
    if (exited) break;
    if (pattern.test(service.output())) return;
  }
  assert.fail(`${name} did not become ready.\n${service.output()}`);
}

async function copyProject(project, entries) {
  await Promise.all(entries.map(async (entry) => {
    const destination = join(project, entry);
    await mkdir(dirname(destination), { recursive: true });
    await cp(join(repo, entry), destination, {
      recursive: true,
      verbatimSymlinks: true,
      mode: constants.COPYFILE_FICLONE,
      filter: async (source) => !basename(source).startsWith('.env') && !(await lstat(source)).isSymbolicLink(),
    });
  }));
}

export async function localStack() {
  const root = await mkdtemp(join(tmpdir(), 'masjidly-e2e-'));
  const app = join(root, 'app');
  const backend = join(root, 'backend');
  const home = join(root, 'home');
  const processes = new Set();
  let proxy;
  const onExit = () => {
    for (const service of processes) signalGroup(service.pid, 'SIGKILL');
  };
  const interrupted = async (exitCode) => {
    await close();
    process.exit(exitCode);
  };
  const onInt = () => { void interrupted(130); };
  const onTerm = () => { void interrupted(143); };
  let closing;
  function close() {
    closing ??= (async () => {
      try {
        await Promise.all([...processes].map((service) => service.stop()));
        if (proxy?.listening) await new Promise((resolve) => {
          proxy.close(resolve);
          proxy.closeAllConnections();
        });
        await rm(root, { recursive: true, force: true });
      } finally {
        process.off('exit', onExit);
        process.off('SIGINT', onInt);
        process.off('SIGTERM', onTerm);
      }
    })();
    return closing;
  }
  process.once('exit', onExit);
  process.once('SIGINT', onInt);
  process.once('SIGTERM', onTerm);

  try {
    // Both children receive only these variables and explicitly assigned fixture
    // values. Neither working directory descends from the repository.
    const env = {
      PATH: process.env.PATH,
      HOME: home,
      CI: '1',
      NEXT_TELEMETRY_DISABLED: '1',
      CONVEX_AGENT_MODE: 'anonymous',
    };
    await Promise.all([mkdir(home), mkdir(app), mkdir(backend)]);
    await Promise.all([
      copyProject(app, ['package.json', 'tsconfig.json', 'next.config.mjs', 'postcss.config.mjs',
        'src', 'convex/lib', 'scripts/lib', 'public/data/mosques.json',
        'public/data/timetable-coverage.json', 'public/masjidly/latest.json',
        'public/data/mosques/gb/manchester/manchester-central-mosque/2027/january.json']),
      copyProject(backend, ['package.json', 'convex', 'scripts/lib']),
      // Preserve Bun's relative package links inside a private dependency copy.
      cp(join(repo, 'node_modules'), join(app, 'node_modules'), {
        recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE,
      }),
    ]);
    await symlink(join(app, 'node_modules'), join(backend, 'node_modules'));

    const [cloudPort, sitePort] = await checkPorts([0, 0]);
    const convexUrl = `http://127.0.0.1:${cloudPort}`;
    let mutationsUnavailable = false;
    let queryCount = 0;
    // Fail the shared limiter without taking Convex queries offline. Only
    // Next uses this proxy, so the fixture client still talks to Convex directly.
    proxy = createHttpServer((request, response) => {
      if (request.url === '/api/query') queryCount++;
      if (mutationsUnavailable && request.url === '/api/mutation') {
        response.writeHead(503).end('Fixture: Convex mutations unavailable.');
        return;
      }
      const upstream = httpRequest({
        hostname: '127.0.0.1', port: cloudPort, path: request.url, method: request.method, headers: request.headers,
      }, (result) => {
        response.writeHead(result.statusCode, result.headers);
        result.pipe(response);
      });
      upstream.on('error', () => response.writeHead(502).end('Local Convex unavailable.'));
      response.on('close', () => upstream.destroy());
      request.pipe(upstream);
    });
    await new Promise((resolve, reject) => {
      proxy.once('error', reject);
      proxy.listen(0, '127.0.0.1', resolve);
    });
    const proxyUrl = `http://127.0.0.1:${proxy.address().port}`;
    const convex = new ConvexHttpClient(convexUrl, {
      logger: false,
      fetch: (url, options) => fetch(url, {
        ...options, redirect: 'error', signal: AbortSignal.timeout(15_000),
      }),
    });
    const convexProcess = (args) => startProcess(backend, env, 'convex', args, processes);
    return {
      convex,
      close,
      getQueryCount() {
        return queryCount;
      },
      setMutationsUnavailable(unavailable) {
        mutationsUnavailable = unavailable;
      },
      async startBackend() {
        await checkPorts([cloudPort, sitePort]);
        const service = convexProcess(['dev', '--typecheck', 'disable', '--codegen', 'disable',
          '--tail-logs', 'disable', '--local-cloud-port', String(cloudPort), '--local-site-port', String(sitePort)]);
        await untilReady(service, 'Anonymous Convex', /Convex functions ready!/, 180_000);
        assert.match(service.output(), /anonymous|locally/i);
        return service;
      },
      async configureBackend() {
        for (const [name, value] of [['CONVEX_READ_SECRET', readSecret], ['ADMIN_SECRET', adminSecret]]) {
          const service = convexProcess(['env', 'set', name, value]);
          const code = await Promise.race([service.finished, delay(20_000, 'timed out', { ref: false })]);
          assert.equal(code, 0, service.output());
          await service.stop();
        }
      },
      async startApp() {
        const [port] = await checkPorts([0]);
        const appEnv = { ...env, CONVEX_URL: proxyUrl, CONVEX_READ_SECRET: readSecret };
        const service = startProcess(app, appEnv, 'next', ['dev', '--hostname', 'localhost', '--port', String(port)], processes);
        await untilReady(service, 'Next', /Ready in/i, 45_000);
        return { ...service, origin: `http://localhost:${port}` };
      },
    };
  } catch (error) {
    await close();
    throw error;
  }
}

export async function jsonResponse(response, expectedStatus, context = '') {
  const raw = await response.text();
  const contentType = response.headers.get('content-type') ?? '';
  const diagnostic = `${context ? `${context}. ` : ''}HTTP ${response.status} (${contentType}) ${redact(raw).slice(0, 500)}`;
  assert.equal(response.status, expectedStatus, diagnostic);
  assert.match(contentType, /^application\/json\b/i, diagnostic);
  return JSON.parse(raw);
}
