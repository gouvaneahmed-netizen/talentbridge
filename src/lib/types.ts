export type UserRole = "candidate" | "company" | "admin";
export type AccountStatus = "active" | "suspended";

export type StudyLevel =
  | "1re année"
  | "2e année"
  | "3e année"
  | "4e année"
  | "5e année"
  | "Master / Ingénieur"
  | "Jeune diplômé"
  | "Professionnel";

export type CandidateStatus = "student" | "graduate" | "professional";

export type PublicationType =
  | "offer"
  | "online_training"
  | "in_person_training"
  | "mini_project"
  | "company_visit"
  | "meetup"
  | "event";

export type OpportunityType =
  | "stage"
  | "pfe"
  | "premier_emploi"
  | "poste_junior"
  | "alternance";

export type VerificationStatus = "pending" | "verified" | "rejected";

export type ApplicationStatus = "pending" | "in_review" | "accepted" | "rejected";
export type RegistrationStatus = "pending" | "approved" | "waitlisted" | "declined";

export interface Domain {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon_name: string;
  color_accent: string;
  image_url?: string;
  sort_order: number;
  is_active: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  account_status: AccountStatus;
  avatar_url?: string;
  created_at: string;
}

export interface CandidateExperience {
  id: string;
  candidate_id: string;
  kind: "internship" | "experience";
  role_title: string;
  company_name: string;
  location: string;
  start_date: string;
  end_date?: string;
  is_current: boolean;
  description: string;
  technologies: string[];
}

export interface PortfolioProject {
  id: string;
  candidate_id: string;
  project_type: "academic" | "personal";
  title: string;
  description: string;
  technologies: string[];
  outcomes_results: string;
  project_url?: string;
  created_at: string;
}

export interface CandidateCertification {
  id: string;
  candidate_id: string;
  name: string;
  issuer: string;
  issue_date: string;
  credential_url?: string;
}

export interface CandidateProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  headline: string;
  bio: string;
  institution: string;
  degree_specialty: string;
  study_level: StudyLevel;
  city: string;
  candidate_status: CandidateStatus;
  technical_skills: string[];
  soft_skills: string[];
  domain_ids: string[];
  cv_storage_path?: string;
  cv_file_name?: string;
  linkedin_url?: string;
  github_url?: string;
  experiences: CandidateExperience[];
  projects: PortfolioProject[];
  certifications: CandidateCertification[];
  updated_at: string;
}

export interface CompanyMediaItem {
  type: "photo" | "video";
  title: string;
  url: string;
}

export interface Company {
  id: string;
  owner_id?: string;
  name: string;
  slug: string;
  logo_url?: string;
  cover_url?: string;
  tagline: string;
  description: string;
  sector: string;
  city: string;
  address: string;
  contact_email: string;
  contact_phone?: string;
  website_url?: string;
  domain_ids: string[];
  products_services: string[];
  core_activities: string[];
  technologies_used: string[];
  job_roles_present: string[];
  media_gallery: CompanyMediaItem[];
  // Dedicated section: « Nos enjeux et nos problématiques »
  technical_challenges: string;
  innovation_needs: string;
  industrial_problems: string;
  recruitment_difficulties: string;
  sought_market_skills: string[];
  verification_status: VerificationStatus;
  followers_count: number;
  created_at: string;
}

export interface RecommendedTrainingItem {
  title: string;
  provider: string;
  duration: string;
  url?: string;
  linked_publication_id?: string;
}

export interface JobOfferDetails {
  opportunity_type: OpportunityType;
  missions: string[];
  experience_required: string;
  software_and_tools: string[];
  behavioral_skills: string[];
  mandatory_skills: string[];
  desirable_skills: string[];
  post_hire_skills: string[];
  recommended_trainings: RecommendedTrainingItem[];
}

export interface MiniProjectDetails {
  id: string;
  linked_offer_id?: string;
  title: string;
  description: string;
  objectives: string[];
  required_skills: string[];
  instructions: string;
  expected_deliverables: string[];
  deadline?: string;
}

export interface StudentActivityDetails {
  activity_category:
    | "online_training"
    | "in_person_training"
    | "company_visit"
    | "meetup"
    | "event";
  sub_type: string;
  target_audience: string;
  event_date: string;
  duration: string;
  venue_or_online_link: string;
  is_online: boolean;
  seats_total: number;
  seats_remaining: number;
  participation_conditions: string;
  price_info: string;
  registration_modalities: string;
}

export interface Publication {
  id: string;
  company_id: string;
  publication_type: PublicationType;
  title: string;
  short_description: string;
  full_description: string;
  location: string;
  domain_ids: string[];
  target_study_levels: StudyLevel[];
  target_specialties: string[];
  status: "draft" | "published" | "expired" | "suspended";
  deadline_date?: string;
  created_at: string;
  offer_details?: JobOfferDetails;
  mini_project_details?: MiniProjectDetails;
  attached_mini_projects?: MiniProjectDetails[];
  activity_details?: StudentActivityDetails;
}

export interface ApplicationRecord {
  id: string;
  publication_id: string;
  candidate_id: string;
  company_id: string;
  cover_message: string;
  cv_storage_path?: string;
  cv_file_name?: string;
  deliverable_url?: string;
  status: ApplicationStatus;
  company_feedback?: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityRegistrationRecord {
  id: string;
  publication_id: string;
  candidate_id: string;
  company_id: string;
  motivation_note: string;
  status: RegistrationStatus;
  created_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  link_url: string;
  is_read: boolean;
  created_at: string;
}

export interface ModerationReport {
  id: string;
  reporter_id: string;
  reporter_name: string;
  publication_id: string;
  publication_title: string;
  company_name: string;
  reason: string;
  details: string;
  status: "open" | "resolved" | "dismissed";
  created_at: string;
}
