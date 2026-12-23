/*
Copyright 2020-2026 The Tekton Authors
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

import { useIntl } from 'react-intl';
import { PropertyFilter } from '@tektoncd/dashboard-components';
import {
  getAddFilterHandler,
  getClearFiltersHandler,
  getDeleteFilterHandler,
  getLabelValues,
  labels,
  pipelinesAsCodeKeys
} from '@tektoncd/dashboard-utils';

// Labels Tekton and Pipelines-as-Code keep for their own bookkeeping, which
// nobody filters by.
const hiddenLabels = [
  'app.kubernetes.io/managed-by',
  'app.kubernetes.io/version',
  'pipelinesascode.tekton.dev/cancel-in-progress',
  'pipelinesascode.tekton.dev/check-run-id',
  'pipelinesascode.tekton.dev/original-prname',
  'pipelinesascode.tekton.dev/state',
  'pipelinesascode.tekton.dev/url-org',
  'pipelinesascode.tekton.dev/url-repository',
  'tekton.dev/pipelineRunUID'
];

export function getFilterProperties({ intl, resources }) {
  const wellKnownLabels = [
    [
      labels.PIPELINE,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.pipeline',
        defaultMessage: 'Pipeline'
      })
    ],
    [
      labels.PIPELINE_RUN,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.pipelineRun',
        defaultMessage: 'PipelineRun'
      })
    ],
    [
      labels.PIPELINE_TASK,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.pipelineTask',
        defaultMessage: 'Pipeline task'
      })
    ],
    [
      labels.TASK,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.task',
        defaultMessage: 'Task'
      })
    ],
    [
      pipelinesAsCodeKeys.REPOSITORY,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.repository',
        defaultMessage: 'Repository'
      })
    ],
    [
      pipelinesAsCodeKeys.EVENT_TYPE,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.event',
        defaultMessage: 'Event'
      })
    ],
    [
      pipelinesAsCodeKeys.PULL_REQUEST,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.pullRequest',
        defaultMessage: 'Pull request'
      })
    ],
    [
      pipelinesAsCodeKeys.SOURCE_BRANCH,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.branch',
        defaultMessage: 'Branch'
      })
    ],
    [
      pipelinesAsCodeKeys.SENDER,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.sender',
        defaultMessage: 'Triggered by'
      })
    ],
    [
      pipelinesAsCodeKeys.SHA,
      intl.formatMessage({
        id: 'dashboard.propertyFilter.commit',
        defaultMessage: 'Commit'
      })
    ]
  ];
  const wellKnownKeys = wellKnownLabels.map(([key]) => key);
  const labelValues = getLabelValues(resources);

  return [
    ...wellKnownLabels
      .filter(([key]) => labelValues[key])
      .map(([key, label]) => ({ key, label, values: labelValues[key] })),
    ...Object.keys(labelValues)
      .filter(
        key => !wellKnownKeys.includes(key) && !hiddenLabels.includes(key)
      )
      .sort()
      .map(key => ({ key, label: key, values: labelValues[key] }))
  ];
}

export default function LabelFilterContainer({ filters, resources, ...props }) {
  const intl = useIntl();
  return (
    <PropertyFilter
      filters={filters}
      onAdd={getAddFilterHandler(props)}
      onClear={getClearFiltersHandler(props)}
      onRemove={getDeleteFilterHandler(props)}
      properties={getFilterProperties({ intl, resources })}
    />
  );
}
