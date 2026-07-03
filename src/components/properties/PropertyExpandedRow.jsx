import { displayValue, hasValue } from '../../utils/propertyDisplay';

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-xs text-neutral-500">{label}</p>
      <p className="text-sm text-neutral-800 mt-0.5">{value}</p>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-3">{title}</h4>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">{children}</div>
    </div>
  );
}

export default function PropertyExpandedRow({ property, colSpan }) {
  const nearbyLocation = [property.property_nearby_location, property.property_custom_nearby_location]
    .filter(hasValue)
    .join(' · ');

  const locationFields = [
    { label: 'Mandal', value: property.property_mandal },
    { label: 'Panchayati', value: property.property_panchayati },
    { label: 'GVMC', value: property.property_gvmc },
    { label: 'VMRDA', value: property.property_vmrda },
    { label: 'Nearby Location', value: nearbyLocation || undefined },
  ].filter((field) => hasValue(field.value));

  const propertyFields = [
    { label: 'Floor Number', value: property.property_floor_number },
    { label: 'Total Floors', value: property.property_total_floors },
    { label: 'Property Under', value: property.property_under },
    { label: 'Construction Type', value: property.property_construction_type },
    { label: 'Development Type', value: property.property_development_type },
  ].filter((field) => hasValue(field.value));

  const ownerFields = [{ label: 'Email', value: property.property_owner_email }].filter((field) =>
    hasValue(field.value),
  );

  const metadataFields = [
    { label: 'Views', value: property.property_view_count },
    { label: 'Leads', value: property.property_lead_count },
    {
      label: 'Featured',
      value:
        property.property_is_featured == null
          ? null
          : property.property_is_featured
            ? 'Yes'
            : 'No',
    },
  ].filter((field) => hasValue(field.value));

  const reviewFields = [
    { label: 'Remarks', value: property.property_review_remarks },
    { label: 'Rejected Reason', value: property.property_rejected_reason },
    { label: 'Resolution Remarks', value: property.property_resolution_remarks },
  ].filter((field) => hasValue(field.value));

  const sections = [
    { title: 'Location Details', fields: locationFields },
    { title: 'Property Details', fields: propertyFields },
    { title: 'Owner Details', fields: ownerFields },
    { title: 'Metadata', fields: metadataFields },
    { title: 'Review Details', fields: reviewFields },
  ].filter((section) => section.fields.length > 0);

  if (sections.length === 0) {
    return (
      <tr className="bg-neutral-50/80">
        <td colSpan={colSpan} className="px-5 py-4 text-sm text-neutral-500">
          No additional details available in the list response.
        </td>
      </tr>
    );
  }

  return (
    <tr className="bg-neutral-50/80">
      <td colSpan={colSpan} className="px-5 py-4">
        <div className="space-y-5">
          {sections.map((section) => (
            <Section key={section.title} title={section.title}>
              {section.fields.map((field) => (
                <DetailItem
                  key={field.label}
                  label={field.label}
                  value={displayValue(field.value)}
                />
              ))}
            </Section>
          ))}
        </div>
      </td>
    </tr>
  );
}
