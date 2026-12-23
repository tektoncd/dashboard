/*
Copyright 2019-2024 The Tekton Authors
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

import { fireEvent, waitFor } from '@testing-library/react';
import { paths, urls } from '@tektoncd/dashboard-utils';

import { renderWithRouter } from '../../utils/test';
import * as API from '../../api';
import * as PipelinesAPI from '../../api/pipelines';
import * as PipelineRunsAPI from '../../api/pipelineRuns';
import PipelineRunsContainer from './PipelineRuns';

const pipelines = [
  {
    metadata: {
      name: 'pipeline-1',
      namespace: 'namespace-1',
      uid: 'id-pipeline-1'
    },
    spec: {
      params: [
        {
          name: 'param-1',
          description: 'description-1',
          default: 'default-1'
        },
        { name: 'param-2' }
      ]
    }
  }
];

const pipelineRuns = [
  {
    status: {
      startTime: '0',
      conditions: [{ reason: 'Completed', status: 'True', type: 'Succeeded' }]
    },
    metadata: {
      name: 'pipelineRunWithTwoLabels',
      namespace: 'namespace-1',
      labels: {
        foo: 'bar',
        baz: 'bam'
      },
      uid: 'pipelineRunWithTwoLabels-id'
    },
    spec: {
      pipelineRef: {
        name: 'pipeline-1'
      }
    }
  },
  {
    status: {
      startTime: '1',
      conditions: [{ reason: 'Completed', status: 'True', type: 'Succeeded' }]
    },
    metadata: {
      name: 'pipelineRunWithSingleLabel',
      namespace: 'namespace-1',
      uid: 'pipelineRunWithSingleLabel-id',
      labels: {
        foo: 'bar'
      }
    },
    spec: {
      pipelineRef: {
        name: 'pipeline-1'
      }
    }
  },
  {
    metadata: {
      name: 'pipelineRunPending',
      namespace: 'namespace-1',
      uid: 'pipelineRunPending-id',
      labels: {
        foo: 'bar'
      }
    },
    spec: {
      pipelineRef: {
        name: 'pipeline-1'
      },
      status: 'PipelineRunPending'
    }
  }
];

describe('PipelineRuns container', () => {
  beforeEach(() => {
    vi.spyOn(PipelinesAPI, 'usePipelines').mockImplementation(() => ({
      data: pipelines
    }));
    vi.spyOn(PipelineRunsAPI, 'usePipelineRuns').mockImplementation(() => ({
      data: [...pipelineRuns]
    }));
    vi.spyOn(API, 'useIsReadOnly').mockImplementation(() => true);
  });

  it('Duplicate label filters are prevented', async () => {
    const { getByPlaceholderText, getByRole, queryByText } = renderWithRouter(
      <PipelineRunsContainer
        error={null}
        loading={false}
        namespace="namespace-1"
      />,
      { path: '/pipelineruns', route: '/pipelineruns' }
    );

    const filterValue = 'baz:bam';
    const filterInputField = getByPlaceholderText(/labelKey:labelValue/);
    fireEvent.change(filterInputField, { target: { value: filterValue } });
    fireEvent.keyDown(filterInputField, { key: 'Enter' });

    await waitFor(() => expect(queryByText(filterValue)).toBeTruthy());

    fireEvent.change(getByRole('combobox', { name: /labelKey:labelValue/ }), {
      target: { value: filterValue }
    });
    fireEvent.keyDown(getByRole('combobox', { name: /labelKey:labelValue/ }), {
      key: 'Enter'
    });
    expect(queryByText(/No duplicate filters allowed/i)).toBeTruthy();
  });

  it('An invalid filter value is disallowed and reported', async () => {
    const { getByPlaceholderText, queryByText } = renderWithRouter(
      <PipelineRunsContainer
        error={null}
        loading={false}
        namespace="namespace-1"
      />,
      { path: '/pipelineruns', route: '/pipelineruns' }
    );

    const filterValue = 'baz:bam!';
    const filterInputField = getByPlaceholderText(/labelKey:labelValue/);
    fireEvent.change(filterInputField, { target: { value: filterValue } });
    fireEvent.keyDown(filterInputField, { key: 'Enter' });

    expect(
      queryByText(
        /Filters must be of the format labelKey:labelValue and contain accepted label characters/i
      )
    ).toBeTruthy();
  });

  it('filters by a property and value', async () => {
    PipelineRunsAPI.usePipelineRuns.mockImplementation(() => ({
      data: [
        ...pipelineRuns,
        {
          status: {
            startTime: '2',
            conditions: [
              { reason: 'Completed', status: 'True', type: 'Succeeded' }
            ]
          },
          metadata: {
            annotations: {
              'pipelinesascode.tekton.dev/sender': 'octocat',
              'pipelinesascode.tekton.dev/sha': 'a51d20c7847dde8998f8',
              'pipelinesascode.tekton.dev/sha-title': 'fix(inbox): keep drafts',
              'pipelinesascode.tekton.dev/source-branch': 'feature/inbox'
            },
            labels: {
              'pipelinesascode.tekton.dev/event-type': 'push',
              'pipelinesascode.tekton.dev/state': 'completed'
            },
            name: 'pipelineRunFromPipelinesAsCode',
            namespace: 'namespace-1',
            uid: 'pipelineRunFromPipelinesAsCode-id'
          },
          spec: { pipelineSpec: {} }
        }
      ]
    }));

    const { getByRole, getByText, queryByRole, queryByText } = renderWithRouter(
      <PipelineRunsContainer />,
      {
        path: paths.pipelineRuns.all(),
        route: urls.pipelineRuns.all()
      }
    );

    await waitFor(() => getByText('pipelineRunFromPipelinesAsCode'));

    fireEvent.focus(getByRole('combobox', { name: /labelKey:labelValue/ }));
    expect(queryByRole('option', { name: /Event/ })).toBeTruthy();
    expect(queryByRole('option', { name: 'foo' })).toBeTruthy();
    expect(queryByRole('option', { name: /state/ })).toBeFalsy();

    fireEvent.mouseDown(getByRole('option', { name: /Event/ }));
    fireEvent.mouseDown(getByRole('option', { name: 'push' }));

    await waitFor(() => expect(queryByText('Event: push')).toBeTruthy());
  });

  it('Creation, deletion and stop events are possible when not in read-only mode', async () => {
    vi.spyOn(API, 'useIsReadOnly').mockImplementation(() => false);

    const { getByText, getAllByTitle, queryAllByText } = renderWithRouter(
      <PipelineRunsContainer
        error={null}
        loading={false}
        namespace="namespace-1"
      />,
      { path: '/pipelineruns', route: '/pipelineruns' }
    );

    // Let the page finish rendering so we know if we're in read-only mode or not
    await waitFor(() => getByText('pipelineRunWithTwoLabels'));
    expect(queryAllByText('Create')[0]).toBeTruthy(); // So we don't match on "Created" which is a table header
    expect(getAllByTitle(/actions/i)[0]).toBeTruthy();
  });

  it('Creation, deletion and stop events are not possible when in read-only mode', async () => {
    vi.spyOn(API, 'useIsReadOnly').mockImplementation(() => true);

    const { getByText, queryAllByLabelText, queryAllByText, queryAllByTitle } =
      renderWithRouter(
        <PipelineRunsContainer
          error={null}
          loading={false}
          namespace="namespace-1"
        />,
        { path: '/pipelineruns', route: '/pipelineruns' }
      );
    // Let the page finish rendering so we know if we're in read-only mode or not
    await waitFor(() => getByText('pipelineRunWithTwoLabels'));
    expect(queryAllByText('Create')[0]).toBeFalsy();
    expect(queryAllByTitle(/actions/i)[0]).toBeFalsy();
    expect(queryAllByLabelText('Select row').length).toBe(0);
  });

  it('handles rerun event in PipelineRuns page', async () => {
    vi.spyOn(API, 'useIsReadOnly').mockImplementation(() => false);
    PipelineRunsAPI.usePipelineRuns.mockImplementation(() => ({
      data: [pipelineRuns[0]]
    }));
    vi.spyOn(PipelineRunsAPI, 'rerunPipelineRun').mockImplementation(() => []);
    const { getAllByTitle, getByText } = renderWithRouter(
      <PipelineRunsContainer />,
      {
        path: paths.pipelineRuns.all(),
        route: urls.pipelineRuns.all()
      }
    );
    await waitFor(() => getByText(/pipelineRunWithTwoLabels/i));
    fireEvent.click(await waitFor(() => getAllByTitle('Actions')[0]));
    await waitFor(() => getByText(/Rerun/i));
    fireEvent.click(getByText('Rerun'));
    expect(PipelineRunsAPI.rerunPipelineRun).toHaveBeenCalledTimes(1);
    expect(PipelineRunsAPI.rerunPipelineRun).toHaveBeenCalledWith(
      pipelineRuns[0]
    );
  });

  it('handles start event in PipelineRuns page', async () => {
    vi.spyOn(API, 'useIsReadOnly').mockImplementation(() => false);
    vi.spyOn(PipelineRunsAPI, 'usePipelineRuns').mockImplementation(() => ({
      data: [pipelineRuns[2]]
    }));
    vi.spyOn(PipelineRunsAPI, 'startPipelineRun').mockImplementation(() => []);
    const { getAllByTitle, getByText } = renderWithRouter(
      <PipelineRunsContainer />,
      {
        path: paths.pipelineRuns.all(),
        route: urls.pipelineRuns.all()
      }
    );
    await waitFor(() => getByText(/pipelineRunPending/i));
    fireEvent.click(await waitFor(() => getAllByTitle('Actions')[0]));
    await waitFor(() => getByText(/Start/i));
    fireEvent.click(getByText('Start'));
    expect(PipelineRunsAPI.startPipelineRun).toHaveBeenCalledTimes(1);
    expect(PipelineRunsAPI.startPipelineRun).toHaveBeenCalledWith(
      pipelineRuns[2]
    );
  });
});
