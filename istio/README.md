# Exercise 5.2: Getting Started with Istio Service Mesh (Ambient Mode)

Installed Istio in **Ambient Mode** (`istio-base`, `istiod`, `istio-cni`, `ztunnel`) and **Kiali** in the `istio-system` namespace on GKE (`dwk-cluster`), connected to the existing Prometheus instance at `http://prom-prometheus-server.monitoring:80`.

## Steps Performed
1. Installed Istio Ambient Mode via Helm (`https://blob.istio.io/istio-release/charts`, `--set profile=ambient --set global.platform=gke`).
2. Installed Kiali via Helm configured with `external_services.prometheus.url=http://prom-prometheus-server.monitoring:80`.
3. Deployed the Istio Bookinfo sample application (`bookinfo.yaml`, `bookinfo-versions.yaml`, `bookinfo-gateway.yaml`).
4. Added the `default` namespace to the ambient mesh with `kubectl label namespace default istio.io/dataplane-mode=ambient`.
5. Generated traffic to `/productpage` and verified mTLS-secured service-to-service communication in Kiali.
6. Cleaned up the Bookinfo sample application.

![Kiali Bookinfo Graph](./kiali-bookinfo.png)