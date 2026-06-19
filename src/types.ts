export interface Application {
  id: number;
  companyName: string;
  jobTitle: string;
  jobType: 'INTERNSHIP' | 'FULL_TIME' | 'PART_TIME';
  status: 'APPLIED' | 'INTERVIEWING' | 'OFFER' | 'REJECTED';
  appliedDate: Date;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
