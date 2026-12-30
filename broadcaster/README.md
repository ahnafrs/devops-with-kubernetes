# Broadcaster Service (Exercise 4.6)

Subscribes to NATS subject `todos.events` using queue group `broadcaster-workers` (scaled to 6 replicas with zero duplicate deliveries) and forwards each todo creation/update event as `{ "user": "bot", "message": "..." }` to the configured generic `WEBHOOK_URL`.

## Verify 6 Replicas & Single Delivery
```bash
kubectl get pods -l app=broadcaster -n project
kubectl logs -l app=broadcaster -n project --tail=20
```