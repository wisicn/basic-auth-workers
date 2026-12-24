export default {
  async fetch(request, env, ctx) {
    try {
      /**
       * @param {string} PRESHARED_AUTH_HEADER_KEY Custom header to check for key
       * @param {string} PRESHARED_AUTH_HEADER_VALUE Hard coded key value
       */
      const psk = request.headers.get(env.AUTH_HEADER_KEY);

      if (psk === env.AUTH_HEADER_VALUE) {
        // Correct preshared header key supplied. request.headers is immutable
        // in this runtime, so build a copy without the PSK header.
        const newHeaders = new Headers(request.headers);
        newHeaders.delete(env.AUTH_HEADER_KEY);
        return fetch(new Request(request, {
          headers: newHeaders
        }));
      }

      // Incorrect key supplied. Reject the request.
      return new Response("Deny Access", {
        status: 401,
        headers: {
          "WWW-Authenticate": "Basic realm=\"You must login\""
        }
      });
    } catch (err) {
      // Never let an exception escape: that produces a 1101 error in
      // Cloudflare. Fail closed with a 500 instead.
      console.error("Worker exception:", err);
      return new Response("Internal Server Error", { status: 500 });
    }
  },
};

