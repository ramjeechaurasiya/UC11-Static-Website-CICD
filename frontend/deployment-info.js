const environment = import.meta.env.VITE_APP_ENV || "LOCAL";
const version = import.meta.env.VITE_APP_VERSION || "dev";
const commit = import.meta.env.VITE_COMMIT_SHA || "not-available";

const environmentElement = document.getElementById("deployEnvironment");
const versionElement = document.getElementById("deployVersion");
const commitElement = document.getElementById("deployCommit");

if (environmentElement) {
  environmentElement.textContent = environment.toUpperCase();
}

if (versionElement) {
  versionElement.textContent = version;
}

if (commitElement) {
  commitElement.textContent = commit.substring(0, 7);
}