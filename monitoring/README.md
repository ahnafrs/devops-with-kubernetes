# Monitoring & Prometheus (Exercise 4.3)

Prometheus installed via Helm in the `monitoring` namespace (`prom-values.yaml`) and accessed locally with:
```bash
kubectl port-forward svc/prom-prometheus-server -n monitoring 9090:80
```

## PromQL Query (Exercise 4.3)
Number of pods created by StatefulSets in the `prometheus` namespace:
```promql
sum(kube_pod_info{namespace="prometheus", created_by_kind="StatefulSet"})
```