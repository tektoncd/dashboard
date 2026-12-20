<!--
---
linkTitle: "ScheduledTemplates"
weight: 5
---
-->

# Tekton Dashboard ScheduledTemplates

This guide describes how the Tekton Dashboard displays `ScheduledTemplate` resources from Tekton Triggers.

A `ScheduledTemplate` ([TEP-0128: Scheduled Runs](https://github.com/tektoncd/community/blob/main/teps/0128-scheduled-runs.md)) creates resources such as `PipelineRun`s on a cron schedule. It uses the same parameters and resource templates as a `TriggerTemplate`. The Triggers controller turns each `ScheduledTemplate` into a Kubernetes `CronJob`. See the [Tekton Triggers ScheduledTemplates documentation](https://github.com/tektoncd/triggers/blob/main/docs/scheduledtemplates.md) for how to write one.

## Requirements

`ScheduledTemplate` is an alpha resource in `triggers.tekton.dev/v1alpha1`. The Dashboard shows it only when both of these are true:

- Tekton Triggers is installed and detected by the Dashboard (see [Installing Tekton Dashboard](./install.md))
- the Kubernetes API server serves the `scheduledtemplates` resource in `triggers.tekton.dev/v1alpha1`, meaning the installed Triggers release includes the `ScheduledTemplate` CRD

The Dashboard checks this through Kubernetes API discovery. When the CRD is not installed, the **ScheduledTemplates** entry is hidden from the side nav and the rest of the Dashboard is unaffected.

The Dashboard uses the Triggers aggregated ClusterRoles to access `ScheduledTemplate`s, so no Dashboard RBAC change is needed. As with other resources, a user who isn't allowed to list `scheduledtemplates` in a namespace sees a `Forbidden` message.

## List page

Select **ScheduledTemplates** under **Tekton resources** in the side nav to list `ScheduledTemplate`s in the selected namespace, or in all namespaces. You can filter the list by label, as on other resource list pages.

URLs:

- `#/scheduledtemplates` lists `ScheduledTemplate`s in all namespaces
- `#/namespaces/<namespace>/scheduledtemplates` lists them in one namespace

## Details page

Select a `ScheduledTemplate` in the list to open its details page, at `#/namespaces/<namespace>/scheduledtemplates/<name>`.

### Overview

Along with the usual metadata (date created, labels and namespace), the **Overview** tab shows each of the following fields when it is set:

| Field | Source | Description |
|-------|--------|-------------|
| Schedule | `spec.schedule` | The cron expression, for example `0 0 * * *` |
| TriggerTemplate | `spec.ref` | The `TriggerTemplate` this `ScheduledTemplate` uses, linked to its details page |
| ServiceAccount | `spec.serviceAccountName` | The ServiceAccount the scheduled `CronJob` pod runs as |
| Timeout | `spec.timeout` | The longest a single scheduled run may take |
| CloudEvent sink | `spec.cloudEventSink` | Where CloudEvents about scheduled runs are sent |
| Ready | `Ready` condition | Whether the schedule is set up, with the condition message |
| CronJob | `status.cronJobName` | The name of the `CronJob` the controller created |
| Last run | `LastRunSucceeded` condition | The result of the most recent run, for example `Completed: Job <name> completed` |
| Last scheduled | `status.lastScheduleTime` | When the schedule last started a run |
| Last successful | `status.lastSuccessfulTime` | When a run last succeeded |
| Last failed | `status.lastFailedTime` | When a run last failed |
| Active Jobs | `status.active` | The Jobs running at the moment |

The times are shown as relative times (for example "5 minutes ago"), with the full timestamp in a tooltip.

When the `ScheduledTemplate` defines its templates inline instead of using `spec.ref`, the **Overview** tab also shows the same tables as the `TriggerTemplate` details page:

- **Parameters**: the name, default value and description of each parameter
- **Resource templates**: the name and kind of each resource template. Expand a row to see its YAML.

When `spec.ref` is set, follow the **TriggerTemplate** link to see the parameters and resource templates.

### YAML

The **YAML** tab shows the full `ScheduledTemplate` resource, including its `status`.

## Example

To try it, apply the [example ScheduledTemplate](https://github.com/tektoncd/triggers/tree/main/examples/v1alpha1/scheduledtemplate) from the Tekton Triggers repository:

```bash
kubectl apply -f examples/v1alpha1/scheduledtemplate/rbac.yaml
kubectl apply -f examples/v1alpha1/scheduledtemplate/scheduledtemplate.yaml
```

Then open **ScheduledTemplates** in the Dashboard. After the first scheduled run, the **Overview** tab shows the last run result and times, and the runs it creates appear under **PipelineRuns** or **TaskRuns**.
