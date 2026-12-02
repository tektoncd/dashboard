# Tekton Dashboard Official Release Cheat Sheet

These steps provide a no-frills guide to performing an official release
of Tekton Dashboard. To follow these steps you'll need a checkout of
the dashboard repo, a terminal window and a text editor.

1. Select the commit you would like to build the release from on the [`main` branch](https://github.com/tektoncd/dashboard/commits/main), usually the most recent commit

2. Create a release branch named `release-v<version number>.x`, e.g. `release-v0.75.x`, from that commit

   For LTS releases, add the `-lts` suffix to the branch name, e.g. `release-v0.74.x-lts`

   Pipelines-as-Code automatically detects the branch creation and triggers the release pipeline ( `.tekton/release.yaml` ). The version is derived from the branch name (e.g. `release-v0.75.x` → `v0.75.0` ).

3. Monitor the PipelineRun on the [Tekton Dashboard](https://tekton.infra.tekton.dev/#/namespaces/releases-dashboard/pipelineruns) or via `tkn pac logs -n releases-dashboard -L`.

4. Once the PipelineRun is complete, check the `report-bucket` Task for published manifest URLs:

    ```
    Read-only: https://infra.tekton.dev/tekton-releases/dashboard/previous/v0.75.0/release.yaml
    Read/write: https://infra.tekton.dev/tekton-releases/dashboard/previous/v0.75.0/release-full.yaml
    ```

    The URLs can be opened in the browser or via `curl` to download the release manifests.

5. The YAMLs and image(s) are now released! Anyone installing Tekton Dashboard `latest` will now get the new version. Time to create a new GitHub release announcement.

## Create a patch release

Sometimes we'll find bugs that we want to backport fixes for into previous releases
or discover things that were missing from a release that are required by upstream
consumers of a project. In that case we'll make a patch release. To make one:

1. On the PR for the change you want to backport add a comment:
   ```
   /cherrypick <branch>
   ```
   where `<branch>` is the target release branch.
   For example, to backport a fix to v0.43.x:
   ```
   /cherrypick release-v0.43.x-lts
   ```
   This will create a new PR cherry picking the relevant change onto the target branch.
2. Review the PR as normal
3. Repeat steps above for any other changes to be backported

> [!NOTE]
> Patch releases are automatically triggered by Pipelines-as-Code on pushes to existing release branches.
>
> Once the change is merged, follow steps 3 to 5 from the main release instructions above.

## Create a release announcement

**TODO:** adapt the [create-draft-release](https://github.com/tektoncd/plumbing/blob/main/tekton/resources/release/base/github_release.yaml) `Task` used by tektoncd/pipeline for the Dashboard's needs

Creating the release announcement is currently a manual process but will be automated in future.

1. [Draft a new release](https://github.com/tektoncd/dashboard/releases/new)

1. Copy the format from an existing release and insert details of the relevant changes and contributors.
   - You can find the Rekor UUID by running `rekor-cli search --sha $DASHBOARD_IMAGE_SHA`
   - For LTS releases ensure this is included in the title and description

1. Add any upgrade and deprecation notices as required.

1. Attach the release manifests to the release: `release.yaml` and `release-full.yaml`.

1. Once the release notes are ready, un-check the "This is a pre-release" checkbox since you're making a legit for-reals release!

1. Publish the GitHub release once all notes are correct and in order.

## Post-release tasks

1. If the release requires a new minimum version of Kubernetes,
   edit `install.md` on the `main` branch and add the new requirement in the
   "Pre-requisites" section

1. Edit `releases.md` on the `main` branch, add an entry for the release.
   - In case of a patch release, replace the latest release with the new one,
     including links to docs and examples. Append the new release to the list
     of patch releases as well.
   - In case of a minor or major release, add a new entry for the
     release, including links to docs
   - Check whether any release is EOL. If so, remove it.

1. Push & make PR for updated `releases.md` and `install.md`

1. Test the release that you just made against your own cluster (note `--context my-dev-cluster`):

     ```bash
     # Test latest
     kubectl --context my-dev-cluster apply --filename https://infra.tekton.dev/tekton-releases/dashboard/latest/release-full.yaml
     ```

     ```bash
     # Test backport
     kubectl --context my-dev-cluster apply --filename https://infra.tekton.dev/tekton-releases/dashboard/previous/v0.32.0/release-full.yaml
     ```

1. Announce the release in Slack channels #general, #announcements, and #dashboard.

1. Update [the plumbing repo](https://github.com/tektoncd/plumbing/blob/d244554a42d7b6a5f1180c58c513eeecc9febcde/tekton/cd/dashboard/overlays/oci-ci-cd/kustomization.yaml#L4) to deploy the latest version to the `tekton-ci-cd` cluster on OCI.

1. For major releases, update the [website sync config](https://github.com/tektoncd/website/blob/main/sync/config/dashboard.yaml) to include the new release branch at the top of the list.

Congratulations, you're done!

## Setup context

1. Configure `kubectl` to connect to the cluster:

    ```bash
    oci ce cluster create-kubeconfig --cluster-id $CLUSTER_OCID --file $HOME/.kube/config --region $CLUSTER_REGION --token-version 2.0.0 --kube-endpoint PUBLIC_ENDPOINT
    ```

2. Give the context a short memorable name such as `tekton-ci-cd`:

   ```bash
   kubectl config rename-context cluster-c3h3zdippcq tekton-ci-cd
   ```

## Important: Switch `kubectl` back to your own cluster by default.

```bash
kubectl config use-context my-dev-cluster
```

## Additional setup

If using `rekor-cli` for the first time and it is not installed, install it using the instructions at https://docs.sigstore.dev/logging/installation/
