import { useEffect, useMemo, useState } from 'react';
import LoadingSpinner from '../ui/LoadingSpinner';
import { getPublicFormConfig } from '../../services/propertyFieldService';
import { getSectionLabel } from '../../utils/propertyFieldDisplay';

function PreviewField({  field  }) {
  const label = (
    <label className="block text-sm font-medium text-neutral-700 mb-1.5">
      {field.property_field_label}
      {field.property_field_is_required && <span className="text-error-600"> *</span>}
    </label>
  );

  switch (field.property_field_data_type) {
    case 'number':
    case 'integer':
      return (
        <div>
          {label}
          <input type="number" disabled className="input-field bg-neutral-50" placeholder="Preview only" />
        </div>
      );
    case 'email':
      return (
        <div>
          {label}
          <input type="email" disabled className="input-field bg-neutral-50" placeholder="Preview only" />
        </div>
      );
    case 'file':
      return (
        <div>
          {label}
          <input type="file" disabled className="input-field bg-neutral-50" />
        </div>
      );
    case 'select':
      return (
        <div>
          {label}
          <select disabled className="input-field bg-neutral-50">
            <option>Select option</option>
          </select>
        </div>
      );
    default:
      return (
        <div>
          {label}
          <input type="text" disabled className="input-field bg-neutral-50" placeholder="Preview only" />
        </div>
      );
  }
}

export default function PropertyFormPreview() {
  const [config, setConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isCancelled = false;

    async function loadConfig() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getPublicFormConfig();
        if (!isCancelled) {
          setConfig(response.data);
        }
      } catch {
        if (!isCancelled) {
          setConfig(null);
          setError('Unable to load form preview');
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadConfig();

    return () => {
      isCancelled = true;
    };
  }, []);

  const sections = useMemo(() => {
    if (!config) {
      return [];
    }

    return Object.entries(config).map(([sectionKey, fields]) => ({
      sectionKey,
      sectionLabel: getSectionLabel(sectionKey),
      fields,
    }));
  }, [config]);

  if (isLoading) {
    return <LoadingSpinner label="Loading form preview..." />;
  }

  if (error) {
    return (
      <div className="card py-12 text-center">
        <p className="text-sm text-error-600">{error}</p>
      </div>
    );
  }

  if (sections.length === 0) {
    return (
      <div className="card py-12 text-center">
        <p className="text-sm text-neutral-500">No active fields configured for the property form.</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-primary-800">
        Preview only — this shows active fields
      </div>

      {sections.map((section) => (
        <div key={section.sectionKey} className="card p-6">
          <h3 className="font-semibold text-neutral-800 mb-4">{section.sectionLabel}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {section.fields.map((field) => (
              <PreviewField key={field.property_field_key} field={field} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
