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

import { useState } from 'react';
import { action } from 'storybook/actions';

import PropertyFilter from '.';

const properties = [
  {
    key: 'tekton.dev/pipeline',
    label: 'Pipeline',
    values: ['storefront-pull-request', 'storefront-push']
  },
  {
    key: 'pipelinesascode.tekton.dev/repository',
    label: 'Repository',
    values: ['storefront']
  },
  {
    key: 'pipelinesascode.tekton.dev/event-type',
    label: 'Event',
    values: ['pull_request', 'push']
  },
  {
    key: 'pipelinesascode.tekton.dev/pull-request',
    label: 'Pull request',
    values: ['412', '415', '416', '417', '418']
  },
  {
    key: 'pipelinesascode.tekton.dev/source-branch',
    label: 'Branch',
    values: ['cart-badge', 'checkout-retry', 'main', 'search-filters']
  },
  {
    key: 'pipelinesascode.tekton.dev/sender',
    label: 'Triggered by',
    values: ['alice', 'bob', 'carol', 'dan']
  },
  {
    key: 'example.com/team',
    label: 'example.com/team',
    values: ['payments', 'search']
  }
];

function PropertyFilterWithState({ filters: initialFilters = [] }) {
  const [filters, setFilters] = useState(initialFilters);
  return (
    <PropertyFilter
      filters={filters}
      onAdd={newFilters => {
        action('onAdd')(newFilters);
        setFilters(newFilters);
      }}
      onClear={() => {
        action('onClear')();
        setFilters([]);
      }}
      onRemove={filter => {
        action('onRemove')(filter);
        setFilters(filters.filter(existing => existing !== filter));
      }}
      properties={properties}
    />
  );
}

export default {
  component: PropertyFilter,
  title: 'PropertyFilter'
};

export const Default = {
  render: () => <PropertyFilterWithState />
};

export const WithFilters = {
  render: () => (
    <PropertyFilterWithState
      filters={[
        'pipelinesascode.tekton.dev/sender=alice',
        'pipelinesascode.tekton.dev/event-type=pull_request'
      ]}
    />
  )
};
