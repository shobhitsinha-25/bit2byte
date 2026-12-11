
import prisma from "../../../config/database.js";

interface UpdateStudentProfileInput {
  name: string;
  email: string;
  educationLevel?: string | null | undefined;
  institution?: string | null | undefined;
  bio?: string | null | undefined;
  learningGoal?: string | null | undefined;
}

export const getStudentProfile = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      studentProfile: {
        select: {
          educationLevel: true,
          institution: true,
          bio: true,
          learningGoal: true,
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
    educationLevel: user.studentProfile?.educationLevel ?? "",
    institution: user.studentProfile?.institution ?? "",
    bio: user.studentProfile?.bio ?? "",
    learningGoal: user.studentProfile?.learningGoal ?? "",
  };
};

export const updateStudentProfile = async (
  userId: string,
  data: UpdateStudentProfileInput
) => {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        email: data.email,
      },
    });

    const profile = await tx.studentProfile.upsert({
      where: { userId },
      create: {
        userId,
        educationLevel: data.educationLevel ?? null,
        institution: data.institution ?? null,
        bio: data.bio ?? null,
        learningGoal: data.learningGoal ?? null,
      },
      update: {
        educationLevel: data.educationLevel ?? null,
        institution: data.institution ?? null,
        bio: data.bio ?? null,
        learningGoal: data.learningGoal ?? null,
      },
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      educationLevel: profile.educationLevel ?? "",
      institution: profile.institution ?? "",
      bio: profile.bio ?? "",
      learningGoal: profile.learningGoal ?? "",
    };
  });
};
