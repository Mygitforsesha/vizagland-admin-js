import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  FileSliders,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import AddPropertyFieldModal from '../components/propertyFields/AddPropertyFieldModal';
import DeactivateFieldDialog from '../components/propertyFields/DeactivateFieldDialog';
import PropertyFormPreview from '../components/propertyFields/PropertyFormPreview';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { ApiError } from '../services/api';
import {
  createField,
  deactivateField,
  getFields,
  updateField,
} from '../services/propertyFieldService';
import { formatApiErrors } from '../utils/apiErrors';
import { getSectionLabel } from '../utils/propertyFieldDisplay';

function SectionAccordion({ 
  group,
  updatingFieldId,
  onToggleRequired,
  onDeactivate,
 }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors"
      >
        <div className="text-left">
          <p className="font-semibold text-neutral-800">{group.sectionLabel}</p>
          <p className="text-xs text-neutral-500 mt-0.5">{group.fields.length} field(s)</p>
        </div>
        {open ? <ChevronUp className="w-5 h-5 text-neutral-400" /> : <ChevronDown className="w-5 h-5 text-neutral-400" />}
      </button>

      {open && (
        <div className="border-t border-neutral-100 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="table-header w-24">Order</th>
                <th className="table-header">Field Label</th>
                <th className="table-header">Field Key</th>
                <th className="table-header">Data Type</th>
                <th className="table-header">Required</th>
                <th className="table-header">Active</th>
                <th className="table-header w-32">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {group.fields.map((field) => (
                <tr key={field.property_field_configuration_id} className="hover:bg-neutral-50/50">
                  <td className="table-cell text-neutral-500">{field.property_field_display_order}</td>
                  <td className="table-cell font-medium">{field.property_field_label}</td>
                  <td className="table-cell font-mono text-xs text-neutral-600">{field.property_field_key}</td>
                  <td className="table-cell">{field.property_field_data_type_label}</td>
                  <td className="table-cell">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={field.property_field_is_required}
                        disabled={!field.property_field_is_active || updatingFieldId === field.property_field_configuration_id}
                        onChange={() => onToggleRequired(field)}
                      />
                      <div className="w-10 h-5 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary-600 peer-disabled:opacity-50" />
                    </label>
                  </td>
                  <td className="table-cell">
                    <span
                      className={
                        field.property_field_is_active ? 'badge-success' : 'badge-neutral'
                      }
                    >
                      {field.property_field_is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="table-cell">
                    {field.property_field_is_active && (
                      <button
                        type="button"
                        onClick={() => onDeactivate(field)}
                        className="text-sm text-error-600 hover:text-error-700 font-medium"
                      >
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function Settings() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('fields');
  const [fields, setFields] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingFieldId, setUpdatingFieldId] = useState(null);
  const [fieldToDeactivate, setFieldToDeactivate] = useState(null);

  const debouncedSearch = useDebounce(searchTerm);

  const loadFields = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getFields();
      setFields(response.data);
    } catch {
      setFields([]);
      setError('Unable to load property fields');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFields();
  }, [loadFields]);

  const filteredFields = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) {
      return fields;
    }

    return fields.filter((field) => {
      const sectionLabel = field.property_field_section_label || getSectionLabel(field.property_field_section);
      return (
        field.property_field_label.toLowerCase().includes(query) ||
        field.property_field_key.toLowerCase().includes(query) ||
        field.property_field_section.toLowerCase().includes(query) ||
        sectionLabel.toLowerCase().includes(query)
      );
    });
  }, [fields, debouncedSearch]);

  const groupedSections = useMemo(() => {
    const groups = new Map();

    for (const field of filteredFields) {
      const sectionKey = field.property_field_section;
      const sectionLabel = field.property_field_section_label || getSectionLabel(sectionKey);
      if (!groups.has(sectionKey)) {
        groups.set(sectionKey, {
          sectionKey,
          sectionLabel,
          fields: [],
        });
      }
      groups.get(sectionKey).fields.push(field);
    }

    return Array.from(groups.values()).map((group) => ({
      ...group,
      fields: [...group.fields].sort(
        (a, b) => a.property_field_display_order - b.property_field_display_order,
      ),
    }));
  }, [filteredFields]);

  const handleCreateField = async (payload) => {
    setIsSubmitting(true);
    try {
      const response = await createField(payload);
      setFields((prev) => [...prev, response.data]);
      setIsAddModalOpen(false);
      showToast(response.message, 'success');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleRequired = async (field) => {
    setUpdatingFieldId(field.property_field_configuration_id);
    try {
      const response = await updateField(field.property_field_configuration_id, {
        property_field_is_required: !field.property_field_is_required,
      });
      setFields((prev) =>
        prev.map((item) =>
          item.property_field_configuration_id === field.property_field_configuration_id
            ? response.data
            : item,
        ),
      );
      showToast('Field requirement updated.', 'success');
    } catch (error) {
      const message =
        error instanceof ApiError ? formatApiErrors(error) : 'Unable to update field.';
      showToast(message, 'error');
    } finally {
      setUpdatingFieldId(null);
    }
  };

  const handleDeactivate = async () => {
    if (!fieldToDeactivate) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await deactivateField(fieldToDeactivate.property_field_configuration_id);
      setFields((prev) =>
        prev.map((item) =>
          item.property_field_configuration_id === fieldToDeactivate.property_field_configuration_id
            ? response.data
            : item,
        ),
      );
      setFieldToDeactivate(null);
      showToast(response.message, 'success');
    } catch (error) {
      const message =
        error instanceof ApiError ? formatApiErrors(error) : 'Unable to deactivate field.';
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const tabs = [
    { id: 'fields', label: 'Field Configuration', icon: FileSliders },
    { id: 'preview', label: 'Form Preview', icon: Eye },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Property Form Configuration</h1>
          <p className="text-sm text-neutral-500 mt-0.5">
            Manage which fields appear in the Property Post form
          </p>
        </div>
        {activeTab === 'fields' && (
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Field
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        <div className="lg:w-64 flex-shrink-0">
          <div className="card p-2 lg:sticky lg:top-20">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary-50 text-primary-700 font-medium'
                      : 'text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          {activeTab === 'fields' && (
            <div className="space-y-4">
              <div className="card p-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by label, key, or section..."
                    className="input-field pl-9"
                  />
                </div>
              </div>

              {isLoading ? (
                <LoadingSpinner label="Loading property fields..." />
              ) : error ? (
                <div className="card py-12 text-center">
                  <p className="text-sm text-error-600 mb-4">{error}</p>
                  <button
                    type="button"
                    onClick={() => void loadFields()}
                    className="btn-primary text-sm inline-flex items-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Retry
                  </button>
                </div>
              ) : fields.length === 0 ? (
                <div className="card py-12 text-center">
                  <p className="text-sm text-neutral-500 mb-4">No property fields configured.</p>
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    className="btn-primary text-sm inline-flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Field
                  </button>
                </div>
              ) : groupedSections.length === 0 ? (
                <div className="card py-12 text-center">
                  <p className="text-sm text-neutral-500">No fields match your search.</p>
                </div>
              ) : (
                groupedSections.map((group) => (
                  <SectionAccordion
                    key={group.sectionKey}
                    group={group}
                    updatingFieldId={updatingFieldId}
                    onToggleRequired={(field) => void handleToggleRequired(field)}
                    onDeactivate={setFieldToDeactivate}
                  />
                ))
              )}
            </div>
          )}

          {activeTab === 'preview' && <PropertyFormPreview />}
        </div>
      </div>

      <AddPropertyFieldModal
        isOpen={isAddModalOpen}
        isSubmitting={isSubmitting}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreateField}
      />

      <DeactivateFieldDialog
        fieldLabel={fieldToDeactivate?.property_field_label ?? ''}
        isOpen={fieldToDeactivate !== null}
        isSubmitting={isSubmitting}
        onClose={() => setFieldToDeactivate(null)}
        onConfirm={handleDeactivate}
      />
    </div>
  );
}
