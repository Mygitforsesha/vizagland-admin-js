import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  User,
  Hop,
  Image,
  TriangleAlert,
  MessageSquare,
  Clock,
  FileText,
  ExternalLink,
  Home,
  AlertTriangle,
} from 'lucide-react';
import PropertyReviewActionBar from '../components/properties/PropertyReviewActionBar';
import PropertyReviewActionModal, {
} from '../components/properties/PropertyReviewActionModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../services/api';
import {
  approveProperty,
  archiveProperty,
  deletePropertyImage,
  getPropertyDetails,
  rejectProperty,
  resolveProperty,
  restoreProperty,
  submitPropertyForReview,
  updateAdminProperty,
  uploadPropertyImage,
} from '../services/propertyService';
import { formatApiErrors, getFieldErrors } from '../utils/apiErrors';
import {
  buildAdminRemarksPayload,
  buildLocationDetailsPayload,
  buildOwnerDetailsPayload,
  buildPropertyFormState,
  buildVerifiedDetailsPayload,
  PROPERTY_AMENITY_OPTIONS,
  PROPERTY_AREA_UNIT_OPTIONS,
} from '../utils/propertyDetailsForm';
import {
  displayValue,
  formatDate,
  formatDateTime,
  formatPrice,
  hasValue,
  recordTypeLabels,
  statusColors,
  statusLabels,
} from '../utils/propertyDisplay';

function Accordion({ title, icon, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          {icon}
          <span className="font-semibold text-neutral-800">{title}</span>
        </div>
        {open ? <ChevronUp className="w-5 h-5 text-neutral-400" /> : <ChevronDown className="w-5 h-5 text-neutral-400" />}
      </button>
      {open && <div className="border-t border-neutral-100 p-5">{children}</div>}
    </div>
  );
}

function getPropertyStatus(property) {
  return property.property_approval?.property_status ?? property.property_status;
}

function getPropertyStatusLabel(property) {
  const status = getPropertyStatus(property);

  return property.property_approval?.property_status_label ?? statusLabels[status] ?? status;
}

function getRecordTypeLabel(property) {
  return property.property_record_type_label
    ?? recordTypeLabels[property.property_record_type]
    ?? property.property_record_type;
}

