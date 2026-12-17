import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'profile', 'config.json');
const DATA_DIR = path.join(ROOT, 'profile', 'data');
const OUTPUT_PATH = path.join(DATA_DIR, 'github.json');

const GRAPHQL_QUERY = `
query($login: String!) {
  user(login: $login) {
    followers {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
    repositories(
      first: 100
      ownerAffiliations: OWNER
      isFork: false
      orderBy: { field: UPDATED_AT, direction: DESC }
    ) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
  }
}
`;

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

function computeStreaks(days) {
  let longest = { length: 0, startDate: null, endDate: null, dates: [] };
  let run = [];

  for (const day of days) {
    if (day.count > 0) {
      run.push(day.date);
      if (run.length >= longest.length) {
        longest = {
          length: run.length,
          startDate: run[0],
          endDate: run[run.length - 1],
          dates: [...run],
        };
      }
    } else {
      run = [];
    }
  }

  let current = { length: 0, startDate: null, endDate: null };
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) {
    idx -= 1;
  }
  const currentDates = [];
  while (idx >= 0 && days[idx].count > 0) {
    currentDates.unshift(days[idx].date);
    idx -= 1;
  }
  if (currentDates.length > 0) {
    current = {
      length: currentDates.length,
      startDate: currentDates[0],
      endDate: currentDates[currentDates.length - 1],
    };
  }

  return { longest, current };
}

async function main() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    console.log('No GITHUB_TOKEN set — skipping GitHub API fetch. Render will use sample data.');
    process.exit(0);
  }

  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const username = config.username;

  console.log(`Fetching GitHub data for @${username}...`);
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': `${username}-profile-cards`,
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: { login: username },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub GraphQL request failed (${res.status}): ${body}`);
  }

  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }

  const user = json.data?.user;
  if (!user) {
    throw new Error(`GitHub user "${username}" not found.`);
  }

  const cc = user.contributionsCollection;
  const weeks = cc.contributionCalendar.weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVEL_MAP[day.contributionLevel] ?? 0,
    }))
  );
  const flatDays = weeks.flat();
  const streaks = computeStreaks(flatDays);

  let stars = 0;
  const langTotals = new Map();
  for (const repo of user.repositories.nodes) {
    stars += repo.stargazerCount ?? 0;
    for (const edge of repo.languages?.edges ?? []) {
      const name = edge.node.name;
      const prev = langTotals.get(name) ?? { name, color: edge.node.color || '#2563EB', bytes: 0 };
      prev.bytes += edge.size;
      langTotals.set(name, prev);
    }
  }

  const totalBytes = [...langTotals.values()].reduce((acc, item) => acc + item.bytes, 0);
  const languages = [...langTotals.values()]
    .sort((a, b) => b.bytes - a.bytes)
    .map((item) => ({
      ...item,
      percent: totalBytes > 0 ? (item.bytes / totalBytes) * 100 : 0,
    }));

  const payload = {
    fetchedAt: new Date().toISOString(),
    username,
    stats: {
      commits: (cc.totalCommitContributions ?? 0) + (cc.restrictedContributionsCount ?? 0),
      prs: cc.totalPullRequestContributions ?? 0,
      issues: cc.totalIssueContributions ?? 0,
      stars,
      repos: user.repositories.totalCount ?? 0,
      followers: user.followers?.totalCount ?? 0,
    },
    languages,
    calendar: {
      totalContributions: cc.contributionCalendar.totalContributions ?? 0,
      weeks,
    },
    streaks,
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`Saved GitHub data to ${path.relative(ROOT, OUTPUT_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
