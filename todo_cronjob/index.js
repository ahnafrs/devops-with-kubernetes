const WIKI_RANDOM_URL = process.env.WIKI_RANDOM_URL;
const TODOS_API_URL = process.env.TODOS_API_URL;
const MAX_TODO_LENGTH = Number(process.env.MAX_TODO_LENGTH || 140);

if (!WIKI_RANDOM_URL || !TODOS_API_URL) {
  throw new Error('WIKI_RANDOM_URL and TODOS_API_URL environment variables are required');
}

const getRandomWikiUrl = async () => {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const res = await fetch(WIKI_RANDOM_URL, {
      redirect: 'manual',
      headers: {
        'User-Agent': 'DevOpsWithKubernetesTodoBot/1.0 (https://github.com/ahnafrs/devops-with-kubernetes)',
      },
    });
    const location = res.headers.get('location');
    if (!location) {
      throw new Error(`No location header received (status ${res.status})`);
    }
    const text = `Read ${location}`;
    if (text.length <= MAX_TODO_LENGTH) {
      return text;
    }
    console.log(`Attempt ${attempt}: URL too long (${text.length} chars), retrying...`);
  }
  throw new Error('Could not find a Wikipedia URL within max todo length');
};

const run = async () => {
  const todoText = await getRandomWikiUrl();
  console.log(`Creating todo: ${todoText}`);

  const response = await fetch(TODOS_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: todoText }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Failed to create todo (${response.status}): ${body}`);
  }

  const created = await response.json();
  console.log('Successfully created todo:', created);
};

run().catch((err) => {
  console.error('CronJob failed:', err.message);
  process.exit(1);
});