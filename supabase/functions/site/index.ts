const projectRef = "qbuigwfbdflkgqeujhhp";
const storageBase = `https://${projectRef}.supabase.co/storage/v1/object/public/site`;

const contentTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
};

Deno.serve(async (request) => {
  const url = new URL(request.url);
  let path = url.pathname.replace(/^\/site\/?/, "").replace(/^\/+/, "");

  if (!path || path === "functions/v1/site") {
    path = "index.html";
  }

  if (path.startsWith("functions/v1/site/")) {
    path = path.replace(/^functions\/v1\/site\//, "");
  }

  if (!path) {
    path = "index.html";
  }

  const response = await fetch(`${storageBase}/${path}`);
  if (!response.ok) {
    return new Response("Bulunamadı", {
      status: 404,
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-content-type-options": "nosniff",
        "x-frame-options": "DENY",
        "referrer-policy": "strict-origin-when-cross-origin",
        "permissions-policy": "camera=(), microphone=(), geolocation=()",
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
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "referrer-policy": "strict-origin-when-cross-origin",
      "permissions-policy": "camera=(), microphone=(), geolocation=()",
    },
  });
});
