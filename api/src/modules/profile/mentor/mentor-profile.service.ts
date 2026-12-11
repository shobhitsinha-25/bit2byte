
import prisma from "../../../config/database.js";

interface UpdateMentorProfileInput {
  name: string;
  email: string;
  headline?: string | null | undefined;
  bio?: string | null | undefined;
  yearsOfExperience: number;
}

export const getMentorProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      mentorProfile: {
        select: {
          headline: true,
          bio: true,
          yearsOfExperience: true,
          isVerified: true,
        },
      },
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    headline: user.mentorProfile?.headline ?? "",
    bio: user.mentorProfile?.bio ?? "",
    yearsOfExperience: user.mentorProfile?.yearsOfExperience ?? 0,
    isVerified: user.mentorProfile?.isVerified ?? false,
  };
};

export const updateMentorProfile = async (
  userId: string,
  data: UpdateMentorProfileInput
) => {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        email: data.email,
      },
    });

    const profile = await tx.mentorProfile.upsert({
      where: { userId },
      create: {
        userId,
        headline: data.headline ?? null,
        bio: data.bio ?? null,
        yearsOfExperience: data.yearsOfExperience,
      },
      update: {
        headline: data.headline ?? null,
        bio: data.bio ?? null,
        yearsOfExperience: data.yearsOfExperience,
      },
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      headline: profile.headline ?? "",
      bio: profile.bio ?? "",
      yearsOfExperience: profile.yearsOfExperience,
      isVerified: profile.isVerified,
    };
  });
};
