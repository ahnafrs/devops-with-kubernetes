# Todo Database Backup CronJob

Kubernetes CronJob running once every 24 hours (`0 0 * * *`) in the `project` namespace. Runs `pg_dump` against the todo PostgreSQL StatefulSet and uploads the `.sql` dump to Google Cloud Storage (`gs://ahnafrs-dwk-backup-519212`) using a Kubernetes Secret (`storage-sa-key`) created manually via CLI (not stored in Git).

## Manual Test
```bash
kubectl create job --from=cronjob/postgres-backup-cronjob postgres-backup-test -n project
kubectl logs job/postgres-backup-test -n project
gcloud storage ls gs://ahnafrs-dwk-backup-519212
```