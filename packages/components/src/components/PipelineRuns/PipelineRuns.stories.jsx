/*
Copyright 2019-2025 The Tekton Authors
Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at
    http://www.apache.org/licenses/LICENSE-2.0
Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/

import { getStatus } from '@tektoncd/dashboard-utils';
import { action } from 'storybook/actions';
import { TrashCan as Delete } from '@carbon/react/icons';
import { Dropdown } from '@carbon/react';
import { withRouter } from 'storybook-addon-remix-react-router';

import StatusIcon from '../StatusIcon';
import PipelineRuns from '.';

function getFilters(showFilters) {
  return showFilters ? (
    <Dropdown
      id="status-filter"
      initialSelectedItem="All"
      items={['All', 'Succeeded', 'Failed']}
      label="Status"
      titleText="Status:"
      type="inline"
    />
  ) : null;
}

export default {
  component: PipelineRuns,
  decorators: [withRouter()],
  title: 'PipelineRuns'
};

export const Default = () => (
  <PipelineRuns
    getPipelineRunURL={({ namespace, pipelineRunName }) =>
      namespace ? `to-pipelineRun-${namespace}/${pipelineRunName}` : null
    }
    getPipelineRunsByPipelineURL={({ namespace, pipelineName }) =>
      namespace
        ? `to-pipeline-${namespace}/${pipelineName}`
        : `to-pipeline/${pipelineName}`
    }
    createPipelineRunTimestamp={pipelineRun =>
      getStatus(pipelineRun).lastTransitionTime ||
      pipelineRun.metadata.creationTimestamp
    }
    selectedNamespace="default"
    getRunActions={() => [
      {
        actionText: 'Cancel',
        action: resource => resource,
        disable: resource =>
          resource.status && resource.status.conditions[0].reason !== 'Running',
        modalProperties: {
          heading: 'cancel',
          primaryButtonText: 'ok',
          secondaryButtonText: 'no',
          body: resource => `cancel pipelineRun ${resource.metadata.name}`
        }
      }
    ]}
    pipelineRuns={[
      {
        metadata: {
          name: 'pipeline-run-20190816124708',
          namespace: 'cb4552a6-b2d7-45e2-9773-3d4ca33909ff',
          uid: '7c266264-4d4d-45e3-ace0-041be8f7d06e',
          creationTimestamp: '2019-08-16T12:48:00Z'
        },
        spec: {
          pipelineRef: {
            name: 'pipeline'
          }
        },
        status: {
          conditions: [
            {
              lastTransitionTime: '2019-08-16T12:49:28Z',
              message: 'All Tasks have completed executing',
              reason: 'Succeeded',
              status: 'True',
              type: 'Succeeded'
            }
          ]
        }
      },
      {
        metadata: {
          name: 'pipeline-run-20190816170431',
          namespace: '21cf1eac-7392-4e67-a4d0-f654506fe04d',
          uid: 'a7812005-f766-4877-abd4-b3d418b04f66',
          creationTimestamp: '2019-08-16T17:09:12Z',
          labels: {
            'triggers.tekton.dev/eventlistener': 'tekton-nightly',
            'triggers.tekton.dev/trigger': 'dashboard-nightly-release'
          }
        },
        spec: {
          pipelineRef: {
            name: 'pipeline'
          }
        },
        status: {
          conditions: [
            {
              lastTransitionTime: '2019-08-16T17:10:49Z',
              message: 'Not all Tasks have completed executing',
              reason: 'Running',
              status: 'Unknown',
              type: 'Succeeded'
            }
          ]
        }
      },
      {
        apiVersion: 'tekton.dev/v1alpha1',
        kind: 'PipelineRun',
        metadata: {
          name: 'output-pipeline-run',
          creationTimestamp: '2019-10-09T17:10:49Z',
          uid: '01cb5ea7-0158-4031-bc70-6bf017533a94'
        },
        spec: {
          pipelineRef: {
            name: 'output-pipeline'
          },
          serviceAccountName: 'default'
        }
      }
    ]}
    cancelPipelineRun={() => {}}
  />
);

export const NoPipelineLink = () => (
  <PipelineRuns
    getPipelineRunURL={({ namespace, pipelineRunName }) =>
      namespace ? `to-pipelineRun-${namespace}/${pipelineRunName}` : null
    }
    getPipelineRunsByPipelineURL={() => null}
    createPipelineRunTimestamp={pipelineRun =>
      getStatus(pipelineRun).lastTransitionTime ||
      pipelineRun.metadata.creationTimestamp
    }
    selectedNamespace="default"
    getRunActions={() => [
      {
        actionText: 'Cancel',
        action: resource => resource,
        disable: resource =>
          resource.status && resource.status.conditions[0].reason !== 'Running',
        modalProperties: {
          heading: 'cancel',
          primaryButtonText: 'ok',
          secondaryButtonText: 'no',
          body: resource => `cancel pipelineRun ${resource.metadata.name}`
        }
      }
    ]}
    pipelineRuns={[
      {
        metadata: {
          name: 'pipeline-run-20190816124708',
          namespace: 'cb4552a6-b2d7-45e2-9773-3d4ca33909ff',
          uid: '7c266264-4d4d-45e3-ace0-041be8f7d06e',
          creationTimestamp: '2019-08-16T12:48:00Z'
        },
        spec: {
          pipelineRef: {
            name: 'pipeline'
          }
        },
        status: {
          conditions: [
            {
              lastTransitionTime: '2019-08-16T12:49:28Z',
              message: 'All Tasks have completed executing',
              reason: 'Succeeded',
              status: 'True',
              type: 'Succeeded'
            }
          ]
        }
      },
      {
        apiVersion: 'tekton.dev/v1alpha1',
        kind: 'PipelineRun',
        metadata: {
          name: 'output-pipeline-run',
          namespace: '61fe5520-a56e-4c1d-b7c3-d933b0f3c6a8',
          creationTimestamp: '2019-10-09T17:10:49Z',
          uid: '905c1ab0-203d-49ce-ad8d-4553e5d06bf0'
        },
        spec: {
          serviceAccountName: 'default'
        }
      }
    ]}
    cancelPipelineRun={() => {}}
  />
);

export const BatchActions = () => (
  <PipelineRuns
    batchActionButtons={[
      { onClick: action('handleDelete'), text: 'Delete', icon: Delete }
    ]}
    selectedNamespace="default"
    getRunActions={() => [
      {
        actionText: 'An Action',
        action: resource => resource,
        modalProperties: {
          heading: 'An Action',
          primaryButtonText: 'OK',
          secondaryButtonText: 'Cancel',
          body: () => 'Do something interesting'
        }
      }
    ]}
    pipelineRuns={[
      {
        metadata: {
          name: 'pipeline-run-20190816124708',
          namespace: 'cb4552a6-b2d7-45e2-9773-3d4ca33909ff',
          creationTimestamp: '2019-08-16T12:48:00Z',
          uid: '93531810-1b80-4246-a2bd-ee146c448d13'
        },
        spec: {
          pipelineRef: {
            name: 'pipeline'
          }
        }
      },
      {
        apiVersion: 'tekton.dev/v1alpha1',
        kind: 'PipelineRun',
        metadata: {
          name: 'output-pipeline-run',
          namespace: 'default',
          creationTimestamp: '2019-10-09T17:10:49Z',
          uid: '77e0f4a3-40e5-46f1-84cc-ab7aa93c382c'
        },
        spec: {
          serviceAccountName: 'default'
        }
      }
    ]}
  />
);

export const HideColumns = {
  render: ({ showFilters }) => (
    <PipelineRuns
      columns={['run', 'status', 'time']}
      filters={getFilters(showFilters)}
      getRunActions={() => [
        {
          actionText: 'An Action',
          action: resource => resource,
          modalProperties: {
            heading: 'An Action',
            primaryButtonText: 'OK',
            secondaryButtonText: 'Cancel',
            body: () => 'Do something interesting'
          }
        }
      ]}
      pipelineRuns={[
        {
          metadata: {
            name: 'pipeline-run-20190816124708',
            namespace: 'cb4552a6-b2d7-45e2-9773-3d4ca33909ff',
            creationTimestamp: '2019-08-16T12:48:00Z',
            uid: 'c5ef252a-4635-46b5-ad7b-32c9e04cb6d2'
          },
          spec: {
            pipelineRef: {
              name: 'pipeline'
            }
          }
        }
      ]}
    />
  ),
  args: {
    showFilters: false
  }
};

export const CustomColumns = {
  render: ({ showFilters }) => (
    <PipelineRuns
      columns={['status', 'run', 'worker', 'time']}
      customColumns={{
        status: {
          getValue() {
            return (
              <div>
                <div className="tkn--definition">
                  <div className="tkn--status">
                    <StatusIcon /> Pending
                  </div>
                </div>
                <span>&nbsp;</span>
              </div>
            );
          }
        },
        worker: {
          header: 'Worker',
          getValue({ pipelineRun }) {
            const worker = pipelineRun.metadata.labels['example.com/worker'];
            return (
              <div>
                <span title={worker}>{worker}</span>
                <span>&nbsp;</span>
              </div>
            );
          }
        }
      }}
      filters={getFilters(showFilters)}
      getRunActions={() => [
        {
          actionText: 'An Action',
          action: resource => resource,
          modalProperties: {
            heading: 'An Action',
            primaryButtonText: 'OK',
            secondaryButtonText: 'Cancel',
            body: () => 'Do something interesting'
          }
        }
      ]}
      pipelineRuns={[
        {
          metadata: {
            name: 'pipeline-run-20190816124708',
            namespace: 'cb4552a6-b2d7-45e2-9773-3d4ca33909ff',
            creationTimestamp: '2019-08-16T12:48:00Z',
            labels: {
              'example.com/worker': 'my-worker'
            },
            uid: 'b0461c38-90e1-4d83-b32d-293cf3d0ea72'
          },
          spec: {
            pipelineRef: {
              name: 'pipeline'
            }
          }
        }
      ]}
    />
  ),
  args: {
    showFilters: false
  }
};

function getPipelinesAsCodeRun({
  annotations,
  minutesAgo,
  name,
  pipeline,
  reason,
  status
}) {
  const time = new Date(Date.now() - minutesAgo * 60 * 1000).toISOString();
  const sender = annotations['pipelinesascode.tekton.dev/sender'];
  return {
    metadata: {
      annotations,
      creationTimestamp: time,
      labels: {
        'tekton.dev/pipeline': pipeline,
        ...(sender && { 'pipelinesascode.tekton.dev/sender': sender })
      },
      name,
      namespace: 'default',
      uid: name
    },
    spec: { pipelineRef: { name: pipeline } },
    status: {
      conditions: [
        { lastTransitionTime: time, reason, status, type: 'Succeeded' }
      ],
      startTime: time
    }
  };
}

export const PipelinesAsCode = () => (
  <PipelineRuns
    columns={['run', 'source', 'status', 'pipeline', 'time']}
    createPipelineRunTimestamp={pipelineRun =>
      getStatus(pipelineRun).lastTransitionTime ||
      pipelineRun.metadata.creationTimestamp
    }
    getPipelineRunURL={({ namespace, pipelineRunName }) =>
      `to-pipelineRun-${namespace}/${pipelineRunName}`
    }
    getPipelineRunsByPipelineURL={({ namespace, pipelineName }) =>
      `to-pipeline-${namespace}/${pipelineName}`
    }
    pipelineRuns={[
      getPipelinesAsCodeRun({
        annotations: {
          'pipelinesascode.tekton.dev/event-type': 'pull_request',
          'pipelinesascode.tekton.dev/git-provider': 'github',
          'pipelinesascode.tekton.dev/pull-request': '418',
          'pipelinesascode.tekton.dev/repo-url':
            'https://github.com/example-org/storefront',
          'pipelinesascode.tekton.dev/sender': 'alice',
          'pipelinesascode.tekton.dev/sha':
            '3f9a1c27d4b84e0a9c51f2e6b7d8a9c0e1f2a3b4',
          'pipelinesascode.tekton.dev/sha-title':
            'Retry card payments after a gateway timeout',
          'pipelinesascode.tekton.dev/sha-url':
            'https://github.com/example-org/storefront/commit/3f9a1c27d4b84e0a9c51f2e6b7d8a9c0e1f2a3b4',
          'pipelinesascode.tekton.dev/source-branch':
            'retry-card-payments-after-gateway-timeout'
        },
        minutesAgo: 3,
        name: 'storefront-pull-request-hvh4g',
        pipeline: 'storefront-pull-request',
        reason: 'Running',
        status: 'Unknown'
      }),
      getPipelinesAsCodeRun({
        annotations: {
          'pipelinesascode.tekton.dev/event-type': 'Merge_Request',
          'pipelinesascode.tekton.dev/git-provider': 'gitlab',
          'pipelinesascode.tekton.dev/pull-request': '27',
          'pipelinesascode.tekton.dev/repo-url':
            'https://gitlab.com/example-group/inventory',
          'pipelinesascode.tekton.dev/sender': 'bob',
          'pipelinesascode.tekton.dev/sha':
            'c0ffee12d4b84e0a9c51f2e6b7d8a9c0e1f2a3b4',
          'pipelinesascode.tekton.dev/sha-title':
            'Add price and brand filters to search',
          'pipelinesascode.tekton.dev/sha-url':
            'https://gitlab.com/example-group/inventory/-/commit/c0ffee12d4b84e0a9c51f2e6b7d8a9c0e1f2a3b4',
          'pipelinesascode.tekton.dev/source-branch': 'search-filters'
        },
        minutesAgo: 25,
        name: 'inventory-merge-request-37vkq',
        pipeline: 'inventory-merge-request',
        reason: 'Succeeded',
        status: 'True'
      }),
      getPipelinesAsCodeRun({
        annotations: {
          'pipelinesascode.tekton.dev/branch': 'main',
          'pipelinesascode.tekton.dev/event-type': 'push',
          'pipelinesascode.tekton.dev/git-provider': 'github',
          'pipelinesascode.tekton.dev/repo-url':
            'https://github.com/example-org/storefront',
          'pipelinesascode.tekton.dev/sender': 'carol',
          'pipelinesascode.tekton.dev/sha':
            '9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c',
          'pipelinesascode.tekton.dev/sha-title':
            'Round cart totals before applying discounts',
          'pipelinesascode.tekton.dev/sha-url':
            'https://github.com/example-org/storefront/commit/9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c'
        },
        minutesAgo: 61,
        name: 'storefront-push-h3edv',
        pipeline: 'storefront-push',
        reason: 'Failed',
        status: 'False'
      }),
      getPipelinesAsCodeRun({
        annotations: {},
        minutesAgo: 90,
        name: 'nightly-release-x7k2p',
        pipeline: 'nightly-release',
        reason: 'Succeeded',
        status: 'True'
      })
    ]}
    selectedNamespace="default"
  />
);

export const Empty = {
  args: {
    cancelPipelineRun: () => {},
    pipelineRuns: [],
    selectedNamespace: 'default'
  }
};

export const Loading = {
  args: {
    ...Empty.args,
    loading: true
  }
};
