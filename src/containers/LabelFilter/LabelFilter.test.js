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

import { getFilterProperties } from './LabelFilter';

const intl = { formatMessage: ({ defaultMessage }) => defaultMessage };

describe('getFilterProperties', () => {
  it('names well-known labels, lists the rest by key and hides bookkeeping labels', () => {
    const resources = [
      {
        metadata: {
          labels: {
            'pipelinesascode.tekton.dev/sender': 'bob',
            'pipelinesascode.tekton.dev/state': 'completed',
            'tekton.dev/pipeline': 'build',
            'tekton.dev/pipelineRunUID': '0d3c',
            zone: 'b'
          }
        }
      },
      {
        metadata: {
          labels: {
            'pipelinesascode.tekton.dev/sender': 'alice',
            app: 'web'
          }
        }
      },
      { metadata: {} }
    ];

    expect(getFilterProperties({ intl, resources })).toEqual([
      { key: 'tekton.dev/pipeline', label: 'Pipeline', values: ['build'] },
      {
        key: 'pipelinesascode.tekton.dev/sender',
        label: 'Triggered by',
        values: ['alice', 'bob']
      },
      { key: 'app', label: 'app', values: ['web'] },
      { key: 'zone', label: 'zone', values: ['b'] }
    ]);
  });
});
