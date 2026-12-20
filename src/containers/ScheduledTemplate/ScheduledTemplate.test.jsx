/*
Copyright 2026 The Tekton Authors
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

import { paths, urls } from '@tektoncd/dashboard-utils';

import * as API from '../../api/scheduledTemplates';
import { renderWithRouter } from '../../utils/test';
import { ScheduledTemplateContainer } from './ScheduledTemplate';

const namespace = 'tekton-pipelines';
const name = 'nightly';

const route = {
  path: paths.scheduledTemplates.byName(),
  route: urls.scheduledTemplates.byName({ name, namespace })
};

const baseScheduledTemplate = {
  apiVersion: 'triggers.tekton.dev/v1alpha1',
  kind: 'ScheduledTemplate',
  metadata: {
    creationTimestamp: '2026-12-01T10:00:00Z',
    name,
    namespace,
    uid: 'fake-uid'
  }
};

it('ScheduledTemplateContainer handles error state', async () => {
  vi.spyOn(API, 'useScheduledTemplate').mockImplementation(() => ({
    error: 'fake_error_message'
  }));
  const { findByText } = renderWithRouter(
    <ScheduledTemplateContainer />,
    route
  );
  expect(await findByText('Error loading resource')).toBeTruthy();
});

it('ScheduledTemplateContainer renders schedule, status and inline templates', async () => {
  vi.spyOn(API, 'useScheduledTemplate').mockImplementation(() => ({
    data: {
      ...baseScheduledTemplate,
      spec: {
        schedule: '0 0 * * *',
        serviceAccountName: 'scheduler',
        timeout: '15m',
        params: [
          { name: 'gitrevision', default: 'main', description: 'The revision' }
        ],
        resourcetemplates: [
          {
            apiVersion: 'tekton.dev/v1',
            kind: 'PipelineRun',
            metadata: { generateName: 'nightly-run-' },
            spec: {}
          }
        ]
      },
      status: {
        conditions: [
          { type: 'CronJob', status: 'True' },
          {
            type: 'LastRunSucceeded',
            status: 'True',
            reason: 'Completed',
            message: 'Job nightly-123 completed'
          },
          {
            type: 'Ready',
            status: 'True',
            message: 'ScheduledTemplate is ready'
          }
        ],
        cronJobName: 'nightly-cron',
        lastScheduleTime: '2026-12-20T00:00:00Z',
        active: [{ name: 'nightly-456' }]
      }
    }
  }));

  const { findByText, getByText, queryByText } = renderWithRouter(
    <ScheduledTemplateContainer />,
    route
  );
  expect(await findByText('0 0 * * *')).toBeTruthy();
  expect(getByText('scheduler')).toBeTruthy();
  expect(getByText('15m')).toBeTruthy();
  expect(getByText('True (ScheduledTemplate is ready)')).toBeTruthy();
  expect(getByText('nightly-cron')).toBeTruthy();
  expect(getByText('Completed: Job nightly-123 completed')).toBeTruthy();
  expect(getByText(/Last scheduled:/)).toBeTruthy();
  expect(getByText('nightly-456')).toBeTruthy();
  expect(getByText('gitrevision')).toBeTruthy();
  expect(getByText('nightly-run-')).toBeTruthy();
  expect(queryByText(/TriggerTemplate:/)).toBeFalsy();
});

it('ScheduledTemplateContainer links to the referenced TriggerTemplate', async () => {
  vi.spyOn(API, 'useScheduledTemplate').mockImplementation(() => ({
    data: {
      ...baseScheduledTemplate,
      spec: { ref: 'my-template', schedule: '*/5 * * * *' }
    }
  }));

  const { findByText, queryByText } = renderWithRouter(
    <ScheduledTemplateContainer />,
    route
  );
  const link = await findByText('my-template');
  expect(link.closest('a').getAttribute('href')).toEqual(
    urls.triggerTemplates.byName({ name: 'my-template', namespace })
  );
  expect(queryByText('Resource templates')).toBeFalsy();
});
