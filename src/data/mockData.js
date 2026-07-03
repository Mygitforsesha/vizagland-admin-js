export const dashboardStats = {
  totalProperties: 12847,
  pendingVerification: 342,
  approvedListings: 11205,
  duplicateEntries: 156,
  activeUsers: 4521,
  reportsGenerated: 89,
};

export const monthlyPostings = [
  { month: 'Jan', properties: 820, verified: 745 },
  { month: 'Feb', properties: 910, verified: 832 },
  { month: 'Mar', properties: 1050, verified: 968 },
  { month: 'Apr', properties: 980, verified: 901 },
  { month: 'May', properties: 1120, verified: 1045 },
  { month: 'Jun', properties: 1085, verified: 998 },
  { month: 'Jul', properties: 1150, verified: 1062 },
  { month: 'Aug', properties: 1200, verified: 1105 },
  { month: 'Sep', properties: 1180, verified: 1089 },
  { month: 'Oct', properties: 1250, verified: 1156 },
  { month: 'Nov', properties: 1300, verified: 1201 },
  { month: 'Dec', properties: 1350, verified: 1248 },
];

export const verificationStats = [
  { name: 'Approved', value: 11205 },
  { name: 'Pending', value: 342 },
  { name: 'Rejected', value: 890 },
  { name: 'On Hold', value: 410 },
];

export const userActivity = [
  { day: 'Mon', buyers: 120, owners: 85, agents: 45 },
  { day: 'Tue', buyers: 135, owners: 92, agents: 52 },
  { day: 'Wed', buyers: 148, owners: 88, agents: 48 },
  { day: 'Thu', buyers: 142, owners: 95, agents: 55 },
  { day: 'Fri', buyers: 155, owners: 102, agents: 60 },
  { day: 'Sat', buyers: 98, owners: 72, agents: 38 },
  { day: 'Sun', buyers: 85, owners: 65, agents: 32 },
];

export const recentActivity = [
  { id: 'P-10234', title: '3BHK Apartment in MVP Colony', owner: 'Ravi Kumar', type: 'Residential', status: 'Pending', date: '2025-06-24', action: 'Submitted' },
  { id: 'P-10233', title: 'Commercial Plot in Gajuwaka', owner: 'Sita Devi', type: 'Commercial', status: 'Approved', date: '2025-06-24', action: 'Approved' },
  { id: 'P-10232', title: 'Villa in Rushikonda', owner: 'Anil Reddy', type: 'Residential', status: 'Duplicate', date: '2025-06-23', action: 'Flagged' },
  { id: 'P-10231', title: 'Agricultural Land in Anandapuram', owner: 'Venkat Rao', type: 'Agricultural', status: 'Pending', date: '2025-06-23', action: 'Submitted' },
  { id: 'P-10230', title: 'Office Space in Dwaraka Nagar', owner: 'Priya Sharma', type: 'Commercial', status: 'Rejected', date: '2025-06-22', action: 'Rejected' },
  { id: 'P-10229', title: '2BHK Flat in Madhurawada', owner: 'Kiran Babu', type: 'Residential', status: 'Approved', date: '2025-06-22', action: 'Approved' },
  { id: 'P-10228', title: 'Industrial Plot in Parawada', owner: 'Mohan Das', type: 'Industrial', status: 'On Hold', date: '2025-06-21', action: 'On Hold' },
];

export const propertyQueue = [
  { id: 'P-10234', title: '3BHK Apartment in MVP Colony', owner: 'Ravi Kumar', mobile: '9876543210', area: '1200 sqft', price: 'Rs. 85,00,000', type: 'Residential', duplicateScore: 12, status: 'Pending', date: '2025-06-24' },
  { id: 'P-10233', title: 'Commercial Plot in Gajuwaka', owner: 'Sita Devi', mobile: '9876543211', area: '2400 sqft', price: 'Rs. 1,20,00,000', type: 'Commercial', duplicateScore: 5, status: 'Approved', date: '2025-06-24' },
  { id: 'P-10232', title: 'Villa in Rushikonda', owner: 'Anil Reddy', mobile: '9876543212', area: '3500 sqft', price: 'Rs. 2,50,00,000', type: 'Residential', duplicateScore: 78, status: 'Duplicate', date: '2025-06-23' },
  { id: 'P-10231', title: 'Agricultural Land in Anandapuram', owner: 'Venkat Rao', mobile: '9876543213', area: '2 acres', price: 'Rs. 45,00,000', type: 'Agricultural', duplicateScore: 8, status: 'Pending', date: '2025-06-23' },
  { id: 'P-10230', title: 'Office Space in Dwaraka Nagar', owner: 'Priya Sharma', mobile: '9876543214', area: '1800 sqft', price: 'Rs. 95,00,000', type: 'Commercial', duplicateScore: 3, status: 'Rejected', date: '2025-06-22' },
  { id: 'P-10229', title: '2BHK Flat in Madhurawada', owner: 'Kiran Babu', mobile: '9876543215', area: '950 sqft', price: 'Rs. 55,00,000', type: 'Residential', duplicateScore: 15, status: 'Approved', date: '2025-06-22' },
  { id: 'P-10228', title: 'Industrial Plot in Parawada', owner: 'Mohan Das', mobile: '9876543216', area: '5000 sqft', price: 'Rs. 1,80,00,000', type: 'Industrial', duplicateScore: 22, status: 'On Hold', date: '2025-06-21' },
  { id: 'P-10227', title: 'Penthouse in Beach Road', owner: 'Lakshmi Nair', mobile: '9876543217', area: '2800 sqft', price: 'Rs. 3,20,00,000', type: 'Residential', duplicateScore: 45, status: 'Pending', date: '2025-06-21' },
  { id: 'P-10226', title: 'Shop in Jagadamba Centre', owner: 'Suresh Gupta', mobile: '9876543218', area: '600 sqft', price: 'Rs. 75,00,000', type: 'Commercial', duplicateScore: 10, status: 'Pending', date: '2025-06-20' },
  { id: 'P-10225', title: 'Farm House in Bheemili', owner: 'Rajesh Varma', mobile: '9876543219', area: '1.5 acres', price: 'Rs. 90,00,000', type: 'Agricultural', duplicateScore: 6, status: 'Approved', date: '2025-06-20' },
];

