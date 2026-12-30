# Exercise 5.8: CNCF Cloud Native Landscape

![CNCF Cloud Native Landscape Circled](./cncf-landscape-circled.png)

## Directly Used (Red Circles)
1. **Kubernetes** — Core container orchestration platform used across Chapters 1–6.
2. **Docker / Docker Hub** — Used to build, run, and host container images throughout Chapters 1–6 (and outside of the course).
3. **K3s (via k3d)** — Lightweight Kubernetes distribution used locally in Chapters 2, 3, and 6 (Exercises 1.1–2.10, 5.6–5.7).
4. **Google Kubernetes Engine (GKE)** — Managed cloud Kubernetes cluster used in Chapters 4, 5, and 6 (Exercises 3.1–5.4).
5. **Helm** — Used to install Prometheus, Loki, Grafana, Alloy, NATS, Istio, and Kiali (Chapters 3, 5, and 6).
6. **Prometheus** — Used for cluster metrics, PromQL queries, Argo Rollouts analysis, and Kiali visualization (Exercises 2.10, 4.3, 4.4, 5.2, 5.3).
7. **Grafana** — Used to visualize Prometheus metrics and Loki container logs (Exercise 2.10).
8. **PostgreSQL** — Deployed as StatefulSets for `ping_pong` and `todo_backend` persistence (Exercises 2.7–5.7).
9. **NGINX** — Used to serve HTML in the `DummySite` controller (Exercise 5.1) and the Wikipedia init/sidecar pod (Exercise 5.4).
10. **GitHub Actions** — Used for CI/CD and GitOps deployment pipelines (Exercises 3.6–4.10).
11. **Argo (ArgoCD & Argo Rollouts)** — Used for Canary releases with AnalysisTemplates (Exercise 4.4) and GitOps delivery across staging/production and separate config repo (Exercises 4.7–4.10).
12. **NATS** — Used as the messaging queue between `todo_backend` and `broadcaster` microservices (Exercise 4.6).
13. **Istio** — Installed in Ambient Mode for mTLS service mesh and 75%/25% traffic splitting (Exercises 5.2–5.3).
14. **Knative** — Installed Knative Serving for scale-to-zero serverless workloads and deployed `ping_pong` as a Knative Service (Exercises 5.6–5.7).

## Indirectly Used / Dependencies (Blue Circles)
1. **containerd** — Indirectly used as the container runtime under Docker, K3s (`k3d`), and GKE nodes.
2. **CoreDNS** — Indirectly used inside Kubernetes (`kube-system`) for internal cluster DNS service discovery.
3. **etcd** — Indirectly used by the Kubernetes control plane on GKE to store cluster state.
4. **Flannel** — Indirectly used as the default CNI network plugin inside K3s (`k3d`).
5. **Traefik** — Indirectly used as the default Ingress controller bundled in K3s (`k3d`) in Chapters 2 and 3.
6. **Envoy** — Indirectly used as the underlying proxy inside Istio gateways/waypoints and Knative Kourier (Exercises 5.2, 5.3, 5.6, 5.7).
7. **gRPC** — Indirectly used as the internal RPC communication protocol by Kubernetes, etcd, Istio xDS, and Knative.