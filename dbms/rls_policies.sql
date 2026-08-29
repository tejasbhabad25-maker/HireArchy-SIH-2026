ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_attributes ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_postings ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE noc_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_endorsements ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by authenticated users" 
ON profiles FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can update their own profile" 
ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" 
ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Student attributes are viewable by authenticated users" 
ON student_attributes FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Students can update their own attributes" 
ON student_attributes FOR UPDATE USING (auth.uid() = student_id);

CREATE POLICY "Students can insert their own attributes" 
ON student_attributes FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "TPO can update any student attributes" 
ON student_attributes FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'TPO')
);

CREATE POLICY "Job postings are viewable by authenticated users" 
ON job_postings FOR SELECT USING (auth.role() = 'authenticated' AND is_active = TRUE);

CREATE POLICY "Companies can manage their jobs" 
ON job_postings FOR ALL USING (auth.uid() = company_id);

CREATE POLICY "TPO can manage all jobs" 
ON job_postings FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'TPO')
);

CREATE POLICY "Students can view their own submissions" 
ON assessment_submissions FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can create their own submissions" 
ON assessment_submissions FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update their own submissions" 
ON assessment_submissions FOR UPDATE USING (auth.uid() = student_id);

CREATE POLICY "Companies can view submissions for their jobs" 
ON assessment_submissions FOR SELECT USING (
    EXISTS (SELECT 1 FROM job_postings WHERE id = job_id AND company_id = auth.uid())
);

CREATE POLICY "TPO can view all submissions" 
ON assessment_submissions FOR SELECT USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'TPO')
);

CREATE POLICY "Students can view their own NOC requests" 
ON noc_requests FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can create NOC requests" 
ON noc_requests FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "TPO can manage NOC requests" 
ON noc_requests FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'TPO')
);
