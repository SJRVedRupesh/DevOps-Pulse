import { spawn } from "node:child_process";

const args = process.argv.slice(2);
const nextArgs = args.length > 0 ? args : ["dev"];
const env = { ...process.env };
delete env.npm_config_workspace;
env.NEXT_IGNORE_INCORRECT_LOCKFILE = "1";

const child = spawn("npx", ["next", ...nextArgs], {
  stdio: "inherit",
  shell: true,
  env,
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
