import { prisma } from "@/lib/prisma";

export async function getProjectForUser(projectId: string, userId: string) {
  return prisma.project.findFirst({
    where: {
      id: projectId,
      members: { some: { userId } }
    },
    include: {
      organization: true,
      members: {
        where: { userId },
        select: { role: true }
      }
    }
  });
}

export async function assertProjectAccess(projectId: string, userId: string) {
  const project = await getProjectForUser(projectId, userId);
  if (!project) {
    const error = new Error("Project not found or access denied");
    error.name = "ForbiddenError";
    throw error;
  }
  return project;
}

export async function canEditProject(projectId: string, userId: string) {
  const membership = await prisma.projectMembership.findUnique({
    where: { userId_projectId: { userId, projectId } },
    select: { role: true }
  });

  return membership?.role === "OWNER" || membership?.role === "REVIEWER";
}
