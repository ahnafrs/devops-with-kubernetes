# Todo Backend

Runs in the `project` namespace and persists todos in a PostgreSQL StatefulSet (`todo-postgres-ss`) using `ConfigMap` (`todo-config`) and `Secret` (`todo-postgres-secret`).

## Build & Push
```bash
docker build -t ahnafrs/todo-backend:2.8 .
docker push ahnafrs/todo-backend:2.8
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
kubectl get sts,pvc,all -n project
```