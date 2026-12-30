const fs = require('fs');
const https = require('https');

const K8S_HOST = process.env.KUBERNETES_SERVICE_HOST;
const K8S_PORT = process.env.KUBERNETES_SERVICE_PORT || 443;
const TOKEN = fs.readFileSync('/var/run/secrets/kubernetes.io/serviceaccount/token', 'utf8').trim();
const CA = fs.readFileSync('/var/run/secrets/kubernetes.io/serviceaccount/ca.crt');

function k8sRequest(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const headers = {
      Authorization: `Bearer ${TOKEN}`,
      Accept: 'application/json',
    };
    if (payload) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = https.request(
      {
        hostname: K8S_HOST,
        port: K8S_PORT,
        path,
        method,
        ca: CA,
        headers,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode, body: data });
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function createOrIgnore(path, resource, label) {
  const res = await k8sRequest('POST', path, resource);
  if (res.status === 201 || res.status === 200) {
    console.log(`Created ${label}`);
  } else if (res.status === 409) {
    console.log(`${label} already exists, skipping`);
  } else {
    throw new Error(`Failed to create ${label} (${res.status}): ${res.body}`);
  }
}

async function handleDummySite(dummySite) {
  const name = dummySite.metadata.name;
  const namespace = dummySite.metadata.namespace || 'default';
  const uid = dummySite.metadata.uid;
  const websiteUrl = dummySite.spec && dummySite.spec.website_url;

  if (!websiteUrl) {
    console.error(`DummySite ${namespace}/${name} has no website_url`);
    return;
  }

  console.log(`Processing DummySite ${namespace}/${name} for URL: ${websiteUrl}`);

  const response = await fetch(websiteUrl, {
    headers: {
      'User-Agent': 'DummySite-Controller/1.0 (DevOps with Kubernetes)',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${websiteUrl}: HTTP ${response.status}`);
  }

  let html = await response.text();
  if (Buffer.byteLength(html, 'utf8') > 900000) {
    html = html.slice(0, 900000);
  }

  const ownerReferences = [
    {
      apiVersion: 'stable.dwk/v1',
      kind: 'DummySite',
      name,
      uid,
    },
  ];

  const configMapName = `${name}-html`;
  const appLabel = `${name}-dummysite`;

  const configMap = {
    apiVersion: 'v1',
    kind: 'ConfigMap',
    metadata: {
      name: configMapName,
      namespace,
      ownerReferences,
    },
    data: {
      'index.html': html,
    },
  };

  const deployment = {
    apiVersion: 'apps/v1',
    kind: 'Deployment',
    metadata: {
      name: `${name}-dep`,
      namespace,
      ownerReferences,
    },
    spec: {
      replicas: 1,
      selector: {
        matchLabels: { app: appLabel },
      },
      template: {
        metadata: {
          labels: { app: appLabel },
        },
        spec: {
          containers: [
            {
              name: 'nginx',
              image: 'nginx:alpine',
              ports: [{ containerPort: 80 }],
              resources: {
                requests: { cpu: '20m', memory: '32Mi' },
                limits: { cpu: '100m', memory: '64Mi' },
              },
              volumeMounts: [
                {
                  name: 'site-html',
                  mountPath: '/usr/share/nginx/html',
                },
              ],
            },
          ],
          volumes: [
            {
              name: 'site-html',
              configMap: {
                name: configMapName,
              },
            },
          ],
        },
      },
    },
  };

  const service = {
    apiVersion: 'v1',
    kind: 'Service',
    metadata: {
      name: `${name}-svc`,
      namespace,
      ownerReferences,
    },
    spec: {
      type: 'LoadBalancer',
      selector: { app: appLabel },
      ports: [
        {
          port: 80,
          targetPort: 80,
          protocol: 'TCP',
        },
      ],
    },
  };

  await createOrIgnore(`/api/v1/namespaces/${namespace}/configmaps`, configMap, `ConfigMap ${namespace}/${configMapName}`);
  await createOrIgnore(`/apis/apps/v1/namespaces/${namespace}/deployments`, deployment, `Deployment ${namespace}/${name}-dep`);
  await createOrIgnore(`/api/v1/namespaces/${namespace}/services`, service, `Service ${namespace}/${name}-svc`);

  console.log(`DummySite ${namespace}/${name} is ready!`);
}

function watchDummySites() {
  console.log('Watching DummySite resources at /apis/stable.dwk/v1/dummysites?watch=true ...');

  const req = https.request(
    {
      hostname: K8S_HOST,
      port: K8S_PORT,
      path: '/apis/stable.dwk/v1/dummysites?watch=true',
      method: 'GET',
      ca: CA,
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        Accept: 'application/json',
      },
    },
    (res) => {
      if (res.statusCode !== 200) {
        console.error(`Watch returned status ${res.statusCode}, retrying in 5s...`);
        res.resume();
        setTimeout(watchDummySites, 5000);
        return;
      }

      let buffer = '';
      res.on('data', (chunk) => {
        buffer += chunk.toString('utf8');
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);
            if (event.type === 'ADDED' && event.object) {
              handleDummySite(event.object).catch((err) => {
                console.error('Error handling DummySite:', err.message);
              });
            } else if (event.type === 'DELETED' && event.object) {
              console.log(`DummySite ${event.object.metadata.namespace}/${event.object.metadata.name} deleted (owned resources cleaned up automatically)`);
            }
          } catch (err) {
            console.error('Failed to parse watch event:', err.message);
          }
        }
      });

      res.on('end', () => {
        console.log('Watch stream ended, reconnecting in 3s...');
        setTimeout(watchDummySites, 3000);
      });
    }
  );

  req.on('error', (err) => {
    console.error('Watch request error:', err.message);
    setTimeout(watchDummySites, 5000);
  });

  req.end();
}

watchDummySites();