
import api from "../../../services/api";

export interface CreateBookingRequest {
  availabilityId: string;
}

export interface CreatedBooking {
  id: string;
  studentId: string;
  availabilityId: string;
  amount: string;
  currency: string;
  status:
    | "PENDING_PAYMENT"
    | "CONFIRMED"
    | "CANCELLED"
    | "COMPLETED"
    | "PAYMENT_FAILED";
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;

  availability: {
    id: string;
    startAt: string;
    endAt: string;
    topic: {
      id: string;
      name: string;
      slug: string;
    };
  };
}

export interface CreateBookingResponse {
  success: boolean;
  message: string;
  data: {
    booking: CreatedBooking;
  };
}

export const createBooking = async (
  payload: CreateBookingRequest
): Promise<CreateBookingResponse> => {
  const response = await api.post<CreateBookingResponse>(
    "/student/bookings",
    payload
  );

  return response.data;
};


export interface LatestCompletedMentorResponse {
  success: boolean;
  message: string;
  data: {
    mentor: {
      bookingId: string;
      sessionDate: string;
      topic: {
        id: string;
        name: string;
        slug: string;
      };
      mentor: {
        mentorProfileId: string;
        userId: string;
        name: string;
        headline: string;
        yearsOfExperience: number;
      };
    } | null;
  };
}

export const getLatestCompletedMentor =
  async (): Promise<LatestCompletedMentorResponse> => {
    const response = await api.get<LatestCompletedMentorResponse>(
      "/student/bookings/latest-completed-mentor"
    );

    return response.data;
  };
