
import api from "./api";

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  role: "STUDENT";
  educationLevel: string;
  institution: string;
  bio: string;
  learningGoal: string;
}

export interface MentorProfile {
  id: string;
  name: string;
  email: string;
  role: "MENTOR";
  headline: string;
  bio: string;
  yearsOfExperience: number;
  isVerified: boolean;
}

export interface UpdateStudentProfileInput {
  name: string;
  email: string;
  educationLevel: string | null;
  institution: string | null;
  bio: string | null;
  learningGoal: string | null;
}

export interface UpdateMentorProfileInput {
  name: string;
  email: string;
  headline: string | null;
  bio: string | null;
  yearsOfExperience: number;
}

interface ProfileResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const getStudentProfile = async () => {
  const response = await api.get<ProfileResponse<StudentProfile>>(
    "/student/profile"
  );

  return response.data;
};

export const updateStudentProfile = async (
  payload: UpdateStudentProfileInput
) => {
  const response = await api.put<ProfileResponse<StudentProfile>>(
    "/student/profile",
    payload
  );

  return response.data;
};

export const getMentorProfile = async () => {
  const response = await api.get<ProfileResponse<MentorProfile>>(
    "/mentor/profile"
  );

  return response.data;
};

export const updateMentorProfile = async (
  payload: UpdateMentorProfileInput
) => {
  const response = await api.put<ProfileResponse<MentorProfile>>(
    "/mentor/profile",
    payload
  );

  return response.data;
};
