import assert from "node:assert/strict";
import test from "node:test";
import type { IncomingMessage, ServerResponse } from "node:http";
import contactHandler from "../../api/contact";

type CapturedResponse = {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
  setHeader: (name: string, value: string) => void;
  end: (value?: string) => void;
};

function makeResponse(): CapturedResponse {
  return {
    statusCode: 200,
    headers: {},
    body: "",
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    end(value) {
      this.body = value ?? "";
    },
  };
}

function makeRequest(overrides: Record<string, unknown> = {}) {
  return {
    method: "POST",
    headers: {
      "content-type": "application/json",
      host: "portfolio.test",
      origin: "https://portfolio.test",
    },
    body: {
      name: "Awa",
      email: "awa@example.com",
      message: "Bonjour Kenneth, parlons de mon projet web.",
    },
    ...overrides,
  } as unknown as IncomingMessage & { body?: unknown };
}

async function withBrevoEnvironment(
  values: { apiKey?: string; senderEmail?: string },
  run: () => Promise<void>,
) {
  const previous = {
    apiKey: process.env.BREVO_API_KEY,
    senderEmail: process.env.BREVO_SENDER_EMAIL,
    senderName: process.env.BREVO_SENDER_NAME,
  };

  if (values.apiKey === undefined) delete process.env.BREVO_API_KEY;
  else process.env.BREVO_API_KEY = values.apiKey;

  if (values.senderEmail === undefined) delete process.env.BREVO_SENDER_EMAIL;
  else process.env.BREVO_SENDER_EMAIL = values.senderEmail;

  delete process.env.BREVO_SENDER_NAME;

  try {
    await run();
  } finally {
    if (previous.apiKey === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = previous.apiKey;

    if (previous.senderEmail === undefined) delete process.env.BREVO_SENDER_EMAIL;
    else process.env.BREVO_SENDER_EMAIL = previous.senderEmail;

    if (previous.senderName === undefined) delete process.env.BREVO_SENDER_NAME;
    else process.env.BREVO_SENDER_NAME = previous.senderName;
  }
}

test("contact endpoint only accepts POST requests", async () => {
  const response = makeResponse();
  await contactHandler(
    makeRequest({ method: "GET" }),
    response as unknown as ServerResponse,
  );

  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.allow, "POST");
});

test("contact endpoint rejects cross-origin requests", async () => {
  const response = makeResponse();
  await contactHandler(
    makeRequest({
      headers: {
        "content-type": "application/json",
        host: "portfolio.test",
        origin: "https://attacker.test",
      },
    }),
    response as unknown as ServerResponse,
  );

  assert.equal(response.statusCode, 403);
});

test("contact endpoint validates the honeypot before requiring Brevo configuration", async () => {
  await withBrevoEnvironment({}, async () => {
    const response = makeResponse();
    await contactHandler(
      makeRequest({ body: { website: "filled-by-a-bot" } }),
      response as unknown as ServerResponse,
    );

    assert.equal(response.statusCode, 200);
    assert.deepEqual(JSON.parse(response.body), { ok: true });
  });
});

test("contact endpoint returns a clear inactive state when Brevo is not configured", async () => {
  await withBrevoEnvironment({}, async () => {
    const response = makeResponse();
    await contactHandler(
      makeRequest(),
      response as unknown as ServerResponse,
    );

    assert.equal(response.statusCode, 503);
    assert.match(response.body, /n'est pas encore activé/);
  });
});

test("contact endpoint logs a safe Brevo rejection diagnostic without exposing provider details", async () => {
  await withBrevoEnvironment(
    { apiKey: "test-only-api-key", senderEmail: "sender@example.com" },
    async () => {
      const originalFetch = globalThis.fetch;
      const originalConsoleError = console.error;
      let logged: unknown[] = [];

      globalThis.fetch = async () =>
        Response.json(
          { code: "unauthorized", message: "Key not found" },
          { status: 401 },
        );
      console.error = (...args: unknown[]) => {
        logged = args;
      };

      try {
        const response = makeResponse();
        await contactHandler(
          makeRequest(),
          response as unknown as ServerResponse,
        );

        assert.equal(response.statusCode, 502);
        assert.match(response.body, /Brevo n'a pas accepté l'envoi/);
        assert.doesNotMatch(response.body, /Key not found|unauthorized/);
        assert.equal(logged[0], "[api/contact] Brevo rejected the email request");
        assert.deepEqual(logged[1], {
          status: 401,
          code: "unauthorized",
          message: "Key not found",
        });
        assert.doesNotMatch(JSON.stringify(logged), /test-only-api-key/);
      } finally {
        globalThis.fetch = originalFetch;
        console.error = originalConsoleError;
      }
    },
  );
});

test("contact endpoint sends the validated payload to Brevo without exposing its API key", async () => {
  await withBrevoEnvironment(
    { apiKey: "test-only-api-key", senderEmail: "sender@example.com" },
    async () => {
      const originalFetch = globalThis.fetch;
      let capturedUrl = "";
      let capturedHeaders: HeadersInit | undefined;
      let capturedBody: Record<string, unknown> | undefined;

      globalThis.fetch = async (input, init) => {
        capturedUrl = String(input);
        capturedHeaders = init?.headers;
        capturedBody = JSON.parse(String(init?.body)) as Record<string, unknown>;
        return new Response(null, { status: 201 });
      };

      try {
        const response = makeResponse();
        await contactHandler(
          makeRequest(),
          response as unknown as ServerResponse,
        );

        assert.equal(response.statusCode, 200);
        assert.deepEqual(JSON.parse(response.body), { ok: true });
        assert.equal(capturedUrl, "https://api.brevo.com/v3/smtp/email");

        const headers = new Headers(capturedHeaders);
        assert.equal(headers.get("api-key"), "test-only-api-key");

        assert.deepEqual(capturedBody?.to, [
          { email: "kpanoukenneth125@gmail.com", name: "KPANOU Kenneth Yissé" },
        ]);
        assert.deepEqual(capturedBody?.replyTo, {
          email: "awa@example.com",
          name: "Awa",
        });
      } finally {
        globalThis.fetch = originalFetch;
      }
    },
  );
});
