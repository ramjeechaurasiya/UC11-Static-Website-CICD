
import { defineConfig } from "vite";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function deploymentMetadata() {
  return {
    name: "crave-deployment-metadata",

    transformIndexHtml(html) {
      const environment = escapeHtml(
        process.env.VITE_APP_ENV || "LOCAL"
      ).toUpperCase();

      const version = escapeHtml(
        process.env.VITE_APP_VERSION || "dev"
      );

      const commit = escapeHtml(
        (process.env.VITE_COMMIT_SHA || "-------").slice(0, 7)
      );

      return html
        .replace(
          /(<strong id="deployEnvironment">)[^<]*(<\/strong>)/,
          `$1${environment}$2`
        )
        .replace(
          /(<strong id="deployVersion">)[^<]*(<\/strong>)/,
          `$1${version}$2`
        )
        .replace(
          /(<strong id="deployCommit">)[^<]*(<\/strong>)/,
          `$1${commit}$2`
        );
    },
  };
}

export default defineConfig({
  base: "/",

  plugins: [deploymentMetadata()],

  build: {
    outDir: "dist",
  },
});