export const users = [
  { id: 'U-001', name: 'Admin User', email: 'admin@vizagland.com', mobile: '9876500001', role: 'Admin', status: 'Active', properties: 0, joinDate: '2024-01-15', lastActive: '2025-06-24' },
  { id: 'U-002', name: 'Ravi Kumar', email: 'ravi@example.com', mobile: '9876500002', role: 'Member', status: 'Active', properties: 5, joinDate: '2024-03-20', lastActive: '2025-06-24' },
  { id: 'U-003', name: 'Sita Devi', email: 'sita@example.com', mobile: '9876500003', role: 'Agent', status: 'Active', properties: 12, joinDate: '2024-02-10', lastActive: '2025-06-23' },
  { id: 'U-004', name: 'Anil Reddy', email: 'anil@example.com', mobile: '9876500004', role: 'Member', status: 'Inactive', properties: 2, joinDate: '2024-05-05', lastActive: '2025-05-15' },
  { id: 'U-005', name: 'Priya Sharma', email: 'priya@example.com', mobile: '9876500005', role: 'Employee', status: 'Active', properties: 0, joinDate: '2024-06-01', lastActive: '2025-06-24' },
  { id: 'U-006', name: 'Kiran Babu', email: 'kiran@example.com', mobile: '9876500006', role: 'Member', status: 'Active', properties: 3, joinDate: '2024-07-12', lastActive: '2025-06-22' },
  { id: 'U-007', name: 'Mohan Das', email: 'mohan@example.com', mobile: '9876500007', role: 'Agent', status: 'Active', properties: 8, joinDate: '2024-08-18', lastActive: '2025-06-21' },
  { id: 'U-008', name: 'Lakshmi Nair', email: 'lakshmi@example.com', mobile: '9876500008', role: 'Member', status: 'Active', properties: 1, joinDate: '2024-09-25', lastActive: '2025-06-20' },
  { id: 'U-009', name: 'Suresh Gupta', email: 'suresh@example.com', mobile: '9876500009', role: 'Member', status: 'Inactive', properties: 4, joinDate: '2024-10-30', lastActive: '2025-04-10' },
  { id: 'U-010', name: 'Rajesh Varma', email: 'rajesh@example.com', mobile: '9876500010', role: 'Agent', status: 'Active', properties: 15, joinDate: '2024-11-15', lastActive: '2025-06-24' },
];

export const duplicateEntries = [
  { id: 'D-001', property1: 'P-10232', property2: 'P-10198', matchType: 'Mobile + GPS', confidence: 92, status: 'Unresolved', detectedDate: '2025-06-23' },
  { id: 'D-002', property1: 'P-10227', property2: 'P-10145', matchType: 'Image Similarity', confidence: 85, status: 'Unresolved', detectedDate: '2025-06-21' },
  { id: 'D-003', property1: 'P-10215', property2: 'P-10102', matchType: 'AI Title Match', confidence: 78, status: 'Merged', detectedDate: '2025-06-20' },
  { id: 'D-004', property1: 'P-10208', property2: 'P-10089', matchType: 'Mobile Match', confidence: 95, status: 'Dismissed', detectedDate: '2025-06-19' },
  { id: 'D-005', property1: 'P-10195', property2: 'P-10076', matchType: 'GPS Proximity', confidence: 71, status: 'Unresolved', detectedDate: '2025-06-18' },
  { id: 'D-006', property1: 'P-10188', property2: 'P-10055', matchType: 'Image + Mobile', confidence: 88, status: 'Merged', detectedDate: '2025-06-17' },
];
