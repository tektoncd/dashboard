/*
Copyright 2019-2026 The Tekton Authors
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
import { ResourceDetails } from '@tektoncd/dashboard-components';
import { useTitleSync } from '@tektoncd/dashboard-utils';

import { useSelectedNamespace, useTriggerTemplate } from '../../api';
import { getViewChangeHandler } from '../../utils';
import TriggerTemplateSpec from './TriggerTemplateSpec';

export /* istanbul ignore next */ function TriggerTemplateContainer() {
  const location = useLocation();
  const navigate = useNavigate();
  const { namespace, name: resourceName } = useParams();

  const queryParams = new URLSearchParams(location.search);
  const view = queryParams.get('view');

  const { selectedNamespace: defaultNamespace } = useSelectedNamespace();
  const selectedNamespace = namespace || defaultNamespace;

  useTitleSync({
    page: 'TriggerTemplate',
    resourceName
  });

  const {
    data: triggerTemplate,
    error,
    isFetching
  } = useTriggerTemplate({
    name: resourceName,
    namespace
  });

  return (
    <ResourceDetails
      error={error}
      loading={isFetching}
      onViewChange={getViewChangeHandler({ location, navigate })}
      resource={triggerTemplate}
      view={view}
    >
      {triggerTemplate && (
        <TriggerTemplateSpec
          selectedNamespace={selectedNamespace}
          spec={triggerTemplate.spec}
        />
      )}
    </ResourceDetails>
  );
}

export default TriggerTemplateContainer;
