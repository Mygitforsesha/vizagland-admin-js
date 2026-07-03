import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, MapPin, User, Hop, Image, TriangleAlert, MessageSquare, Clock, CircleCheck, Circle, Pause, CheckCircle, XCircle } from 'lucide-react';

function Accordion({ title, icon, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card overflow-hidden">
      <button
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

export default function VerificationDetails() {
  const { id } = useParams();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Property Verification</h1>
          <p className="text-sm text-neutral-500 mt-0.5">Property ID: {id || 'P-10234'}</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-success flex items-center gap-2 text-sm">
            <CheckCircle className="w-4 h-4" /> Approve
          </button>
          <button className="btn-danger flex items-center gap-2 text-sm">
            <XCircle className="w-4 h-4" /> Reject
          </button>
          <button className="btn-secondary flex items-center gap-2 text-sm">
            <Pause className="w-4 h-4" /> Hold
          </button>
        </div>
      </div>

      <Accordion title="Original Details (Submitted by Customer)" icon={<User className="w-5 h-5 text-primary-600" />} defaultOpen>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <InfoField label="Property Title" value="3BHK Flat in Madhurawada" />
          <InfoField label="Property Type" value="Apartment" />
          <InfoField label="BHK" value="3 BHK" />
          <InfoField label="Area (sq.ft)" value="1,450" />
          <InfoField label="Price" value="Rs. 75,00,000" />
          <InfoField label="Facing" value="East" />
          <InfoField label="Furnishing" value="Semi-Furnished" />
          <InfoField label="Floor" value="5th of 12" />
          <InfoField label="Age of Property" value="New Construction" />
          <InfoField label="Owner Name" value="Ramesh Kumar" />
          <InfoField label="Mobile" value="9876543210" />
          <InfoField label="Email" value="ramesh@example.com" />
          <InfoField label="City" value="Visakhapatnam" />
          <InfoField label="Area/Locality" value="Madhurawada" />
          <InfoField label="Landmark" value="Near GITAM University" />
          <InfoField label="PIN Code" value="530048" />
          <InfoField label="Availability" value="Ready to Move" />
          <InfoField label="Listed Date" value="2026-05-19" />
        </div>
      </Accordion>

      <Accordion title="Admin Verified Details (Editable)" icon={<Home className="w-5 h-5 text-success-600" />} defaultOpen>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <EditField label="Property Title" defaultValue="3BHK Flat in Madhurawada" />
          <EditField label="Property Type" defaultValue="Apartment" type="select" options={['Apartment', 'Plot', 'Villa', 'Commercial', 'Land']} />
          <EditField label="BHK" defaultValue="3 BHK" />
          <EditField label="Area (sq.ft)" defaultValue="1450" type="number" />
          <EditField label="Price (Rs)" defaultValue="7500000" type="number" />
          <EditField label="Facing" defaultValue="East" type="select" options={['East', 'West', 'North', 'South', 'North-East', 'North-West', 'South-East', 'South-West']} />
          <EditField label="Furnishing" defaultValue="Semi-Furnished" type="select" options={['Furnished', 'Semi-Furnished', 'Unfurnished']} />
          <EditField label="Floor" defaultValue="5th of 12" />
          <EditField label="Verified Price" defaultValue="7500000" type="number" />
          <EditField label="SEO URL Slug" defaultValue="3bhk-flat-madhurawada-vizag" />
          <EditField label="Priority" defaultValue="Normal" type="select" options={['High', 'Normal', 'Low']} />
          <EditField label="Featured" defaultValue="No" type="select" options={['Yes', 'No']} />
        </div>
        <div className="mt-4 flex justify-end">
          <button className="btn-primary text-sm">Save Verified Details</button>
        </div>
      </Accordion>

      <Accordion title="Location Details" icon={<MapPin className="w-5 h-5 text-accent-600" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <EditField label="City" defaultValue="Visakhapatnam" />
          <EditField label="Area/Locality" defaultValue="Madhurawada" />
          <EditField label="Landmark" defaultValue="Near GITAM University" />
          <EditField label="PIN Code" defaultValue="530048" />
          <EditField label="Latitude" defaultValue="17.7856" />
          <EditField label="Longitude" defaultValue="83.3728" />
        </div>
        <div className="mt-4 bg-neutral-100 rounded-lg h-48 flex items-center justify-center text-neutral-400">
          Map Preview (Google Maps Integration)
        </div>
      </Accordion>

      <Accordion title="Amenities" icon={<Home className="w-5 h-5 text-secondary-600" />}>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {['Parking', 'Swimming Pool', 'Gym', 'Security', 'Power Backup', 'Lift', 'Garden', 'Club House', 'Children Play Area', 'Water Supply', 'Gas Pipeline', 'Intercom'].map((amenity) => (
            <label key={amenity} className="flex items-center gap-2 p-2 rounded-lg hover:bg-neutral-50 cursor-pointer">
              <input type="checkbox" defaultChecked={Math.random() > 0.5} className="w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500" />
              <span className="text-sm text-neutral-700">{amenity}</span>
            </label>
          ))}
        </div>
      </Accordion>

      <Accordion title="Gallery & Images" icon={<Image className="w-5 h-5 text-warning-600" />}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-video bg-neutral-100 rounded-lg border-2 border-dashed border-neutral-300 flex items-center justify-center text-neutral-400 text-sm">
              Image {i}
            </div>
          ))}
        </div>
        <button className="mt-3 btn-secondary text-sm">Upload New Images</button>
      </Accordion>

      <Accordion title="Duplicate Detection Summary" icon={<AlertTriangle className="w-5 h-5 text-error-600" />}>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-success-50 rounded-lg">
            <span className="text-sm font-medium text-success-700">Overall Duplicate Score</span>
            <span className="text-lg font-bold text-success-700">12% (Low Risk)</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 bg-neutral-50 rounded-lg">
              <p className="text-xs text-neutral-500">Mobile Match</p>
              <p className="text-sm font-medium">No duplicate mobile found</p>
            </div>
            <div className="p-3 bg-neutral-50 rounded-lg">
              <p className="text-xs text-neutral-500">Image Similarity</p>
              <p className="text-sm font-medium">No similar images detected</p>
            </div>
            <div className="p-3 bg-neutral-50 rounded-lg">
              <p className="text-xs text-neutral-500">GPS Proximity</p>
              <p className="text-sm font-medium">2 properties within 500m</p>
            </div>
            <div className="p-3 bg-neutral-50 rounded-lg">
              <p className="text-xs text-neutral-500">Title Similarity</p>
              <p className="text-sm font-medium">12% match with P-10198</p>
            </div>
          </div>
        </div>
      </Accordion>

      <Accordion title="Admin Remarks" icon={<MessageSquare className="w-5 h-5 text-primary-600" />}>
        <textarea
          placeholder="Add admin remarks..."
          className="input-field h-24 resize-none"
          defaultValue="Property details verified. Location confirmed via Google Maps. Price is market appropriate for the area."
        />
        <button className="mt-3 btn-primary text-sm">Save Remarks</button>
      </Accordion>

      <Accordion title="Timeline History" icon={<Clock className="w-5 h-5 text-neutral-600" />}>
        <div className="space-y-4">
          {[
            { date: '2026-05-19 14:30', action: 'Property Submitted', user: 'Ravi Kumar' },
            { date: '2026-05-19 15:00', action: 'Assigned for Review', user: 'Admin' },
            { date: '2026-05-19 15:30', action: 'Duplicate Check Completed', user: 'System' },
            { date: '2026-05-19 16:00', action: 'Under Review', user: 'Priya Sharma' },
          ].map((event, i) => (
            <div key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-primary-500 mt-1" />
                {i < 3 && <div className="w-0.5 flex-1 bg-neutral-200 mt-1" />}
              </div>
              <div className="pb-4">
                <p className="text-sm font-medium text-neutral-800">{event.action}</p>
                <p className="text-xs text-neutral-500">{event.date} - {event.user}</p>
              </div>
            </div>
          ))}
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

function EditField({  label, defaultValue, type = 'text', options  }) {
  if (type === 'select') {
    return (
      <div>
        <label className="block text-xs font-medium text-neutral-600 mb-1">{label}</label>
        <select defaultValue={defaultValue} className="input-field">
          {options?.map((opt) => <option key={opt}>{opt}</option>)}
        </select>
      </div>
    );
  }
  return (
    <div>
      <label className="block text-xs font-medium text-neutral-600 mb-1">{label}</label>
      <input type={type} defaultValue={defaultValue} className="input-field" />
    </div>
  );
}