export default function PropertyDetails() {
  const { property_id } = useParams();
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [property, setProperty] = useState(null);
  const [originalProperty, setOriginalProperty] = useState(null);
  const [originalPropertyError, setOriginalPropertyError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [isActionProcessing, setIsActionProcessing] = useState(false);
  const [isDeletingImageId, setIsDeletingImageId] = useState(null);
  const [form, setForm] = useState(null);
  const [savingSection, setSavingSection] = useState(null);
  const [sectionFieldErrors, setSectionFieldErrors] = useState({});
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [sectionErrors, setSectionErrors] = useState({});

  const canEdit = isAdmin && property?.property_record_type === 'vizagland_copy';

  const applyPropertyData = useCallback((data) => {
    setProperty(data);
    setForm(buildPropertyFormState(data));
    setSectionErrors({});
  }, []);

  const loadProperty = useCallback(async (id, showPageLoader = true) => {
    if (showPageLoader) {
      setIsLoading(true);
    }
    setError(null);
    setOriginalProperty(null);
    setOriginalPropertyError(null);

    try {
      const response = await getPropertyDetails(id);
      applyPropertyData(response.data);

      if (
        response.data.property_record_type === 'vizagland_copy'
        && response.data.original_property?.property_id
      ) {
        try {
          const originalResponse = await getPropertyDetails(response.data.original_property.property_id);
          setOriginalProperty(originalResponse.data);
        } catch {
          setOriginalProperty(null);
          setOriginalPropertyError('Unable to load linked original property details.');
        }
      }

      return response.data;
    } catch {
      setProperty(null);
      setOriginalProperty(null);
      setError('Unable to load property details');
      return null;
    } finally {
      if (showPageLoader) {
        setIsLoading(false);
      }
    }
  }, [applyPropertyData]);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSectionSave = async (section, payload) => {
    if (!property_id || !canEdit) {
      return;
    }

    setSavingSection(section);
    setSectionErrors((prev) => ({ ...prev, [section]: null }));
    setSectionFieldErrors({});

    try {
      const response = await updateAdminProperty(property_id, payload);
      applyPropertyData(response.data);
      showToast(response.message || 'Changes saved successfully.', 'success');
    } catch (error) {
      if (error instanceof ApiError) {
        setSectionErrors((prev) => ({ ...prev, [section]: formatApiErrors(error) }));
        setSectionFieldErrors(getFieldErrors(error));
      } else {
        setSectionErrors((prev) => ({
          ...prev,
          [section]: 'Unable to save changes. Please try again.',
        }));
      }
      showToast('Unable to save changes.', 'error');
    } finally {
      setSavingSection(null);
    }
  };

  const handleImageUpload = async (event) => {
    if (!property_id || !canEdit) {
      return;
    }

    const files = Array.from(event.target.files ?? []);
    event.target.value = '';

    if (files.length === 0) {
      return;
    }

    setIsUploadingImages(true);

    try {
      for (const file of files) {
        await uploadPropertyImage(property_id, file);
      }

      await loadProperty(property_id, false);
      showToast('Images uploaded successfully.', 'success');
    } catch (error) {
      const message = error instanceof ApiError ? formatApiErrors(error) : 'Unable to upload images.';
      showToast(message, 'error');
    } finally {
      setIsUploadingImages(false);
    }
  };

  const toggleAmenity = (amenity) => {
    setForm((prev) => ({
      ...prev,
      property_amenities: {
        ...prev.property_amenities,
        [amenity]: !prev.property_amenities?.[amenity],
      },
    }));
  };

  const handleAmenitiesSave = () => {
    showToast('Amenity updates are not supported by the API yet.', 'info');
  };

  useEffect(() => {
    if (!property_id) {
      setError('Property ID is required.');
      setIsLoading(false);
      return;
    }

    void loadProperty(property_id);
  }, [property_id, loadProperty]);

  const handleActionSuccess = useCallback(
    async (message) => {
      if (!property_id) {
        return;
      }

      setActiveModal(null);
      await loadProperty(property_id, false);
      showToast(message, 'success');
    },
    [loadProperty, property_id, showToast],
  );

  const handleModalSubmit = async (value) => {
    if (!property_id || !activeModal) {
      return;
    }

    setIsActionProcessing(true);

    try {
      let response;

      switch (activeModal) {
        case 'approve':
          response = await approveProperty(property_id, value || undefined);
          break;
        case 'reject':
          response = await rejectProperty(property_id, value);
          break;
        case 'archive':
          response = await archiveProperty(property_id, value);
          break;
        case 'resolve':
          response = await resolveProperty(property_id, value || undefined);
          break;
        default:
          return;
      }

      await handleActionSuccess(response.message);
    } finally {
      setIsActionProcessing(false);
    }
  };

  const handleRestore = async () => {
    if (!property_id) {
      return;
    }

    setIsActionProcessing(true);

    try {
      const response = await restoreProperty(property_id);
      await handleActionSuccess(response.message);
    } catch (error) {
      const message =
        error instanceof ApiError ? formatApiErrors(error) : 'Unable to restore property.';
      showToast(message, 'error');
    } finally {
      setIsActionProcessing(false);
    }
  };

  const handleSubmitForReview = async () => {
    if (!property_id) {
      return;
    }

    setIsActionProcessing(true);

    try {
      const response = await submitPropertyForReview(property_id);
      await handleActionSuccess(response.message);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? formatApiErrors(error)
          : 'Unable to submit property for review.';
      showToast(message, 'error');
    } finally {
      setIsActionProcessing(false);
    }
  };

  const handleDeleteImage = async (propertyImageId) => {
    if (!property_id) {
      return;
    }

    setIsDeletingImageId(propertyImageId);

    try {
      const response = await deletePropertyImage(propertyImageId);
      await loadProperty(property_id, false);
      showToast(response.message, 'success');
    } catch (error) {
      const message =
        error instanceof ApiError ? formatApiErrors(error) : 'Unable to delete property image.';
      showToast(message, 'error');
    } finally {
      setIsDeletingImageId(null);
    }
  };

  if (isLoading) {
    return <LoadingSpinner label="Loading property details..." />;
  }

  if (error || !property) {
    return (
      <div className="card py-12 text-center">
        <p className="text-sm text-error-600">{error ?? 'Property not found'}</p>
      </div>
    );
  }

  const approval = property.property_approval ?? {};
  const status = getPropertyStatus(property);
  const statusLabel = getPropertyStatusLabel(property);
  const recordTypeLabel = getRecordTypeLabel(property);
  const isVizaglandCopy = property.property_record_type === 'vizagland_copy';
  const originalDetailsSource = isVizaglandCopy ? originalProperty : property;
  const originalDetails = originalDetailsSource?.property_details ?? {};
  const originalLocation = originalDetailsSource?.property_location ?? {};
  const originalOwner = originalDetailsSource?.property_owner ?? {};
  const originalMetadata = originalDetailsSource?.property_metadata ?? {};
  const originalOtherServices = originalDetailsSource?.property_other_services ?? {};
  const propertyImages = property.property_images ?? [];
  const propertyDocuments = property.property_documents ?? [];
  const formState = form ?? buildPropertyFormState(property);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Property Details</h1>
          <div className="flex items-center flex-wrap gap-2 mt-2">
            <span className="text-lg font-semibold text-neutral-800">{property.property_reference_id}</span>
            <span
              className={
                property.property_record_type === 'original' ? 'badge-neutral' : 'badge-primary'
              }
            >
              {recordTypeLabel}
            </span>
            <span className={statusColors[status] || 'badge-neutral'}>
              {statusLabel}
            </span>
          </div>
          <p className="text-sm text-neutral-500 mt-1">Property ID: {property.property_id}</p>
        </div>
        {isAdmin && (
          <PropertyReviewActionBar
            recordType={property.property_record_type}
            status={status}
            isProcessing={isActionProcessing}
            onApprove={() => setActiveModal('approve')}
            onReject={() => setActiveModal('reject')}
            onHold={() => setActiveModal('archive')}
            onRestore={() => void handleRestore()}
            onSubmitForReview={() => void handleSubmitForReview()}
            onResolve={() => setActiveModal('resolve')}
          />
        )}
      </div>

      {activeModal && (
        <PropertyReviewActionModal
          key={activeModal}
          action={activeModal}
          isOpen
          isSubmitting={isActionProcessing}
          onClose={() => setActiveModal(null)}
          onSubmit={handleModalSubmit}
        />
      )}

      {isAdmin && property.original_property && (
        <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm text-neutral-600">
          <p className="font-medium text-neutral-700 mb-1">Linked Original Property</p>
          <p>
            Original Property ID:{' '}
            <Link
              to={`/properties/${property.original_property.property_id}`}
              className="text-primary-600 hover:text-primary-700"
            >
              {property.original_property.property_id}
            </Link>
            {' · '}
            Original Reference ID: {property.original_property.property_reference_id}
          </p>
        </div>
      )}

      {isAdmin && property.vizagland_copy_property && (
        <div className="rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-sm text-neutral-700">
          <p className="font-medium text-neutral-800 mb-1">Linked VizagLand Copy</p>
          <p>
            Review actions such, Reject, and Resolve are available on the VizagLand Copy
            record.{' '}
            <Link
              to={`/properties/${property.vizagland_copy_property.property_id}`}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Open VizagLand Copy #{property.vizagland_copy_property.property_id}
            </Link>
            {' · '}
            Reference ID: {property.vizagland_copy_property.property_reference_id}
          </p>
        </div>
      )}

      {canEdit && (
        <div className="rounded-lg border border-success-200 bg-success-50 px-4 py-3 text-sm text-success-800">
          You are editing the VizagLand Copy record. Use Save Changes in each section to persist updates.
        </div>
      )}

      <Accordion
        title="Original Details (Submitted by Customer)"
        icon={<User className="w-5 h-5 text-primary-600" />}
        defaultOpen
      >
        {isVizaglandCopy && !originalDetailsSource ? (
          <div className="rounded-lg border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-700">
            {originalPropertyError
              ?? 'Linked original property details are not available. Original submission values cannot be shown.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <OptionalInfoField
              label="Property Price"
              value={hasValue(originalDetails.property_price) ? formatPrice(originalDetails.property_price) : null}
            />
            <OptionalInfoField label="Price Range" value={originalDetails.property_price_range} />
            <OptionalInfoField
              label="Area"
              value={
                hasValue(originalDetails.property_area)
                  ? `${originalDetails.property_area}${originalDetails.property_area_unit ? ` ${originalDetails.property_area_unit}` : ''}`
                  : null
              }
            />
            <OptionalInfoField label="Area Unit" value={originalDetails.property_area_unit} />
            <OptionalInfoField
              label="Price Per Sq Ft"
              value={
                hasValue(originalDetails.property_price_per_sqft)
                  ? formatPrice(originalDetails.property_price_per_sqft)
                  : null
              }
            />
            <OptionalInfoField label="Property Age" value={originalDetails.property_age} />
            <OptionalInfoField label="Facing" value={originalDetails.property_facing} />
            <OptionalInfoField label="Total Floors" value={originalDetails.property_total_floors} />
            <OptionalInfoField label="Floor Number" value={originalDetails.property_floor_number} />
            <OptionalInfoField label="Furnishing" value={originalDetails.property_furnishing} />
            <OptionalInfoField label="Property Under" value={originalDetails.property_under} />
            <OptionalInfoField label="LP Number" value={originalDetails.property_lp_no} />
            <OptionalInfoField label="Plot Number" value={originalDetails.property_plot_no} />
            <OptionalInfoField label="Year" value={originalDetails.property_year} />
            <OptionalInfoField label="Bedrooms" value={originalDetails.property_bedrooms} />
            <OptionalInfoField label="Owner Name" value={originalOwner.property_owner_name} />
            <OptionalInfoField label="Owner Phone" value={originalOwner.property_owner_phone} />
            <OptionalInfoField label="Owner Email" value={originalOwner.property_owner_email} />
            <OptionalInfoField label="Village" value={originalLocation.property_village} />
            <OptionalInfoField label="District" value={originalLocation.property_district} />
            <OptionalInfoField label="Nearby Location" value={originalLocation.property_nearby_location} />
            <OptionalInfoField
              label="Listed Date"
              value={formatDate(originalDetailsSource?.property_created_at)}
            />
            {hasValue(originalOtherServices.property_service_name) && (
              <InfoField
                label="Other Services"
                value={displayValue(originalOtherServices.property_service_name)}
              />
            )}
            {originalMetadata.property_is_featured === true && (
              <InfoField label="Featured" value="Yes" />
            )}
            {hasValue(originalMetadata.property_view_count) && (
              <InfoField label="Views" value={displayValue(originalMetadata.property_view_count)} />
            )}
            {hasValue(originalMetadata.property_lead_count) && (
              <InfoField label="Leads" value={displayValue(originalMetadata.property_lead_count)} />
            )}
          </div>
        )}
      </Accordion>

      <Accordion
        title="Admin Verified Details (Editable)"
        icon={<Home className="w-5 h-5 text-success-600" />}
        defaultOpen
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <EditField
            label="Property Price (Rs)"
            name="property_price"
            value={formState.property_price}
            onChange={updateField}
            type="number"
            disabled={!canEdit}
            error={sectionFieldErrors.property_price}
          />
          <EditField
            label="Price Range"
            name="property_price_range"
            value={formState.property_price_range}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_price_range}
          />
          <EditField
            label="Area"
            name="property_area"
            value={formState.property_area}
            onChange={updateField}
            type="number"
            disabled={!canEdit}
            error={sectionFieldErrors.property_area}
          />
          <EditField
            label="Area Unit"
            name="property_area_unit"
            value={formState.property_area_unit}
            onChange={updateField}
            type="select"
            options={PROPERTY_AREA_UNIT_OPTIONS}
            disabled={!canEdit}
            error={sectionFieldErrors.property_area_unit}
          />
          <EditField
            label="Price Per Sq Ft"
            name="property_price_per_sqft"
            value={formState.property_price_per_sqft}
            onChange={updateField}
            type="number"
            disabled={!canEdit}
            error={sectionFieldErrors.property_price_per_sqft}
          />
          <EditField
            label="Property Age"
            name="property_age"
            value={formState.property_age}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_age}
          />
          <EditField
            label="Facing"
            name="property_facing"
            value={formState.property_facing}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_facing}
          />
          <EditField
            label="Total Floors"
            name="property_total_floors"
            value={formState.property_total_floors}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_total_floors}
          />
          <EditField
            label="Floor Number"
            name="property_floor_number"
            value={formState.property_floor_number}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_floor_number}
          />
          <EditField
            label="Furnishing"
            name="property_furnishing"
            value={formState.property_furnishing}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_furnishing}
          />
          <EditField
            label="Property Under"
            name="property_under"
            value={formState.property_under}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_under}
          />
          <EditField
            label="LP Number"
            name="property_lp_no"
            value={formState.property_lp_no}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_lp_no}
          />
          <EditField
            label="Plot Number"
            name="property_plot_no"
            value={formState.property_plot_no}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_plot_no}
          />
          <EditField
            label="Year"
            name="property_year"
            value={formState.property_year}
            onChange={updateField}
            type="number"
            disabled={!canEdit}
            error={sectionFieldErrors.property_year}
          />
          <EditField
            label="Bedrooms"
            name="property_bedrooms"
            value={formState.property_bedrooms}
            onChange={updateField}
            type="number"
            disabled={!canEdit}
            error={sectionFieldErrors.property_bedrooms}
          />
          <EditField
            label="Featured"
            name="property_is_featured"
            value={formState.property_is_featured}
            onChange={updateField}
            type="select"
            options={[
              { value: 'yes', label: 'Yes' },
              { value: 'no', label: 'No' },
            ]}
            disabled={!canEdit}
            error={sectionFieldErrors.property_is_featured}
          />
        </div>
        <SectionSaveFooter
          canEdit={canEdit}
          section="verified"
          savingSection={savingSection}
          error={sectionErrors.verified}
          onSave={() => void handleSectionSave('verified', buildVerifiedDetailsPayload(formState))}
        />
      </Accordion>

      <Accordion title="Location Details" icon={<MapPin className="w-5 h-5 text-accent-600" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <EditField
            label="Village"
            name="property_village"
            value={formState.property_village}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_village}
          />
          <EditField
            label="Nearby Location"
            name="property_nearby_location"
            value={formState.property_nearby_location}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_nearby_location}
          />
          <EditField
            label="Custom Nearby Location"
            name="property_custom_nearby_location"
            value={formState.property_custom_nearby_location}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_custom_nearby_location}
          />
          <EditField
            label="District"
            name="property_district"
            value={formState.property_district}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_district}
          />
          <EditField
            label="Mandal"
            name="property_mandal"
            value={formState.property_mandal}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_mandal}
          />
          <EditField
            label="Panchayati"
            name="property_panchayati"
            value={formState.property_panchayati}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_panchayati}
          />
          <EditField
            label="GVMC"
            name="property_gvmc"
            value={formState.property_gvmc}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_gvmc}
          />
          <EditField
            label="VMRDA"
            name="property_vmrda"
            value={formState.property_vmrda}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_vmrda}
          />
          <EditField
            label="Registration Area"
            name="property_registration_area"
            value={formState.property_registration_area}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_registration_area}
          />
          <EditField
            label="Authority"
            name="property_authority"
            value={formState.property_authority}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_authority}
          />
          <EditField
            label="Latitude"
            name="property_latitude"
            value={formState.property_latitude}
            onChange={updateField}
            type="number"
            disabled={!canEdit}
            error={sectionFieldErrors.property_latitude}
          />
          <EditField
            label="Longitude"
            name="property_longitude"
            value={formState.property_longitude}
            onChange={updateField}
            type="number"
            disabled={!canEdit}
            error={sectionFieldErrors.property_longitude}
          />
        </div>
        {hasValue(formState.property_latitude) && hasValue(formState.property_longitude) && (
          <div className="mt-4">
            <a
              href={`https://www.google.com/maps?q=${formState.property_latitude},${formState.property_longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700"
            >
              View on Google Maps <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
        <SectionSaveFooter
          canEdit={canEdit}
          section="location"
          savingSection={savingSection}
          error={sectionErrors.location}
          onSave={() => void handleSectionSave('location', buildLocationDetailsPayload(formState))}
        />
      </Accordion>

      <Accordion title="Owner Details" icon={<User className="w-5 h-5 text-neutral-600" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <EditField
            label="Owner Name"
            name="property_owner_name"
            value={formState.property_owner_name}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_owner_name}
          />
          <EditField
            label="Owner Phone"
            name="property_owner_phone"
            value={formState.property_owner_phone}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_owner_phone}
          />
          <EditField
            label="Owner Email"
            name="property_owner_email"
            value={formState.property_owner_email}
            onChange={updateField}
            type="email"
            disabled={!canEdit}
            error={sectionFieldErrors.property_owner_email}
          />
          <EditField
            label="Other Services"
            name="property_other_service_name"
            value={formState.property_other_service_name}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_other_service_name}
          />
        </div>
        <SectionSaveFooter
          canEdit={canEdit}
          section="owner"
          savingSection={savingSection}
          error={sectionErrors.owner}
          onSave={() => void handleSectionSave('owner', buildOwnerDetailsPayload(formState))}
        />
      </Accordion>

      <Accordion title="Amenities" icon={<Home className="w-5 h-5 text-secondary-600" />}>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {PROPERTY_AMENITY_OPTIONS.map((amenity) => (
            <label
              key={amenity}
              className={`flex items-center gap-2 p-2 rounded-lg ${
                canEdit ? 'hover:bg-neutral-50 cursor-pointer' : 'cursor-default opacity-80'
              }`}
            >
              <input
                type="checkbox"
                checked={Boolean(formState.property_amenities?.[amenity])}
                onChange={() => toggleAmenity(amenity)}
                disabled={!canEdit}
                className="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 disabled:opacity-60"
              />
              <span className="text-sm text-neutral-700">{amenity}</span>
            </label>
          ))}
        </div>
        <SectionSaveFooter
          canEdit={canEdit}
          section="amenities"
          savingSection={savingSection}
          error={sectionErrors.amenities}
          onSave={handleAmenitiesSave}
        />
      </Accordion>

      <Accordion title="Gallery & Images" icon={<Image className="w-5 h-5 text-warning-600" />}>
        {propertyImages.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {propertyImages.map((image) => (
              <div key={image.property_image_id} className="space-y-2">
                <a
                  href={image.property_image_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group aspect-video bg-neutral-100 rounded-lg border border-neutral-200 overflow-hidden block"
                >
                  <img
                    src={image.property_image_url}
                    alt={image.property_image_original_name}
                    className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                  />
                </a>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => void handleDeleteImage(image.property_image_id)}
                    disabled={isDeletingImageId === image.property_image_id}
                    className="btn-secondary w-full text-xs disabled:opacity-60"
                  >
                    {isDeletingImageId === image.property_image_id ? 'Deleting...' : 'Delete'}
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="aspect-video max-w-md bg-neutral-100 rounded-lg border-2 border-dashed border-neutral-300 flex items-center justify-center text-neutral-400 text-sm">
            No images uploaded
          </div>
        )}
        <label className={`mt-3 inline-block ${canEdit ? 'cursor-pointer' : 'cursor-not-allowed'}`}>
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={!canEdit || isUploadingImages}
            onChange={(event) => void handleImageUpload(event)}
          />
          <span
            className={`btn-secondary text-sm inline-flex ${
              !canEdit || isUploadingImages ? 'opacity-60 pointer-events-none' : ''
            }`}
          >
            {isUploadingImages ? 'Uploading...' : 'Upload New Images'}
          </span>
        </label>
        {canEdit && (
          <p className="mt-2 text-xs text-neutral-500">
            Images are saved immediately after upload. Deleted images are removed right away.
          </p>
        )}

        {propertyDocuments.length > 0 && (
          <div className="mt-6 border-t border-neutral-100 pt-5">
            <h4 className="text-sm font-semibold text-neutral-800 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-neutral-500" />
              Documents
            </h4>
            <div className="space-y-2">
              {propertyDocuments.map((document) => (
                <div
                  key={document.property_document_id}
                  className="flex items-center justify-between gap-3 p-3 bg-neutral-50 rounded-lg"
                >
                  <span className="text-sm text-neutral-700 truncate">
                    {document.property_document_original_name}
                  </span>
                  <a
                    href={document.property_document_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 whitespace-nowrap"
                  >
                    View <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </Accordion>

      <Accordion title="Duplicate Detection Summary" icon={<AlertTriangle className="w-5 h-5 text-error-600" />}>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
            <span className="text-sm font-medium text-neutral-600">Overall Duplicate Score</span>
            <span className="text-sm font-medium text-neutral-500">Not Available</span>
          </div>
        </div>
      </Accordion>

      <Accordion title="Admin Remarks" icon={<MessageSquare className="w-5 h-5 text-primary-600" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <EditField
            label="Approval Authority"
            name="property_approval_authority"
            value={formState.property_approval_authority}
            onChange={updateField}
            disabled={!canEdit}
            error={sectionFieldErrors.property_approval_authority}
          />
          <InfoField label="Property Status" value={statusLabel} />
          <InfoField label="Approved At" value={formatDateTime(approval.property_approved_at)} />
          {hasValue(approval.property_rejected_reason) && (
            <InfoField label="Rejected Reason" value={displayValue(approval.property_rejected_reason)} />
          )}
          {hasValue(approval.property_rejected_at) && (
            <InfoField label="Rejected At" value={formatDateTime(approval.property_rejected_at)} />
          )}
          {hasValue(approval.property_archived_reason) && (
            <InfoField label="Archive Reason" value={displayValue(approval.property_archived_reason)} />
          )}
          {hasValue(approval.property_archived_at) && (
            <InfoField label="Archived At" value={formatDateTime(approval.property_archived_at)} />
          )}
          {hasValue(approval.property_resolved_at) && (
            <InfoField label="Resolved At" value={formatDateTime(approval.property_resolved_at)} />
          )}
          {hasValue(approval.property_resolved_by_user_id) && (
            <InfoField
              label="Resolved By"
              value={`User #${approval.property_resolved_by_user_id}`}
            />
          )}
          {hasValue(approval.property_resolution_remarks) && (
            <InfoField
              label="Resolution Remarks"
              value={displayValue(approval.property_resolution_remarks)}
            />
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-neutral-600 mb-1">Review Remarks</label>
          <textarea
            placeholder="Add admin remarks..."
            className={`input-field h-24 resize-none ${!canEdit ? 'bg-neutral-50' : ''}`}
            value={formState.property_review_remarks}
            onChange={(event) => updateField('property_review_remarks', event.target.value)}
            readOnly={!canEdit}
            disabled={!canEdit}
          />
          {sectionFieldErrors.property_review_remarks && (
            <p className="mt-1 text-xs text-error-600">{sectionFieldErrors.property_review_remarks}</p>
          )}
        </div>
        <SectionSaveFooter
          canEdit={canEdit}
          section="remarks"
          savingSection={savingSection}
          error={sectionErrors.remarks}
          onSave={() => void handleSectionSave('remarks', buildAdminRemarksPayload(formState))}
        />
      </Accordion>

      <Accordion title="Timeline History" icon={<Clock className="w-5 h-5 text-neutral-600" />}>
        <div className="space-y-4">
          {property.created_by_user && (
            <TimelineEvent
              action={`Created by ${property.created_by_user.user_full_name}`}
              detail={property.created_by_user.user_phone}
              date={formatDateTime(property.property_created_at)}
            />
          )}
          <TimelineEvent
            action="Property created"
            date={formatDateTime(property.property_created_at)}
          />
          <TimelineEvent
            action="Last updated"
            date={formatDateTime(property.property_updated_at)}
          />
          {hasValue(approval.property_approved_at) && (
            <TimelineEvent
              action="Property approved"
              date={formatDateTime(approval.property_approved_at)}
            />
          )}
          {hasValue(approval.property_rejected_at) && (
            <TimelineEvent
              action="Property rejected"
              detail={displayValue(approval.property_rejected_reason, '') || undefined}
              date={formatDateTime(approval.property_rejected_at)}
            />
          )}
          {hasValue(approval.property_archived_at) && (
            <TimelineEvent
              action="Property archived"
              detail={displayValue(approval.property_archived_reason, '') || undefined}
              date={formatDateTime(approval.property_archived_at)}
            />
          )}
          {hasValue(approval.property_restored_at) && (
            <TimelineEvent
              action="Property restored"
              date={formatDateTime(approval.property_restored_at)}
            />
          )}
          {hasValue(approval.property_resolved_at) && (
            <TimelineEvent
              action="Property resolved"
              detail={displayValue(approval.property_resolution_remarks, '') || undefined}
              date={formatDateTime(approval.property_resolved_at)}
            />
          )}
        </div>
      </Accordion>
    </div>
  );
}

function InfoField({  label, value  }) {
  return (
    <div>
      <p className="text-xs text-neutral-500 mb-0.5">{label}</p>
      <p className="text-sm font-medium text-neutral-800">{value}</p>
    </div>
  );
}

function OptionalInfoField({  label, value  }) {
  if (!hasValue(value)) {
    return null;
  }

  return <InfoField label={label} value={displayValue(value)} />;
}

function SectionSaveFooter({ canEdit, section, savingSection, onSave, error, label = 'Save Changes' }) {
  if (!canEdit) {
    return null;
  }

  return (
    <div className="mt-4 flex flex-col items-end gap-2">
      {error && <p className="text-xs text-error-600 w-full">{error}</p>}
      <button
        type="button"
        className="btn-primary text-sm disabled:opacity-60"
        onClick={onSave}
        disabled={savingSection === section}
      >
        {savingSection === section ? 'Saving...' : label}
      </button>
    </div>
  );
}

function EditField({
  label,
  name,
  value,
  onChange,
  defaultValue,
  type = 'text',
  options,
  disabled = false,
  unavailable = false,
  error,
}) {
  const isControlled = value !== undefined && onChange;
  const fieldValue = unavailable ? '' : (isControlled ? value : defaultValue);

  const handleChange = (event) => {
    if (isControlled) {
      onChange(name, event.target.value);
    }
  };

  if (type === 'select') {
    const normalizedOptions = options?.map((opt) =>
      typeof opt === 'string' ? { value: opt, label: opt } : opt,
    );

    return (
      <div>
        <label className="block text-xs font-medium text-neutral-600 mb-1">{label}</label>
        <select
          name={name}
          value={fieldValue ?? ''}
          onChange={handleChange}
          className="input-field disabled:bg-neutral-50 disabled:text-neutral-500"
          disabled={disabled || unavailable}
        >
          <option value="">Select...</option>
          {normalizedOptions?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="mt-1 text-xs text-error-600">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <label className="block text-xs font-medium text-neutral-600 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={fieldValue ?? ''}
        onChange={handleChange}
        className="input-field disabled:bg-neutral-50 disabled:text-neutral-500"
        disabled={disabled || unavailable}
        readOnly={disabled || unavailable}
        placeholder={unavailable ? '—' : undefined}
      />
      {error && <p className="mt-1 text-xs text-error-600">{error}</p>}
    </div>
  );
}

function TimelineEvent({ 
  action,
  detail,
  date,
 }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-3 h-3 rounded-full bg-primary-500 mt-1" />
      </div>
      <div className="pb-2">
        <p className="text-sm font-medium text-neutral-800">{action}</p>
        {detail && <p className="text-xs text-neutral-500">{detail}</p>}
        <p className="text-xs text-neutral-500">{date}</p>
      </div>
    </div>
  );
}
