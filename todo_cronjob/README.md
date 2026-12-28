# Todo Wikipedia CronJob

Kubernetes CronJob running hourly (`0 * * * *`) in the `project` namespace. Fetches a random Wikipedia article URL from the `Location` header of `https://en.wikipedia.org/wiki/Special:Random` and creates a `Read <URL>` todo via `todo-backend-svc`.

## Build & Push
```bash
docker build -t ahnafrs/todo-cronjob:2.9 .
docker push ahnafrs/todo-cronjob:2.9
```

## Deploy & Manual Test
```bash
kubectl apply -f manifests
kubectl create job --from=cronjob/wiki-todo-cronjob wiki-todo-test -n project
kubectl logs job/wiki-todo-test -n project
```