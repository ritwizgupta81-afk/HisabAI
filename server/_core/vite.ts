import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    // Managed Preview proxies HTTP reliably, but does not keep the Vite websocket open.
    // Disable HMR here to prevent the browser from repeatedly reporting a failed socket.
    hmr: false,
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    // Keep the file-serving limits of vite.config.ts; only the options above differ here.
    server: { ...viteConfig.server, ...serverOptions },
    appType: "custom",
  });

  // Serve a websocket-free compatibility module for Vite's transformed CSS.
  // The CSS plugin imports these exports even when hmr:false, so an empty
  // module would break the page with a missing-export SyntaxError.
  app.get("/@vite/client", (_req, res) => {
    res
      .status(200)
      .set({ "Content-Type": "application/javascript", "Cache-Control": "no-store" })
      .end(`
const styles = new Map();
export function createHotContext() {
  return {
    accept() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function updateStyle(id, content) {
  if (typeof document === "undefined") return;
  let style = styles.get(id) || document.querySelector('style[data-vite-dev-id="' + id + '"]');
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("data-vite-dev-id", id);
    document.head.appendChild(style);
    styles.set(id, style);
  }
  style.textContent = content;
}
export function removeStyle(id) {
  const style = styles.get(id) || document.querySelector('style[data-vite-dev-id="' + id + '"]');
  style?.remove();
  styles.delete(id);
}
`);
  });
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      // Vite 7 can still inject /@vite/client in middleware mode even when hmr:false.
      // Managed Preview does not proxy Vite's websocket, so remove that client explicitly.
      const page = (await vite.transformIndexHtml(url, template)).replace(
        /\s*<script type="module" src="\/\@vite\/client"><\/script>/,
        "",
      );
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  app.use(express.static(distPath));

  // the app's not-found page keeps a real 404 status for crawlers
  app.get("/404", (_req, res) => {
    res.status(404).sendFile(path.resolve(distPath, "index.html"));
  });

  // fall through to index.html if the file doesn't exist
  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
