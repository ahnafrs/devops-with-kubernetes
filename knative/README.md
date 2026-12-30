# Exercise 5.6: Trying Serverless with Knative Serving

Installed Knative Serving (`knative-v1.21.1`) with Kourier networking and Magic DNS (`sslip.io`) on a local `k3d` cluster (`rancher/k3s:v1.34.1-k3s1` with Traefik disabled).

## Verified Features
- Deployed Knative Service (`hello.yaml`) and verified automatic scale-to-zero and scale-up on demand.
- Deployed a second revision (`hello-v2.yaml`) with 50% / 50% traffic splitting between `hello-00001` (`Hello First!`) and `hello-00002` (`Hello Second!`).