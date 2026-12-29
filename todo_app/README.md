# Todo App (Kustomize + GKE)

Deployed to GKE in the `project` namespace via Kustomize (`kustomization.yaml` in repository root) and exposed with Kubernetes Gateway API (`todo-app-gateway`).

## Deploy to GKE
```bash
kubectl create namespace project
kubectl apply -k ..
kubectl get gateway todo-app-gateway -n project
```
Access via `http://<GATEWAY-IP>/`.

---

## Exercise 3.9: DBaaS (Google Cloud SQL) vs DIY (Postgres StatefulSet in GKE)

| Aspect | DBaaS (Google Cloud SQL) | DIY (Self-Hosted Postgres StatefulSet in GKE) |
| :--- | :--- | :--- |
| **Initialization Effort** | Very low — provisioned in minutes via Console, `gcloud`, or Terraform with networking, TLS, and storage pre-configured. | Moderate to high — requires writing and maintaining StatefulSet, Headless Service, PVC/StorageClass, Secrets, and connection retry logic. |
| **Initialization & Running Cost** | Higher baseline cost — you pay for dedicated Cloud SQL VM instances, storage, network egress, and extra for High Availability (HA) replicas. | Lower baseline cost for small workloads — reuses existing GKE node CPU/RAM, paying mainly for Persistent Disk storage. However, hidden engineering/operations time costs more at scale. |
| **Maintenance & Operations** | Minimal — Google handles OS/PostgreSQL minor patches, security updates, automated failover (HA), hardware replacement, and built-in metrics. | High — your team is responsible for Postgres upgrades, security patching, disk resizing, connection pooling, replication/HA setup, and recovering from pod/node/volume failures. |
| **Backups & Recovery** | Built-in and easy — automated daily backups, Point-in-Time Recovery (PITR) via transaction logs, retention policies, and one-click restore in the Console/CLI. | Manual setup — requires building and maintaining custom `pg_dump` CronJobs, managing cloud storage credentials/buckets, monitoring backup failures, and manually testing/running restore procedures. |
| **Control & Portability** | Lower control & higher vendor lock-in — restricted superuser access, limited custom Postgres extensions/OS tuning, tied to GCP APIs. | Full control & high portability — complete access to Postgres configuration, extensions, and versions; runs identically across local `k3d`, GKE, AWS EKS, or bare metal. |

### Pros & Cons Summary

**DBaaS (Google Cloud SQL)**
- **Pros:** Fast setup, low operational overhead, automated security updates, built-in HA/failover, effortless automated backups and Point-in-Time Recovery (PITR).
- **Cons:** Higher direct infrastructure cost (especially with HA), vendor lock-in to GCP, less low-level customization.

**DIY (Self-Hosted Postgres in Kubernetes)**
- **Pros:** Cheaper for small/dev workloads sharing existing cluster nodes, full control over Postgres versions/settings/extensions, cloud-agnostic and portable.
- **Cons:** Significant setup and ongoing maintenance effort, complex HA/failover configuration, manual backup/restore pipelines (`pg_dump` CronJobs) that are more error-prone if not regularly tested.

### Conclusion
For production workloads where data durability, uptime, and developer velocity matter most, **DBaaS (Google Cloud SQL)** is usually the better choice despite higher direct cloud bills. For learning, cost-constrained prototypes, or teams requiring deep database customization and multi-cloud portability, **DIY Postgres on Kubernetes** can be a reasonable alternative.