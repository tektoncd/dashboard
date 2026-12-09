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

import { useId, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { Button, DismissibleTag, Link } from '@carbon/react';
import { Filter as FilterIcon } from '@carbon/react/icons';
import { classNames } from '@tektoncd/dashboard-utils';

import ActionableNotification from '../ActionableNotification';

const maxValueOptions = 50;
const labelNameRegex = /^[A-Za-z0-9]([-A-Za-z0-9_.]*[A-Za-z0-9])?$/;
const labelPrefixRegex =
  /^[a-z0-9]([-a-z0-9]*[a-z0-9])?(\.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*$/;
const labelSyntaxURL =
  'https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/#syntax-and-character-set';

function includesIgnoringCase(text, query) {
  return String(text).toLowerCase().includes(query.toLowerCase());
}

function equalsIgnoringCase(a, b) {
  return String(a).toLowerCase() === String(b).toLowerCase();
}

function splitFilter(filter) {
  const separatorIndex = filter.indexOf('=');
  return [filter.slice(0, separatorIndex), filter.slice(separatorIndex + 1)];
}

function isValidLabelKey(key) {
  const parts = key.split('/');
  if (parts.length > 2) {
    return false;
  }
  const name = parts.pop();
  const prefix = parts.pop();
  return (
    labelNameRegex.test(name) &&
    (prefix === undefined ||
      (prefix.length <= 253 && labelPrefixRegex.test(prefix)))
  );
}

function isValidLabelValue(value) {
  return value === '' || labelNameRegex.test(value);
}

const PropertyFilter = ({
  filters = [],
  onAdd,
  onClear,
  onRemove,
  properties = []
}) => {
  const intl = useIntl();
  const id = useId();
  const inputId = `${id}-input`;
  const listboxId = `${id}-listbox`;
  const inputRef = useRef(null);
  const [inputValue, setInputValue] = useState('');
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [error, setError] = useState(null);

  const query = inputValue.trim();

  function findProperty(name) {
    return properties.find(
      property =>
        equalsIgnoringCase(property.key, name) ||
        equalsIgnoringCase(property.label, name)
    );
  }

  let activeProperty = selectedProperty;
  let valueQuery = query;
  let typedKey = null;
  const separatorIndex = query.search(/[:=]/);
  if (!selectedProperty && separatorIndex > 0) {
    const name = query.slice(0, separatorIndex).trim();
    activeProperty = findProperty(name) || null;
    valueQuery = query.slice(separatorIndex + 1).trim();
    if (!activeProperty) {
      typedKey = name;
    }
  }

  let options;
  if (activeProperty) {
    const values = (activeProperty.values || [])
      .filter(value => !valueQuery || includesIgnoringCase(value, valueQuery))
      .slice(0, maxValueOptions)
      .map(value => ({ key: `value-${value}`, label: value, value }));
    const hasExactValue = values.some(option =>
      equalsIgnoringCase(option.value, valueQuery)
    );
    // Matching values come first so Enter picks the first match; the
    // typed text stays available as the last option for a value no
    // loaded resource has yet.
    options =
      valueQuery && !hasExactValue
        ? values.concat({
            key: 'value-typed',
            label: valueQuery,
            value: valueQuery
          })
        : values;
  } else if (typedKey) {
    options = [
      {
        key: 'label-typed',
        label: `${typedKey}:${valueQuery}`,
        labelKey: typedKey,
        value: valueQuery
      }
    ];
  } else {
    options = properties
      .filter(
        property =>
          !query ||
          includesIgnoringCase(property.label, query) ||
          includesIgnoringCase(property.key, query)
      )
      .map(property => ({
        description: property.label === property.key ? null : property.key,
        key: `property-${property.key}`,
        label: property.label,
        property
      }));
  }

  function reset() {
    setInputValue('');
    setSelectedProperty(null);
    setHighlightedIndex(0);
    setError(null);
  }

  function showError(message, url) {
    setError({ message, url });
  }

  function addFilter(key, value) {
    if (!isValidLabelKey(key) || !isValidLabelValue(value)) {
      showError(
        intl.formatMessage({
          id: 'dashboard.labelFilter.invalid',
          defaultMessage:
            'Filters must be of the format labelKey:labelValue and contain accepted label characters'
        }),
        labelSyntaxURL
      );
      return;
    }
    if (value.length > 63) {
      showError(
        intl.formatMessage({
          id: 'dashboard.labelFilter.invalidLength',
          defaultMessage:
            'Filters must be of the format labelKey:labelValue and contain less than 64 characters'
        })
      );
      return;
    }

    const filter = `${key}=${value}`;
    if (filters.includes(filter)) {
      showError(
        intl.formatMessage({
          id: 'dashboard.labelFilter.duplicate',
          defaultMessage: 'No duplicate filters allowed'
        })
      );
      return;
    }

    onAdd(
      filters
        .filter(existing => splitFilter(existing)[0] !== key)
        .concat(filter)
    );
    reset();
  }

  function select(option) {
    if (option.property) {
      setSelectedProperty(option.property);
      setInputValue('');
      setHighlightedIndex(0);
      setIsOpen(true);
      inputRef.current?.focus();
      return;
    }
    addFilter(option.labelKey || activeProperty.key, option.value);
  }

  function submitTypedValue() {
    if (activeProperty) {
      addFilter(activeProperty.key, valueQuery);
    } else if (typedKey) {
      addFilter(typedKey, valueQuery);
    } else if (query) {
      showError(
        intl.formatMessage({
          id: 'dashboard.labelFilter.invalid',
          defaultMessage:
            'Filters must be of the format labelKey:labelValue and contain accepted label characters'
        }),
        labelSyntaxURL
      );
    }
  }

  function handleKeyDown(event) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setIsOpen(true);
        setHighlightedIndex(index =>
          options.length ? (index + 1) % options.length : 0
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setIsOpen(true);
        setHighlightedIndex(index =>
          options.length ? (index - 1 + options.length) % options.length : 0
        );
        break;
      case 'Enter':
        event.preventDefault();
        if (isOpen && options[highlightedIndex]) {
          select(options[highlightedIndex]);
        } else {
          submitTypedValue();
        }
        break;
      case 'Escape':
        if (isOpen) {
          setIsOpen(false);
        } else {
          reset();
        }
        break;
      case 'Backspace':
        if (!inputValue) {
          if (selectedProperty) {
            setSelectedProperty(null);
          } else if (filters.length) {
            onRemove(filters[filters.length - 1]);
          }
        }
        break;
      default:
        break;
    }
  }

  const placeholder = intl.formatMessage({
    id: 'dashboard.propertyFilter.placeholder',
    defaultMessage: 'Enter a property name, or a filter as labelKey:labelValue'
  });
  const showMenu = isOpen && options.length > 0;

  return (
    <div className="tkn--property-filter">
      {error && (
        <ActionableNotification
          inline
          kind="error"
          lowContrast
          onCloseButtonClick={() => setError(null)}
          title={error.message}
        >
          {error.url && (
            <Link href={error.url}>
              {intl.formatMessage({
                id: 'dashboard.labelFilter.syntaxMessage',
                defaultMessage:
                  'See the Kubernetes Label documentation for valid syntax'
              })}
            </Link>
          )}
        </ActionableNotification>
      )}
      <div className="tkn--property-filter__field">
        {/* The input fills the rest of the field, and clicking this label
        focuses it, so the field itself needs no click handler. */}
        <label className="tkn--property-filter__title" htmlFor={inputId}>
          <FilterIcon className="tkn--property-filter__icon" />
          {intl.formatMessage({
            id: 'dashboard.propertyFilter.title',
            defaultMessage: 'Filter'
          })}
        </label>
        {filters.map(filter => {
          const [key, value] = splitFilter(filter);
          const property = findProperty(key);
          const text =
            property && property.label !== key
              ? `${property.label}: ${value}`
              : `${key}:${value}`;
          const dismissLabel = intl.formatMessage(
            {
              id: 'dashboard.labelFilter.dismiss',
              defaultMessage: 'Remove {label} label filter'
            },
            { label: `${key}:${value}` }
          );
          return (
            <DismissibleTag
              dismissTooltipLabel={dismissLabel}
              key={filter}
              onClose={() => onRemove(filter)}
              size="md"
              text={text}
              title={dismissLabel}
              type="high-contrast"
            />
          );
        })}
        {selectedProperty && (
          <span className="tkn--property-filter__property">
            {selectedProperty.label}:
          </span>
        )}
        <input
          aria-activedescendant={
            showMenu ? `${id}-option-${highlightedIndex}` : undefined
          }
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={showMenu}
          aria-label={placeholder}
          className="tkn--property-filter__input"
          id={inputId}
          onBlur={() => setIsOpen(false)}
          onChange={event => {
            setInputValue(event.target.value);
            setHighlightedIndex(0);
            setIsOpen(true);
            setError(null);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={filters.length || selectedProperty ? '' : placeholder}
          ref={inputRef}
          role="combobox"
          type="text"
          value={inputValue}
        />
        {filters.length > 0 && (
          <Button kind="ghost" onClick={onClear} size="sm">
            {intl.formatMessage({
              id: 'dashboard.labelFilter.clearAll',
              defaultMessage: 'Clear all'
            })}
          </Button>
        )}
      </div>
      {showMenu && (
        <ul
          aria-label={
            activeProperty
              ? activeProperty.label
              : intl.formatMessage({
                  id: 'dashboard.propertyFilter.properties',
                  defaultMessage: 'Properties'
                })
          }
          className="tkn--property-filter__menu"
          id={listboxId}
          role="listbox"
        >
          {options.map((option, index) => (
            <li
              aria-selected={index === highlightedIndex}
              className={classNames('tkn--property-filter__option', {
                'tkn--property-filter__option--highlighted':
                  index === highlightedIndex
              })}
              id={`${id}-option-${index}`}
              key={option.key}
              onMouseDown={event => {
                event.preventDefault();
                select(option);
              }}
              onMouseEnter={() => setHighlightedIndex(index)}
              role="option"
            >
              <span>{option.label}</span>
              {option.description && (
                <span className="tkn--property-filter__description">
                  {option.description}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PropertyFilter;
