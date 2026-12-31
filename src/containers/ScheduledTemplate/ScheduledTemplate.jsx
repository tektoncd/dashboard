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

import { useLocation, useNavigate, useParams } from 'react-router';
import { useIntl } from 'react-intl';
import { urls, useTitleSync } from '@tektoncd/dashboard-utils';
import {
  FormattedDate,
  Link,
  ResourceDetails
} from '@tektoncd/dashboard-components';

import { useScheduledTemplate, useSelectedNamespace } from '../../api';
import { getViewChangeHandler } from '../../utils';
import TriggerTemplateSpec from '../TriggerTemplate/TriggerTemplateSpec';

function getCondition(status, type) {
  return status?.conditions?.find(condition => condition.type === type);
}

function MetadataItem({ children, label }) {
  return (
    <li>
      <span>{label}</span>
      {children}
    </li>
  );
}

export function ScheduledTemplateContainer() {
  const intl = useIntl();
  const location = useLocation();
  const navigate = useNavigate();
  const { namespace, name: resourceName } = useParams();

  const queryParams = new URLSearchParams(location.search);
  const view = queryParams.get('view');

  const { selectedNamespace: defaultNamespace } = useSelectedNamespace();
  const selectedNamespace = namespace || defaultNamespace;

  useTitleSync({
    page: 'ScheduledTemplate',
    resourceName
  });

  const {
    data: scheduledTemplate,
    error,
    isFetching
  } = useScheduledTemplate({
    name: resourceName,
    namespace
  });

  function getAdditionalMetadata() {
    if (!scheduledTemplate) {
      return null;
    }

    const { cloudEventSink, ref, schedule, serviceAccountName, timeout } =
      scheduledTemplate.spec || {};
    const {
      active,
      cronJobName,
      lastFailedTime,
      lastScheduleTime,
      lastSuccessfulTime
    } = scheduledTemplate.status || {};
    const ready = getCondition(scheduledTemplate.status, 'Ready');
    const lastRun = getCondition(scheduledTemplate.status, 'LastRunSucceeded');

    return (
      <>
        {schedule && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.schedule',
              defaultMessage: 'Schedule:'
            })}
          >
            <code>{schedule}</code>
          </MetadataItem>
        )}
        {ref && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.triggerTemplate',
              defaultMessage: 'TriggerTemplate:'
            })}
          >
            <Link
              to={urls.triggerTemplates.byName({
                namespace: scheduledTemplate.metadata.namespace,
                name: ref
              })}
            >
              {ref}
            </Link>
          </MetadataItem>
        )}
        {serviceAccountName && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.serviceAccount',
              defaultMessage: 'ServiceAccount:'
            })}
          >
            {serviceAccountName}
          </MetadataItem>
        )}
        {timeout && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.timeout',
              defaultMessage: 'Timeout:'
            })}
          >
            {timeout}
          </MetadataItem>
        )}
        {cloudEventSink && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.cloudEventSink',
              defaultMessage: 'CloudEvent sink:'
            })}
          >
            {cloudEventSink}
          </MetadataItem>
        )}
        {ready && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.ready',
              defaultMessage: 'Ready:'
            })}
          >
            {ready.message
              ? `${ready.status} (${ready.message})`
              : ready.status}
          </MetadataItem>
        )}
        {cronJobName && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.cronJob',
              defaultMessage: 'CronJob:'
            })}
          >
            {cronJobName}
          </MetadataItem>
        )}
        {lastRun && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.lastRun',
              defaultMessage: 'Last run:'
            })}
          >
            {[lastRun.reason, lastRun.message].filter(Boolean).join(': ') ||
              lastRun.status}
          </MetadataItem>
        )}
        {lastScheduleTime && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.lastScheduleTime',
              defaultMessage: 'Last scheduled:'
            })}
          >
            <FormattedDate date={lastScheduleTime} relative />
          </MetadataItem>
        )}
        {lastSuccessfulTime && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.lastSuccessfulTime',
              defaultMessage: 'Last successful:'
            })}
          >
            <FormattedDate date={lastSuccessfulTime} relative />
          </MetadataItem>
        )}
        {lastFailedTime && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.lastFailedTime',
              defaultMessage: 'Last failed:'
            })}
          >
            <FormattedDate date={lastFailedTime} relative />
          </MetadataItem>
        )}
        {active?.length > 0 && (
          <MetadataItem
            label={intl.formatMessage({
              id: 'dashboard.scheduledTemplate.activeJobs',
              defaultMessage: 'Active Jobs:'
            })}
          >
            {active.map(({ name }) => name).join(', ')}
          </MetadataItem>
        )}
      </>
    );
  }

  return (
    <ResourceDetails
      additionalMetadata={getAdditionalMetadata()}
      error={error}
      loading={isFetching}
      onViewChange={getViewChangeHandler({ location, navigate })}
      resource={scheduledTemplate}
      view={view}
    >
      {scheduledTemplate?.spec && !scheduledTemplate.spec.ref && (
        <TriggerTemplateSpec
          selectedNamespace={selectedNamespace}
          spec={scheduledTemplate.spec}
        />
      )}
    </ResourceDetails>
  );
}

export default ScheduledTemplateContainer;
