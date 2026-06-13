import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@easyslr.local" },
    update: {},
    create: {
      name: "Demo Reviewer",
      email: "demo@easyslr.local",
      passwordHash
    }
  });

  const organization = await prisma.organization.upsert({
    where: { slug: "demo-research-lab" },
    update: {},
    create: {
      name: "Demo Research Lab",
      slug: "demo-research-lab"
    }
  });

  await prisma.organizationMembership.upsert({
    where: { userId_organizationId: { userId: user.id, organizationId: organization.id } },
    update: {},
    create: { userId: user.id, organizationId: organization.id, role: "OWNER" }
  });

  const project = await prisma.project.upsert({
    where: { id: "demo-project" },
    update: {},
    create: {
      id: "demo-project",
      name: "Digital Health Interventions",
      description: "Screening imported PubMed-style records for a systematic literature review.",
      organizationId: organization.id
    }
  });

  await prisma.projectMembership.upsert({
    where: { userId_projectId: { userId: user.id, projectId: project.id } },
    update: {},
    create: { userId: user.id, projectId: project.id, role: "OWNER" }
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
