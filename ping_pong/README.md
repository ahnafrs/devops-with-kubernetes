# Ping-Pong Application (Argo Rollouts Canary)

Deployed in the `exercises` namespace using Argo Rollouts (`Rollout`) with a Prometheus-backed `AnalysisTemplate` (`cpu-usage-rate`) monitoring the 5-minute CPU usage rate sum of all containers in the `exercises` namespace and automatically reverting updates if CPU exceeds the threshold.

## Deploy
```bash
kubectl apply -f manifests/analysistemplate.yaml
kubectl apply -f manifests/rollout.yaml
kubectl get rollouts,analysisruns,pods -n exercises
```