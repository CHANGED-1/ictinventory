// Mirrors the backend schema — Technical Guide §5–§14.

export type AssetStatus =
  | "AVAILABLE" | "ASSIGNED" | "IN_REPAIR" | "LOST" | "STOLEN"
  | "DAMAGED" | "DISPOSED" | "RETIRED" | "IN_STORAGE";

export type AssetCondition = "NEW" | "EXCELLENT" | "GOOD" | "FAIR" | "POOR" | "DAMAGED";

export const ASSET_STATUS_LABELS: Record<AssetStatus, string> = {
  AVAILABLE: "Available", ASSIGNED: "Assigned", IN_REPAIR: "In Repair",
  LOST: "Lost", STOLEN: "Stolen", DAMAGED: "Damaged", DISPOSED: "Disposed",
  RETIRED: "Retired", IN_STORAGE: "In Storage",
};

export const ASSET_CONDITION_LABELS: Record<AssetCondition, string> = {
  NEW: "New", EXCELLENT: "Excellent", GOOD: "Good", FAIR: "Fair", POOR: "Poor", DAMAGED: "Damaged",
};

export interface Role {
  id: number;
  name: string;
  description: string;
}

export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  full_name: string;
  email: string;
  role: number | null;
  role_name: string;
  department: number | null;
  department_name: string;
  phone_number: string;
  is_active: boolean;
  two_factor_enabled: boolean;
  date_joined: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description: string;
  manager: number | null;
  manager_name: string;
  created_at: string;
}

export interface Location {
  id: number;
  name: string;
  building: string;
  floor: string;
  room: string;
  description: string;
}

export interface AssetCategory {
  id: number;
  name: string;
  description: string;
  tag_prefix: string;
}

export interface Supplier {
  id: number;
  company_name: string;
  contact_person: string;
  telephone: string;
  email: string;
  address: string;
  tax_number: string;
  created_at: string;
}

export interface AssetComponent {
  id: number;
  asset: number;
  component_type: string;
  manufacturer: string;
  model: string;
  serial_number: string;
  capacity: string;
  condition: AssetCondition;
  purchase_date: string | null;
  replacement_date: string | null;
  remarks: string;
}

export interface AssetListItem {
  id: number;
  asset_tag: string;
  asset_name: string;
  category: number;
  category_name: string;
  brand: string;
  model: string;
  serial_number: string | null;
  status: AssetStatus;
  condition: AssetCondition;
  department: number | null;
  department_name: string;
  current_user: number | null;
  current_user_name: string;
  location: number | null;
  location_name: string;
  warranty_end: string | null;
  warranty_days_remaining: number | null;
}

export interface AssetDetail extends AssetListItem {
  manufacturer: string;
  description: string;
  purchase_date: string | null;
  purchase_cost: string | null;
  supplier: number | null;
  supplier_name: string;
  warranty_start: string | null;
  operating_system: string;
  ip_address: string | null;
  mac_address: string;
  hostname: string;
  remarks: string;
  components: AssetComponent[];
  created_at: string;
  updated_at: string;
}

export interface AssetAssignment {
  id: number;
  asset: number;
  asset_tag: string;
  user: number;
  user_name: string;
  department: number | null;
  location: number | null;
  assigned_date: string;
  returned_date: string | null;
  assigned_by: number | null;
  received_by: number | null;
  condition_at_assignment: AssetCondition;
  condition_at_return: AssetCondition | "";
  remarks: string;
  is_active: boolean;
}

export interface AssetTransfer {
  id: number;
  asset: number;
  asset_tag: string;
  from_department: number | null;
  to_department: number | null;
  from_location: number | null;
  to_location: number | null;
  from_user: number | null;
  to_user: number | null;
  transfer_date: string;
  reason: string;
  approved_by: number | null;
  processed_by: number | null;
  remarks: string;
}

export type MaintenanceType = "PREVENTIVE" | "CORRECTIVE" | "UPGRADE";
export type MaintenanceStatus = "REPORTED" | "IN_PROGRESS" | "COMPLETED";

export interface MaintenanceRecord {
  id: number;
  asset: number;
  asset_tag: string;
  maintenance_type: MaintenanceType;
  problem_description: string;
  service_provider: string;
  technician: string;
  date_reported: string;
  date_started: string | null;
  date_completed: string | null;
  cost: string | null;
  status: MaintenanceStatus;
  parts_replaced: string;
  solution: string;
  next_service_date: string | null;
  remarks: string;
}

export type DisposalMethod =
  | "SALE" | "DONATION" | "RECYCLE" | "SCRAP" | "RETURN_TO_SUPPLIER" | "DESTRUCTION";

export interface AssetDisposal {
  id: number;
  asset: number;
  asset_tag: string;
  disposal_date: string;
  disposal_method: DisposalMethod;
  reason: string;
  approved_by: number | null;
  disposal_value: string | null;
  recipient: string;
  certificate_number: string;
  remarks: string;
}

export type DocumentType =
  | "INVOICE" | "WARRANTY_CERT" | "DELIVERY_NOTE" | "HANDOVER_FORM"
  | "MAINTENANCE_RECEIPT" | "DISPOSAL_CERT" | "PROCUREMENT_DOC" | "OTHER";

export interface AssetDocument {
  id: number;
  asset: number;
  asset_tag: string;
  document_type: DocumentType;
  file: string;
  file_name: string;
  uploaded_by: number | null;
  uploaded_at: string;
}

export interface AssetAudit {
  id: number;
  asset: number;
  asset_tag: string;
  audit_date: string;
  audited_by: number | null;
  expected_location: number | null;
  actual_location: number | null;
  expected_user: number | null;
  actual_user: number | null;
  condition_found: AssetCondition | "";
  status_found: AssetStatus | "";
  verified: boolean;
  remarks: string;
}

export interface DashboardData {
  total_assets: number;
  status_breakdown: Record<string, number>;
  category_breakdown: { category__name: string | null; total: number }[];
  warranty_alerts: {
    within_days: number;
    count: number;
    assets: { asset_tag: string; asset_name: string; days_remaining: number }[];
  }[];
  maintenance_due: { asset_tag: string; asset_name: string; next_service_date: string }[];
}
