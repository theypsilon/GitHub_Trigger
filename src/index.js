export default {
  async scheduled(controller, env) {
    const jobs = env.WORKFLOWS.filter((job) => job.cron === controller.cron);
    if (jobs.length === 0) {
      throw new Error(`No entry in WORKFLOWS uses the cron "${controller.cron}"`);
    }

    // allSettled, so that one failing workflow doesn't prevent the others from being triggered.
    const results = await Promise.allSettled(jobs.map((job) => dispatch(job, env)));

    const errors = results.filter((r) => r.status === "rejected").map((r) => r.reason.message);
    if (errors.length > 0) {
      // Throwing marks the cron run as failed in the Cloudflare dashboard.
      throw new Error(errors.join("\n"));
    }
  },
};

async function dispatch({ repo, workflow, token, ref = "main", inputs }, env) {
  const name = `${repo}/${workflow}@${ref}`;
  if (!env[token]) {
    throw new Error(`${name}: the secret "${token}" is not set`);
  }

  const response = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/${workflow}/dispatches`, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${env[token]}`,
      "User-Agent": "cloudflare-worker",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify({ ref, inputs }),
  });

  if (!response.ok) {
    throw new Error(`${name}: GitHub answered ${response.status} ${await response.text()}`);
  }
  console.log(`${name}: triggered`);
}
