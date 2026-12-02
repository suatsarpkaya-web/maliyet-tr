const projectRef = "qbuigwfbdflkgqeujhhp";
const appUrl = "https://istanbul-butce.vercel.app/";
const storageBase = `https://${projectRef}.supabase.co/storage/v1/object/public/site`;

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
};

const securityHeaders = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};

Deno.serve(async (request) => {
  const url = new URL(request.url);
  let path = url.pathname.replace(/^\/site\/?/, "").replace(/^\/+/, "");

  if (path === "functions/v1/site" || path === "functions/v1/site/") {
    path = "";
  }

  if (path.startsWith("functions/v1/site/")) {
    path = path.replace(/^functions\/v1\/site\//, "");
  }

  if (!path || path === "index.html") {
    return new Response(null, {
      status: 302,
      headers: {
        ...securityHeaders,
        "cache-control": "no-store",
        "location": appUrl,
      },
    });
  }

  const response = await fetch(`${storageBase}/${path}`);
  if (!response.ok) {
    return new Response("Bulunamadı", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        ...securityHeaders,
      },
    });
  }

  const extension = path.substring(path.lastIndexOf(".")).toLowerCase();
  return new Response(response.body, {
    status: response.status,
    headers: {
      "content-type": contentTypes[extension] || "application/octet-stream",
      "cache-control": "public, max-age=300",
      "access-control-allow-origin": "*",
      ...securityHeaders,
    },
  });
});
