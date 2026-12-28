# Todo Backend

Runs in the `project` namespace with PostgreSQL persistence, full request/todo logging, and backend validation blocking todos over 140 characters (monitored via Loki & Grafana).

## Build & Push
```bash
docker build -t ahnafrs/todo-backend:2.10 .
docker push ahnafrs/todo-backend:2.10
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
```