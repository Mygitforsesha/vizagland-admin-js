import { Book, MessageCircle, Phone, Mail, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

const faqs = [
  {
    q: 'How do I approve a property?',
    a: 'Navigate to the Verification Queue, select the property, review all details in the Verification Details page, and click the Approve button.',
  },
  {
    q: 'How does duplicate detection work?',
    a: 'Our system uses mobile number matching, image similarity analysis, GPS proximity detection, and AI-based title matching to identify potential duplicates. Properties scoring above 70% are flagged for manual review.',
  },
  {
    q: 'How to export property data?',
    a: 'Go to the Downloads page, select the data type, date range, and format. Click Generate Export to download your file.',
  },
  {
    q: 'How to manage featured properties?',
    a: 'In the Properties list, use the star icon to toggle featured status. You can also use bulk actions to feature multiple properties at once.',
  },
  {
    q: 'What are the user roles?',
    a: 'Vizag Land supports Owner, Marketing Agent, Builder, Employee, and Admin. Each role has different permissions and access levels.',
  },
  {
    q: 'How to reset a user password?',
    a: 'Navigate to User Management, click the three-dot menu on the user row, and select Reset Password.',
  },
];

export default function Help() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Help & Support</h1>
        <p className="text-sm text-neutral-500 mt-0.5">Find answers and get assistance</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5 text-center hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Book className="w-6 h-6 text-primary-600" />
          </div>
          <h3 className="font-semibold text-neutral-800 text-sm">Documentation</h3>
          <p className="text-xs text-neutral-500 mt-1">Read the full guide</p>
        </div>
        <div className="card p-5 text-center hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-success-50 rounded-xl flex items-center justify-center mx-auto mb-3">
            <MessageCircle className="w-6 h-6 text-success-600" />
          </div>
          <h3 className="font-semibold text-neutral-800 text-sm">Live Chat</h3>
          <p className="text-xs text-neutral-500 mt-1">Chat with support</p>
        </div>
        <div className="card p-5 text-center hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-warning-50 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Phone className="w-6 h-6 text-warning-600" />
          </div>
          <h3 className="font-semibold text-neutral-800 text-sm">Phone Support</h3>
          <p className="text-xs text-neutral-500 mt-1">+91 98765 43210</p>
        </div>
        <div className="card p-5 text-center hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-error-50 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Mail className="w-6 h-6 text-error-600" />
          </div>
          <h3 className="font-semibold text-neutral-800 text-sm">Email Support</h3>
          <p className="text-xs text-neutral-500 mt-1">support@vizagland.com</p>
        </div>
      </div>

      <div className="card divide-y divide-neutral-100">
        <div className="p-5">
          <h2 className="font-semibold text-neutral-800">Frequently Asked Questions</h2>
        </div>
        {faqs.map((faq, index) => (
          <div key={faq.q}>
            <button
              type="button"
              onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
              className="w-full flex items-center justify-between p-5 text-left hover:bg-neutral-50 transition-colors"
            >
              <span className="font-medium text-neutral-800 text-sm pr-4">{faq.q}</span>
              {openFaq === index ? (
                <ChevronUp className="w-4 h-4 text-neutral-400 flex-shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-neutral-400 flex-shrink-0" />
              )}
            </button>
            {openFaq === index && (
              <div className="px-5 pb-5 text-sm text-neutral-600 leading-relaxed">{faq.a}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
